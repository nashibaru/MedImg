using Entities.DTOs;
using Microsoft.AspNetCore.Authentication;
using System.Security.Claims;

namespace praca_dyplomowa.Server.Services.Abstractions
{
    public interface IAuthService
    {
        Task Authenticate(ClaimsPrincipal? claims, string ipAddress = "unknown");
        Task RevokeRt(string token);
        Task RefreshTokensAsync(string refreshToken, string ipAddress);
        AuthenticationProperties GetAuthProperties(string url);
        Task<UserDTO> GetCurrentUserAsync(HttpContext httpContext);
    }
}