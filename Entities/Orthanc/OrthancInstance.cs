using System.Text.Json.Serialization;

namespace Entities.Orthanc;

public class OrthancInstance
{
    [JsonPropertyName("ID")]
    public string Id { get; set; } = string.Empty;
    [JsonPropertyName("ParentSeries")]
    public string ParentSeries { get; set; } = string.Empty;
    [JsonPropertyName("LastUpdate")]
    public string LastUpdate { get; set; } = string.Empty;
    [JsonPropertyName("FileSize")]
    public long FileSize { get; set; }
    [JsonPropertyName("FileUuid")]
    public string FileUuid { get; set; } = string.Empty;
    [JsonPropertyName("IndexInSeries")]
    public int IndexInSeries { get; set; }
    [JsonPropertyName("Type")]
    public string Type { get; set; } = string.Empty;
    [JsonPropertyName("MainDicomTags")]
    public Dictionary<string, string> MainDicomTags { get; set; } = [];
    [JsonPropertyName("Tags")]
    public Dictionary<string, object> Tags { get; set; } = [];

    public string SopClassUID => MainDicomTags.GetValueOrDefault("SOPClassUID") ?? string.Empty;
    public string SopInstanceUID => MainDicomTags.GetValueOrDefault("SOPInstanceUID") ?? string.Empty;
    public string InstanceNumber => MainDicomTags.GetValueOrDefault("InstanceNumber") ?? string.Empty;
    public string ImageComments => MainDicomTags.GetValueOrDefault("ImageComments") ?? string.Empty;

    public string FileUrl => $"instances/{Id}/file";
    public string PreviewUrl => $"instances/{Id}/preview";
    public string TagsUrl => $"instances/{Id}/tags";
}
