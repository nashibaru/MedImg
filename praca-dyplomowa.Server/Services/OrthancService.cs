using Entities.Orthanc;
using praca_dyplomowa.Server.Services.Abstractions;
using System.Text;
using System.Text.Json;

namespace praca_dyplomowa.Server.Services;

public class OrthancService(IHttpClientFactory httpClientFactory, ILogger<OrthancService> logger) : IOrthancService
{
    private readonly HttpClient _httpClient = httpClientFactory.CreateClient("Orthanc");
    private readonly ILogger<OrthancService> _logger = logger;

    public async Task<List<string>> GetStudyIdsAsync()
    {
        try
        {
            var response = await _httpClient.GetAsync("studies");
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadFromJsonAsync<List<string>>() ?? [];
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting study IDs");
            return [];
        }
    }

    public async Task<List<string>> GetSeriesIdsAsync()
    {
        try
        {
            var response = await _httpClient.GetAsync("series");
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadFromJsonAsync<List<string>>() ?? [];
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting series IDs");
            return [];
        }
    }

    public async Task<List<string>> GetinstancesIdsAsync()
    {
        try
        {
            var response = await _httpClient.GetAsync("instances");
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadFromJsonAsync<List<string>>() ?? [];
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting instance IDs");
            return [];
        }
    }

    public async Task<List<string>> GetStudySeriesAsync(string studyId)
    {
        try
        {
            var response = await _httpClient.GetAsync($"studies/{studyId}/series");
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadFromJsonAsync<List<string>>() ?? [];
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting study series for {StudyId}", studyId);
            return [];
        }
    }

    public async Task<List<string>> GetStudyInstancesAsync(string studyId)
    {
        try
        {
            var response = await _httpClient.GetAsync($"studies/{studyId}/instances");
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadFromJsonAsync<List<string>>() ?? [];
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting study instances for {StudyId}", studyId);
            return [];
        }
    }

    public async Task<List<string>> GetSeriesInstancesAsync(string serieId)
    {
        try
        {
            var response = await _httpClient.GetAsync($"series/{serieId}/instances");
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadFromJsonAsync<List<string>>() ?? [];
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting series instances for {SeriesId}", serieId);
            return [];
        }
    }

    public async Task<OrthancStudy> GetStudyDetailsAsync(string studyId)
    {
        try
        {
            var response = await _httpClient.GetAsync($"studies/{studyId}");
            response.EnsureSuccessStatusCode();
            var study = await response.Content.ReadFromJsonAsync<OrthancStudy>() ?? throw new Exception($"Study {studyId} not found");
            return study;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting study details for {StudyId}", studyId);
            throw;
        }
    }

    public async Task<OrthancSerie> GetSeriesDetailsAsync(string seriesId)
    {
        try
        {
            var response = await _httpClient.GetAsync($"series/{seriesId}");
            response.EnsureSuccessStatusCode();
            var series = await response.Content.ReadFromJsonAsync<OrthancSerie>();
            return series ?? throw new Exception($"Series {seriesId} not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting series details for {SeriesId}", seriesId);
            throw;
        }
    }

    public async Task<OrthancInstance> GetInstanceDetailsAsync(string instanceId)
    {
        try
        {
            var response = await _httpClient.GetAsync($"instances/{instanceId}");
            response.EnsureSuccessStatusCode();
            var instance = await response.Content.ReadFromJsonAsync<OrthancInstance>() ?? throw new Exception($"Instance {instanceId} not found");
            return instance;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting instance details for {InstanceId}", instanceId);
            throw;
        }
    }

    public async Task<List<string>> FindStudiesAsync(string query = "")
    {
        try
        {
            var url = string.IsNullOrEmpty(query) ? "studies" : $"tools/find?Level=Study&Query={query}";
            var response = await _httpClient.GetAsync(url);
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadFromJsonAsync<List<string>>() ?? [];
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error finding studies with query: {Query}", query);
            return [];
        }
    }

    public async Task<List<OrthancStudy>> GetStudiesWithDetailsAsync()
    {
        try
        {
            var studyIds = await GetStudyIdsAsync();
            var studies = new List<OrthancStudy>();
            foreach (var studyId in studyIds.Take(50))
            {
                try
                {
                    var study = await GetStudyDetailsAsync(studyId);
                    studies.Add(study);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Error getting details for study {StudyId}", studyId);
                }
            }
            return studies;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting studies with details");
            return [];
        }
    }

    public async Task<OrthancStatistics> GetStatisticsAsync()
    {
        try
        {
            var response = await _httpClient.GetAsync("statistics");
            response.EnsureSuccessStatusCode();
            var stats = await response.Content.ReadFromJsonAsync<OrthancStatistics>();
            return stats ?? new OrthancStatistics();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting statistics");
            return new OrthancStatistics();
        }
    }

    public async Task<string?> FindInstanceBySopInstanceUidAsync(string sopInstanceUid)
    {
        var query = new
        {
            Level = "Instance",
            Query = new Dictionary<string, string> { { "SOPInstanceUID", sopInstanceUid } }
        };
        var content = new StringContent(JsonSerializer.Serialize(query), Encoding.UTF8, "application/json");
        var response = await _httpClient.PostAsync("tools/find", content);
        response.EnsureSuccessStatusCode();
        var ids = await response.Content.ReadFromJsonAsync<List<string>>();
        return ids?.FirstOrDefault();
    }

    public async Task<Dictionary<string, JsonElement>> GetInstanceTagsAsync(string instanceId)
    {
        var response = await _httpClient.GetAsync($"instances/{instanceId}/tags");
        response.EnsureSuccessStatusCode();

        var tags = await response.Content.ReadFromJsonAsync<Dictionary<string, JsonElement>>()
                   ?? throw new Exception("No tags returned");

        return tags;
    }

    public async Task DeleteInstanceAsync(string instanceId)
    {
        var response = await _httpClient.DeleteAsync($"instances/{instanceId}");
        response.EnsureSuccessStatusCode();
    }
}