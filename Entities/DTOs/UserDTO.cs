namespace Entities.DTOs;

public class UserDTO
{
    public string? Id { get; set; }
    public string? DisplayName { get; set; }
    public string? PictureUrl { get; set; }
    public string? Email { get; set; }
    public string? Locale { get; set; }

    public UserDTO(string? id, string? displayName, string? pictureUrl, string? email, string? locale)
    {
        Id = id;
        DisplayName = displayName;
        PictureUrl = pictureUrl;
        Email = email;
        Locale = locale;
    }
}
