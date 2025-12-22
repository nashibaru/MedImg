//using Microsoft.AspNetCore.Authentication;
//using Microsoft.AspNetCore.Authentication.Cookies;
//using Microsoft.AspNetCore.Authentication.Google;
//using Microsoft.AspNetCore.Identity;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.IdentityModel.Tokens;
//using praca_dyplomowa.Server.Services;
//using System.Security.Claims;

//namespace praca_dyplomowa.Server.Controllers;

//[ApiController]
//[Route("api/[controller]")]
//public class AuthController(IAuthService authService, ILogger<AuthController> logger) : ControllerBase
//{
//    private readonly IAuthService _authService = authService;
//    private readonly ILogger<AuthController> _logger = logger;

//    [HttpGet("login/google")]
//    public IActionResult GoogleLogin([FromQuery] string returnUrl)
//    {
//        var props = _authService.GetAuthProperties(returnUrl);
//        return Challenge(props, GoogleDefaults.AuthenticationScheme);
//    }

//    [HttpGet("google/callback", Name = "GoogleLoginCallback")]
//    public async Task<IActionResult> GoogleCallback([FromQuery] string? returnUrl)
//    {
//        try
//        {
//            _logger.LogInformation("Google callback received. Query: {Query}", Request.QueryString);

//            var result = await HttpContext.AuthenticateAsync(GoogleDefaults.AuthenticationScheme);
//            if (!result.Succeeded)
//            {
//                _logger.LogWarning("Google authentication failed in callback. Failure: {Failure}", result.Failure?.Message);
//                var errorUrl = returnUrl ?? $"{Request.Scheme}://{Request.Host}/login";
//                return Redirect($"{errorUrl}?error=google_auth_failed");
//            }

//            _logger.LogInformation("Google authentication successful. Principal: {Principal}", result.Principal?.Identity?.Name);

//            var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
//            var authResult = await _authService.Authenticate(result.Principal, ip);
                         
//            var frontendUrl = returnUrl ?? $"{Request.Scheme}://{Request.Host}/auth/callback";
//            var redirectUrl = $"{frontendUrl}?" +
//                             $"accessToken={Uri.EscapeDataString(authResult.AccessToken)}&" +
//                             $"expiresAt={Uri.EscapeDataString(authResult.AtExpiresAt.ToString())}";
//            _logger.LogInformation("Redirecting to frontend: {RedirectUrl}", redirectUrl);
//            return Redirect(redirectUrl);
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError(ex, "Error in Google callback");
//            var frontendUrl = returnUrl ?? $"{Request.Scheme}://{Request.Host}/login";
//            return Redirect($"{frontendUrl}?error=server_error");
//        }
//    }

//    [HttpPost("refresh")]
//    public async Task<IActionResult> Refresh()
//    {
//        try
//        {
//            var refreshToken = Request.Cookies["REFRESH_TOKEN"];

//            if (string.IsNullOrEmpty(refreshToken))
//            {
//                return Unauthorized(new { error = "Refresh token is missing" });
//            }

//            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString()
//                ?? HttpContext.Request.Headers["X-Forwarded-For"].FirstOrDefault()
//                ?? "unknown";

//            var authResult = await _authService.RefreshTokensAsync(refreshToken, ipAddress);

//            return Ok(new
//            {
//                accessToken = authResult.AccessToken,
//                expiresAt = authResult.AtExpiresAt,
//                user = authResult.User
//            });
//        }
//        catch (SecurityTokenException ex)
//        {
//            _logger.LogWarning(ex, "Token validation failed in refresh endpoint");
//            Response.Cookies.Delete("REFRESH_TOKEN");
//            return Unauthorized(new { error = ex.Message });
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError(ex, "Unexpected error in refresh endpoint");
//            return StatusCode(500, new { error = "Internal server error" });
//        }
//    }

//    [HttpPost("logout")]
//    public async Task<IActionResult> Logout()
//    {
//        try
//        {
//            var refreshToken = Request.Cookies["REFRESH_TOKEN"];
//            if (!string.IsNullOrEmpty(refreshToken))
//            {
//                await _authService.RevokeRt(refreshToken);
//            }

//            Response.Cookies.Delete("ACCESS_TOKEN");
//            Response.Cookies.Delete("REFRESH_TOKEN");

//            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);

//            return Ok();
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError(ex, "Error during logout");
//            return StatusCode(500, new { error = "Logout failed" });
//        }
//    }

//    [HttpGet("me")]
//    public async Task<IActionResult> Me()
//    {
//        try
//        {
//            var userDto = await _authService.GetCurrentUserAsync(HttpContext);
//            return Ok(userDto);
//        }
//        catch (Exception ex)
//        {
//            _logger.LogError(ex, "Error retrieving current user");
//            return StatusCode(500, new { error = "Internal server error" });
//        }
//    }
//}