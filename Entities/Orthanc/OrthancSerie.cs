using System.Text.Json.Serialization;

namespace Entities.Orthanc;

public class OrthancSerie
{
    [JsonPropertyName("ID")]
    public string Id { get; set; } = string.Empty;
    [JsonPropertyName("ParentStudy")]
    public string ParentStudy { get; set; } = string.Empty;
    [JsonPropertyName("LastUpdate")]
    public string LastUpdate { get; set; } = string.Empty;
    [JsonPropertyName("Instances")]
    public List<string> Instances { get; set; } = [];
    [JsonPropertyName("Type")]
    public string Type { get; set; } = string.Empty;
    [JsonPropertyName("MainDicomTags")]
    public Dictionary<string, string> MainDicomTags { get; set; } = [];

    public string Modality => MainDicomTags.GetValueOrDefault("Modality") ?? string.Empty;
    public string SeriesDescription => MainDicomTags.GetValueOrDefault("SeriesDescription") ?? string.Empty;
    public string SeriesDate => MainDicomTags.GetValueOrDefault("SeriesDate") ?? string.Empty;
    public string SeriesTime => MainDicomTags.GetValueOrDefault("SeriesTime") ?? string.Empty;
    public string SeriesNumber => MainDicomTags.GetValueOrDefault("SeriesNumber") ?? string.Empty;
    public string SeriesInstanceUID => MainDicomTags.GetValueOrDefault("SeriesInstanceUID") ?? string.Empty;
}
