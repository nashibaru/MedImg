using praca_dyplomowa.Server.Services.Abstractions;

namespace praca_dyplomowa.Server.Services;

public class DicomService(HttpClient httpClient, ILogger<DicomService> logger) : IDicomService
{
    private readonly HttpClient _httpClient = httpClient;
    private readonly ILogger<DicomService> _logger = logger;

    public async Task<string> UploadDicomAsync(Stream stream)
    {
        var content = new StreamContent(stream);
        content.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/dicom");
        var response = await _httpClient.PostAsync("instances", content);
        response.EnsureSuccessStatusCode();
        var result = await response.Content.ReadFromJsonAsync<Dictionary<string, string>>();
        return result?["ID"] ?? throw new Exception("Failed to upload DICOM");
    }

    public async Task<Stream> DownloadInstanceAsync(string instanceId)
    {
        var response = await _httpClient.GetAsync($"instances/{instanceId}/file");
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadAsStreamAsync();
    }

    public async Task<Stream> DownloadSeriesArchiveAsync(string seriesId)
    {
        var response = await _httpClient.GetAsync($"series/{seriesId}/archive");
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadAsStreamAsync();
    }

    public async Task<Stream> CreateArchiveForStudiesAsync(List<string> studyIds)
    {
        var resources = string.Join(",", studyIds);
        var response = await _httpClient.PostAsync($"tools/create-archive?resources={resources}", null);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadAsStreamAsync();
    }
}