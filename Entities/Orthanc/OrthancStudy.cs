using System.Text.Json.Serialization;

namespace Entities.Orthanc;

public class OrthancStudy
{
    [JsonPropertyName("ID")]
    public string Id { get; set; } = string.Empty;
    [JsonPropertyName("LastUpdate")]
    public string LastUpdate { get; set; } = string.Empty;
    [JsonPropertyName("Series")]
    public List<string> Series { get; set; } = [];
    [JsonPropertyName("Instances")]
    public List<string> Instances { get; set; } = [];
    [JsonPropertyName("Type")]
    public string Type { get; set; } = string.Empty;
    [JsonPropertyName("MainDicomTags")]
    public Dictionary<string, string> MainDicomTags { get; set; } = [];

    public string StudyDescription => MainDicomTags.GetValueOrDefault("StudyDescription") ?? string.Empty;
    public string StudyDate => MainDicomTags.GetValueOrDefault("StudyDate") ?? string.Empty;
    public string StudyTime => MainDicomTags.GetValueOrDefault("StudyTime") ?? string.Empty;
    public string AccessionNumber => MainDicomTags.GetValueOrDefault("AccessionNumber") ?? string.Empty;
    public string StudyInstanceUID => MainDicomTags.GetValueOrDefault("StudyInstanceUID") ?? string.Empty;

    public DateTime? StudyDateTime
    {
        get
        {
            if (DateTime.TryParseExact(StudyDate + StudyTime.PadLeft(6, '0'),
                "yyyyMMddHHmmss", null, System.Globalization.DateTimeStyles.None, out var result))
            {
                return result;
            }
            return null;
        }
    }
}
