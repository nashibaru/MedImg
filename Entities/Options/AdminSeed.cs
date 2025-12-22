using Entities.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Entities.Options;

public class AdminSeed(IConfiguration config, UserManager<User> userManager, ILogger<AdminSeed> logger)
{
    private readonly IConfiguration _config = config;
    private readonly UserManager<User> _userManager = userManager;
    private readonly ILogger<AdminSeed> _logger = logger;

    public async Task EnsureAdminAsync()
    {
        var email = "arglax721@gmail.com";
        var existing = await _userManager.FindByEmailAsync(email);
        if (existing == null)
        {
            var user = new User
            {
                Id = Guid.NewGuid(),
                Email = email,
                UserName = "ADMIN",
                DisplayName = "ADMIN",
                EmailConfirmed = true,
                CreatedAt = DateTime.UtcNow
            };
            var cr = await _userManager.CreateAsync(user);
            if (!cr.Succeeded)
            {
                _logger.LogError("AdminSeeder: failed to create user {Email}: {Errors}", email, string.Join(", ", cr.Errors.Select(e => e.Description)));
            }

            var roleRes = await _userManager.AddToRoleAsync(user, "Admin");
            if (!roleRes.Succeeded)
            {
                _logger.LogError("AdminSeeder: failed to add Admin role to {Email}: {Errors}", email, string.Join(", ", roleRes.Errors.Select(e => e.Description)));
            }
            else
            {
                _logger.LogInformation("AdminSeeder: created admin {Email}", email);
            }
        }
        else
        {
            // jeśli istnieje, upewnij się że ma rolę Admin
            var roles = await _userManager.GetRolesAsync(existing);
            if (!roles.Contains("Admin"))
            {
                await _userManager.AddToRoleAsync(existing, "Admin");
                _logger.LogInformation("AdminSeeder: granted Admin role to existing user {Email}", email);
            }
        }
    }
}
