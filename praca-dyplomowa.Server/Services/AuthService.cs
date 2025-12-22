using Entities.DTOs;
using Entities.Models;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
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
        var userIdClaim = context.User.FindFirstValue(ClaimTypes.NameIdentifier) ??
                         context.User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            throw new UnauthorizedAccessException("Invalid user identifier");
        }

        var user = await _userManager.FindByIdAsync(userId.ToString());
        return user == null
            ? throw new UnauthorizedAccessException("User not found")
            : new UserDTO(
            user.Id.ToString(),
            user.DisplayName,
            user.PictureUrl,
            user.Email,
            user.Locale
        );
    }
}
