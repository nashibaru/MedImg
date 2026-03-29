namespace Entities.Options;

public class OrthancOptions
{
    public const string OrthancOptionsKey = "Orthanc";
    public string BaseUrl { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}
