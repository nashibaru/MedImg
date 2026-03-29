using Entities.Models;
using Entities.Options;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using praca_dyplomowa.Server.Data;
using praca_dyplomowa.Server.Services;
using praca_dyplomowa.Server.Services.Abstractions;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi(); // https://aka.ms/aspnet/openapi

builder.Services.AddDbContext<ApplicationDbContext>(options => options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddIdentity<User, IdentityRole<Guid>>(options =>
{
    options.User.RequireUniqueEmail = true;
    options.SignIn.RequireConfirmedAccount = false;
})
.AddEntityFrameworkStores<ApplicationDbContext>();

builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection(JwtOptions.JwtOptionsKey));

builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", policy =>
    {
        policy.WithOrigins("https://localhost:5173", "http://localhost:5173")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();

builder.Services.AddAuthentication(options =>
{
    options.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    options.DefaultAuthenticateScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = CookieAuthenticationDefaults.AuthenticationScheme;
})
.AddCookie()
.AddGoogle(googleOptions =>
{
    googleOptions.ClientId = builder.Configuration["Authentication:Google:ClientId"]
                             ?? throw new InvalidOperationException("Missing configuration value: Authentication:Google:ClientId");
    googleOptions.ClientSecret = builder.Configuration["Authentication:Google:ClientSecret"]
                                 ?? throw new InvalidOperationException("Missing configuration value: Authentication:Google:ClientSecret");
    googleOptions.SignInScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    
    googleOptions.Scope.Add("openid");
    googleOptions.Scope.Add("profile");
    googleOptions.Scope.Add("email");
    googleOptions.ClaimActions.MapJsonKey("urn:google:picture", "picture", "url");
})
.AddJwtBearer(options =>
{
    var jwtOptions = builder.Configuration.GetSection(JwtOptions.JwtOptionsKey).Get<JwtOptions>() ?? throw new ArgumentException(nameof(JwtOptions));

    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtOptions.Issuer,
        ValidAudience = jwtOptions.Audience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.Secret))
    };

    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var token = context.Request.Cookies["ACCESS_TOKEN"];

            Console.WriteLine($"=== JWT BEARER DEBUG ===");
            Console.WriteLine($"Token from cookies: {(string.IsNullOrEmpty(token) ? "NULL" : $"FOUND ({token.Length} chars)")}");

            if (!string.IsNullOrEmpty(token))
            {
                context.Token = token;
            }
            else
            {
                // Sprawdź też w headerze na wszelki wypadek
                token = context.Request.Headers.Authorization.FirstOrDefault()?.Replace("Bearer ", "");
                if (!string.IsNullOrEmpty(token))
                {
                    context.Token = token;
                }
            }

            return Task.CompletedTask;
        },
        OnAuthenticationFailed = context =>
        {
            Console.WriteLine($"=== JWT AUTH FAILED ===");
            Console.WriteLine($"Exception: {context.Exception.Message}");
            Console.WriteLine($"Token: {context.Request.Headers.Authorization.FirstOrDefault()}");
            return Task.CompletedTask;
        }
    };
});

builder.Services.AddAuthorization();
builder.Services.AddHttpContextAccessor();

builder.Services.Configure<OrthancOptions>(builder.Configuration.GetSection(OrthancOptions.OrthancOptionsKey));

builder.Services.AddLogging();
builder.Services.AddScoped<IOrthancService, OrthancService>();
//builder.Services.AddScoped<IDicomService, DicomService>();
builder.Services.AddHttpClient<IDicomService, DicomService>("Orthanc", (serviceProvider, client) =>
{
    var options = serviceProvider.GetRequiredService<IOptions<OrthancOptions>>().Value;
    client.BaseAddress = new Uri(options.BaseUrl);
    var byteArray = Encoding.ASCII.GetBytes($"{options.Username}:{options.Password}");
    client.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Basic", Convert.ToBase64String(byteArray));
    client.Timeout = TimeSpan.FromMinutes(5);
});
builder.Services.AddScoped<BindingService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}
//app.UseDefaultFiles();
//app.MapStaticAssets();
app.UseHttpsRedirection();
app.UseCors("CorsPolicy");
//app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/api/auth/login/google", ([FromQuery] string returnUrl, SignInManager<User> signInManager, HttpContext context, LinkGenerator linkGenerator) =>
{
    var properties = signInManager.ConfigureExternalAuthenticationProperties("Google",
        linkGenerator.GetPathByName(context, "GoogleLoginCallback") + $"?returnUrl={returnUrl}");

    return Results.Challenge(properties, ["Google"]);
});

app.MapGet("/api/auth/google/callback", async ([FromQuery] string returnUrl, HttpContext context, IAuthService authService) =>
{
    var result = await context.AuthenticateAsync(GoogleDefaults.AuthenticationScheme);
    if (!result.Succeeded)
    {
        return Results.Unauthorized();
    }

    var ip = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    await authService.Authenticate(result.Principal, ip);
    return Results.Redirect(returnUrl);
}).WithName("GoogleLoginCallback");

app.MapPost("/api/auth/refresh", async (HttpContext context, IAuthService authService) =>
{
    var refreshToken = context.Request.Cookies["REFRESH_TOKEN"];
    if (string.IsNullOrEmpty(refreshToken))
    {
        return Results.Unauthorized();
    }

    var ip = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    await authService.RefreshTokensAsync(refreshToken, ip);
    return Results.Ok();
});

app.MapPost("/api/auth/logout", async (HttpContext context, IAuthService authService) =>
{
    var refreshToken = context.Request.Cookies["REFRESH_TOKEN"];
    if (!string.IsNullOrEmpty(refreshToken))
    {
        await authService.RevokeRt(refreshToken);
    }

    context.Response.Cookies.Delete("ACCESS_TOKEN");
    context.Response.Cookies.Delete("REFRESH_TOKEN");

    await context.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);

    return Results.Ok();
});

app.MapGet("/api/dashboard", () => Results.Ok("Witaj")).RequireAuthorization();

app.MapGet("/api/auth/me", async (HttpContext context, IAuthService authService) =>
{
    // Ręcznie sprawdź autentykację zamiast [Authorize]
    var accessToken = context.Request.Cookies["ACCESS_TOKEN"];

    if (string.IsNullOrEmpty(accessToken))
    {
        return Results.Unauthorized();
    }

    try
    {
        var userDto = await authService.GetCurrentUserAsync(context);
        return Results.Ok(userDto);
    }
    catch (UnauthorizedAccessException)
    {
        return Results.Unauthorized();
    }
    catch (Exception ex)
    {
        return Results.Problem($"Internal server error: {ex.Message}");
    }
});

app.MapControllers();
app.MapFallbackToFile("/index.html");
app.Run();