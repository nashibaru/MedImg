using Entities.DTOs;
using Entities.Models;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using praca_dyplomowa.Server.Services.Abstractions;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text.Json;

namespace praca_dyplomowa.Server.Services;

public class AuthService(UserManager<User> userManager, SignInManager<User> signInManager, ITokenService tokenService, ILogger<AuthService> logger) : IAuthService
{
    private readonly UserManager<User> _userManager = userManager ?? throw new ArgumentNullException(nameof(userManager));
    private readonly SignInManager<User> _signInManager = signInManager ?? throw new ArgumentNullException(nameof(signInManager));
    private readonly ITokenService _tokenService = tokenService ?? throw new ArgumentNullException(nameof(tokenService));
    private readonly ILogger<AuthService> _logger = logger ?? throw new ArgumentNullException(nameof(logger));

    public async Task Authenticate(ClaimsPrincipal? claims, string ipAddress = "unknown")
    {
        ArgumentNullException.ThrowIfNull(claims);

        var email = claims.FindFirstValue(ClaimTypes.Email) ?? claims.FindFirstValue("email");
        ArgumentNullException.ThrowIfNull(email);

        var user = await _userManager.FindByEmailAsync(email);

        if (user == null)
        {
            var userAgent = _tokenService.GetUserAgent();
            var claimsJson = JsonSerializer.Serialize(claims.Claims.Select(c => new { c.Type, c.Value }));

            user = new User
            {
                Id = Guid.NewGuid(),
                Email = email,
                UserName = email,
                DisplayName = claims.FindFirstValue(ClaimTypes.Name) ?? email,
                PictureUrl = claims.FindFirstValue("urn:google:picture") ?? claims.FindFirstValue("picture"),
                EmailConfirmed = true,
                Locale = claims.FindFirstValue("locale") ?? claims.FindFirstValue("lang") ?? null,
                Birthdate = claims.FindFirstValue("birthdate") ?? claims.FindFirstValue("dob") ?? null,
                PhoneNumberRaw = claims.FindFirstValue("phone_number") ?? null,
                CreatedAt = DateTime.UtcNow,
                UserAgent = userAgent,
                MetadataJson = claimsJson
            };

            var createResult = await _userManager.CreateAsync(user);
            if (!createResult.Succeeded)
            {
                var errs = string.Join(", ", createResult.Errors.Select(e => e.Description));
                _logger.LogError("Failed to create user for external login (email: {Email}): {Errors}", email, errs);
                throw new InvalidOperationException($"Failed to create user: {errs}");
            }

            var roleResult = await _userManager.AddToRoleAsync(user, "User");
            if (!roleResult.Succeeded)
            {
                var errs = string.Join(", ", roleResult.Errors.Select(e => e.Description));
                _logger.LogWarning("AddToRoleAsync returned errors for {Email}: {Errors}", email, errs);
                throw new InvalidOperationException($"Failed to add user to role: {errs}");
            }

            var info = new UserLoginInfo("Google", claims.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty, "Google");
            var loginResult = await _userManager.AddLoginAsync(user, info);
            if (!loginResult.Succeeded)
            {
                var errs = string.Join(", ", loginResult.Errors.Select(e => e.Description));
                _logger.LogError("Failed to login user (email: {Email}): {Errors}", email, errs);
                throw new InvalidOperationException($"Failed to login user: {errs}");
            }
        }

        var (accessToken, accessExpiresAt, refreshPlain, refreshExpiresAt) = await _tokenService.GenerateTokensAsync(user, ipAddress);

        try
        {
            user.LastLoginAt = DateTime.UtcNow;
            user.LastLoginIp = ipAddress;
            await _userManager.UpdateAsync(user);
        }
        catch (Exception ex) { _logger.LogWarning(ex, "Failed to update last login info for user {UserId}", user?.Id); }

        try 
        {
            _tokenService.WriteTokenAsHttpOnlyCookie("ACCESS_TOKEN", accessToken, accessExpiresAt);
            _tokenService.WriteTokenAsHttpOnlyCookie("REFRESH_TOKEN", refreshPlain, refreshExpiresAt);
        }
        catch (Exception ex) { _logger.LogWarning(ex, "Failed to write token cookies for user {UserId}", user?.Id); }

        //var userDto = new UserDTO(user.Id.ToString(), user.DisplayName, user.PictureUrl, user.Email, user.Locale);
        //return new AuthResultDTO(accessToken, accessExpiresAt, userDto);
    }

    public async Task RevokeRt(string token)
    {
        await _tokenService.RevokeRefreshTokenAsync(token);
    }

    public async Task RefreshTokensAsync(string refreshToken, string ipAddress)
    {
        var (accessToken, accessExpiresAt, newRefreshTokenPlain) = await _tokenService.RefreshAsync(refreshToken, ipAddress);
        var refreshExpiresAt = DateTime.UtcNow.AddDays(30);

        _tokenService.WriteTokenAsHttpOnlyCookie("ACCESS_TOKEN", accessToken, accessExpiresAt);
        _tokenService.WriteTokenAsHttpOnlyCookie("REFRESH_TOKEN", newRefreshTokenPlain, refreshExpiresAt);

        //var userDto = new UserDTO(
        //    user.Id.ToString(),
        //    user.DisplayName,
        //    user.PictureUrl,
        //    user.Email,
        //    user.Locale
        //);

        //return new AuthResultDTO(accessToken, accessExpiresAt, userDto);
    }

