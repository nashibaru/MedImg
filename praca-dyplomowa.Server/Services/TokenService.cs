using Entities.Models;
using Entities.Options;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using praca_dyplomowa.Server.Data;
using praca_dyplomowa.Server.Services.Abstractions;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace praca_dyplomowa.Server.Services;

public class TokenService(IOptions<JwtOptions> options, IHttpContextAccessor accessor, ApplicationDbContext db, ILogger<TokenService> logger, UserManager<User> userManager) : ITokenService
{
    private readonly JwtOptions _jwtOptions = options?.Value ?? throw new ArgumentNullException(nameof(options));
    private readonly IHttpContextAccessor _accessor = accessor ?? throw new ArgumentNullException(nameof(accessor));
    private readonly ApplicationDbContext _db = db ?? throw new ArgumentNullException(nameof(db));
    private readonly ILogger<TokenService> _logger = logger;
    private readonly UserManager<User> _userManager = userManager ?? throw new ArgumentNullException(nameof(userManager));

    public async Task<(string jwt, DateTime expiresAt)> GenerateJwt(User user)
    {
        ArgumentNullException.ThrowIfNull(user);
        var now = DateTime.UtcNow;
        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtOptions.Secret));
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            //new(JwtRegisteredClaimNames.Iat, new DateTimeOffset(now).ToUnixTimeSeconds().ToString(), ClaimValueTypes.Integer64),
            //new(ClaimTypes.Name, user.DisplayName ?? string.Empty),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
        };

        var roles = await _userManager.GetRolesAsync(user);
        foreach (var role in roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        var token = new JwtSecurityToken(
            issuer: _jwtOptions.Issuer,
            audience: _jwtOptions.Audience,
            claims: claims,
            notBefore: now,
            expires: now.AddMinutes(_jwtOptions.AccessTokenMinutes),
            signingCredentials: credentials
        );

        var jwt = new JwtSecurityTokenHandler().WriteToken(token);
        return (jwt, token.ValidTo);
    }

    public string GenerateRefreshToken()
    {
        var randomNumber = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomNumber);
        return Convert.ToBase64String(randomNumber);
    }

    public async Task<(string accessToken, DateTime accessExpiresAt, string refreshTokenPlain, DateTime refreshExpiresAt)>
    GenerateTokensAsync(User user, string ipAddress)
    {
        var refreshPlain = GenerateRefreshToken();
        var hash = ComputeSha256Hash(refreshPlain);
        var refreshExpires = DateTime.UtcNow.AddDays(30);
        await _db.RefreshTokens.AddAsync(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = hash,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddDays(30),
            CreatedByIp = ipAddress
        });
        var (jwt, accessExpires) = await GenerateJwt(user);
        await _db.SaveChangesAsync();
        return (jwt, accessExpires, refreshPlain, refreshExpires);
    }

    public async Task<(string accessToken, DateTime accessExpiresAt, string newRefreshTokenPlain)>
    RefreshAsync(string refreshTokenPlain, string ipAddress)
    {
        if (string.IsNullOrEmpty(refreshTokenPlain)) throw new SecurityTokenException("Invalid refresh token");

        var hash = ComputeSha256Hash(refreshTokenPlain);
        var existing = await _db.RefreshTokens
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.TokenHash == hash && !r.Revoked);

        if (existing == null || existing.ExpiresAt <= DateTime.UtcNow)
        {
            _logger?.LogWarning("Invalid or expired refresh token");
            throw new SecurityTokenException("Invalid refresh token");
        }

        var user = existing.User ?? await _db.Users.FirstOrDefaultAsync(u => u.Id == existing.UserId);
        if (user == null)
        {
            _logger?.LogWarning("User not found for refresh token (UserId: {UserId})", existing.UserId);
            throw new SecurityTokenException("Invalid token user");
        }

        if (existing.Revoked)
        {
            _logger?.LogWarning("Refresh token revoked for user {UserId}", existing.UserId);
            throw new SecurityTokenException("Refresh token revoked");
        }

        existing.Revoked = true;
        existing.RevokedAt = DateTime.UtcNow;
        existing.RevokedByIp = ipAddress;
        var newPlain = GenerateRefreshToken();
        hash = ComputeSha256Hash(newPlain);
        existing.ReplacedByTokenHash = ComputeSha256Hash(newPlain);

        await _db.RefreshTokens.AddAsync(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = hash,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddDays(30),
            CreatedByIp = ipAddress
        });

        var (newJwt, newAccessExpires) = await GenerateJwt(user);
        await _db.SaveChangesAsync();
        return (newJwt, newAccessExpires, newPlain);
    }

    public async Task RevokeRefreshTokenAsync(string refreshTokenPlain)
    {
        if (string.IsNullOrEmpty(refreshTokenPlain)) throw new SecurityTokenException("Invalid refresh token");
        var hash = ComputeSha256Hash(refreshTokenPlain);
        var existing = await _db.RefreshTokens.FirstOrDefaultAsync(r => r.TokenHash == hash);
        if (existing != null)
        {
            existing.Revoked = true;
            existing.RevokedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
        }
    }

    public void WriteTokenAsHttpOnlyCookie(string cookieName, string token, DateTime expireAt)
    {
        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Expires = expireAt,
            IsEssential = true,
            Secure = true,
            SameSite = SameSiteMode.Lax
        };
        try { _accessor.HttpContext?.Response.Cookies.Append(cookieName, token, cookieOptions); }
        catch (Exception ex) { _logger?.LogError(ex, "Failed to write refresh cookie"); }
    }

    private static string ComputeSha256Hash(string raw) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(raw)));
    public string GetUserAgent()
    {
        try
        {
            return _accessor.HttpContext?.Request.Headers.UserAgent.FirstOrDefault() ?? "unknown";
        }
        catch
        {
            return "unknown";
        }
    }
}