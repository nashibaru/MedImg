namespace Entities.DTOs;

public class AuthResultDTO(string accessToken, DateTime atExpiresAt, UserDTO user)
{
    public UserDTO User { get; set; } = user;
    public string AccessToken { get; set; } = accessToken;
    public DateTime AtExpiresAt { get; set; } = atExpiresAt;
}