    public AuthenticationProperties GetAuthProperties(string url)
    {
        var httpContext = _signInManager.Context;
        var linkGenerator = httpContext.RequestServices.GetRequiredService<LinkGenerator>();
        var callbackUrl = linkGenerator.GetPathByName(httpContext, "GoogleLoginCallback");
        if (!string.IsNullOrEmpty(url))
        {
            callbackUrl += $"?returnUrl={Uri.EscapeDataString(url)}";
        }
        var properties = _signInManager.ConfigureExternalAuthenticationProperties("Google", callbackUrl);
        return properties;
    }

    public async Task<UserDTO> GetCurrentUserAsync(HttpContext context)
    {
        _logger.LogInformation("=== AUTH SERVICE DEBUG ===");
        _logger.LogInformation("Request Path: {Path}", context.Request.Path);

        // 1. Sprawdź WSZYSTKIE cookies
        _logger.LogInformation("All cookies in request ({Count}):", context.Request.Cookies.Count);
        foreach (var cookie in context.Request.Cookies)
        {
            _logger.LogInformation("  - {Key}: {Length} chars", cookie.Key, cookie.Value?.Length ?? 0);
        }

        // 2. Sprawdź konkretnie ACCESS_TOKEN
        var accessToken = context.Request.Cookies["ACCESS_TOKEN"];
        _logger.LogInformation("ACCESS_TOKEN from cookies: {HasToken}",
            string.IsNullOrEmpty(accessToken) ? "NULL/EMPTY" : $"FOUND ({accessToken.Length} chars)");

        if (string.IsNullOrEmpty(accessToken))
        {
            // 3. Sprawdź czy może jest w headerze
            var authHeader = context.Request.Headers["Authorization"].FirstOrDefault();
            if (!string.IsNullOrEmpty(authHeader) && authHeader.StartsWith("Bearer "))
            {
                accessToken = authHeader.Substring("Bearer ".Length).Trim();
                _logger.LogInformation("Found ACCESS_TOKEN in Authorization header: {Length} chars",
                    accessToken.Length);
            }
            else
            {
                _logger.LogWarning("No ACCESS_TOKEN found in cookies or headers");
                throw new UnauthorizedAccessException("No access token");
            }
        }

        // 4. Zweryfikuj token
        try
        {
            var handler = new JwtSecurityTokenHandler();

            // 4a. Sprawdź czy token można przeczytać
            if (!handler.CanReadToken(accessToken))
            {
                _logger.LogError("Cannot read JWT token (invalid format)");
                throw new UnauthorizedAccessException("Invalid token format");
            }

            var jwtToken = handler.ReadJwtToken(accessToken);
            _logger.LogInformation("JWT Token parsed successfully");
            _logger.LogInformation("  Issuer: {Issuer}", jwtToken.Issuer);
            _logger.LogInformation("  Audience: {Audience}", jwtToken.Audiences?.FirstOrDefault());
            _logger.LogInformation("  Valid From: {ValidFrom}", jwtToken.ValidFrom);
            _logger.LogInformation("  Valid To: {ValidTo}", jwtToken.ValidTo);
            _logger.LogInformation("  Claims: {Count}", jwtToken.Claims.Count());

            // 4b. Sprawdź czy token nie wygasł
            if (jwtToken.ValidTo < DateTime.UtcNow)
            {
                _logger.LogWarning("Token expired at {Expired}, current time: {Now}",
                    jwtToken.ValidTo, DateTime.UtcNow);
                throw new UnauthorizedAccessException("Token expired");
            }

            // 4c. Pobierz użytkownika z bazy
            var userId = jwtToken.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
            {
                userId = jwtToken.Claims.FirstOrDefault(c => c.Type == "sub")?.Value;
            }

            _logger.LogInformation("User ID from token: {UserId}", userId);

            if (string.IsNullOrEmpty(userId))
            {
                throw new UnauthorizedAccessException("No user ID in token");
            }

            var user = await _userManager.FindByIdAsync(userId);
            if (user == null)
            {
                _logger.LogWarning("User not found in database: {UserId}", userId);
                throw new UnauthorizedAccessException("User not found");
            }

            _logger.LogInformation("User found: {Email}", user.Email);

            return new UserDTO(
            user.Id.ToString(),
            user.DisplayName,
            user.PictureUrl,
            user.Email,
            user.Locale
            );
        }
        catch (SecurityTokenException ex)
        {
            _logger.LogError(ex, "JWT validation failed");
            throw new UnauthorizedAccessException("Invalid token");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error in GetCurrentUserAsync");
            throw;
        }
    }
}
