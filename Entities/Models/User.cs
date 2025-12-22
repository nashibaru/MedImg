using Microsoft.AspNetCore.Identity;

namespace Entities.Models;

public class User : IdentityUser<Guid>
{
    public string? DisplayName { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string? PictureUrl { get; set; }
    public string? Locale { get; set; }
    public string? ProfileUrl { get; set; }
    public string? Gender { get; set; }
    public string? Birthdate { get; set; }
    public string? PhoneNumberRaw { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastLoginAt { get; set; }
    public string? LastLoginIp { get; set; }
    public string? UserAgent { get; set; }
    public string? MetadataJson { get; set; }
    public ICollection<RefreshToken> RefreshTokens { get; set; } = [];
}