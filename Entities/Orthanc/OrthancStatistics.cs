using System.Text.Json.Serialization;

namespace Entities.Orthanc;

public class OrthancStatistics
{
    [JsonPropertyName("CountStudies")]
    public int CountStudies { get; set; }

    [JsonPropertyName("CountSeries")]
    public int CountSeries { get; set; }

    [JsonPropertyName("CountInstances")]
    public int CountInstances { get; set; }

    [JsonPropertyName("TotalDiskSize")]
    public string TotalDiskSize { get; set; } = string.Empty;

    [JsonPropertyName("TotalDiskSizeMB")]
    public double TotalDiskSizeMB { get; set; }
}