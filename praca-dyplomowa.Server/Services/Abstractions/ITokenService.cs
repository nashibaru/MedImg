using Entities.Models;

namespace praca_dyplomowa.Server.Services.Abstractions;

public interface ITokenService
{
    Task<(string jwt, DateTime expiresAt)> GenerateJwt(User user);
    string GenerateRefreshToken();
    Task<(string accessToken, DateTime accessExpiresAt, string refreshTokenPlain, DateTime refreshExpiresAt)> GenerateTokensAsync(User user, string ipAddress);
    Task<(string accessToken, DateTime accessExpiresAt, string newRefreshTokenPlain)> RefreshAsync(string refreshTokenPlain, string ipAddress);
    Task RevokeRefreshTokenAsync(string refreshTokenPlain);
    void WriteTokenAsHttpOnlyCookie(string cookieName, string token, DateTime expiresAt);
    string GetUserAgent();
}