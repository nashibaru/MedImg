using System.Text.Json.Serialization;

namespace Entities.Orthanc;

public class OrthancInstanceDetails
{
    [JsonPropertyName("ID")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("Path")]
    public string Path { get; set; } = string.Empty;

    [JsonPropertyName("TransferSyntax")]
    public string TransferSyntax { get; set; } = string.Empty;

    [JsonPropertyName("SOPClassUID")]
    public string SopClassUID { get; set; } = string.Empty;

    [JsonPropertyName("SOPInstanceUID")]
    public string SopInstanceUID { get; set; } = string.Empty;
}