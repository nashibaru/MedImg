using Entities.Orthanc;
using System.Text.Json;

namespace praca_dyplomowa.Server.Services.Abstractions;

public interface IOrthancService
{
    Task<List<string>> GetStudyIdsAsync();
    Task<List<string>> GetSeriesIdsAsync();
    Task<List<string>> GetinstancesIdsAsync();
    Task<List<string>> GetStudySeriesAsync(string studyId);
    Task<List<string>> GetStudyInstancesAsync(string studyId);
    Task<List<string>> GetSeriesInstancesAsync(string seriesId);
    Task<OrthancStudy> GetStudyDetailsAsync(string studyId);
    Task<OrthancSerie> GetSeriesDetailsAsync(string seriesId);
    Task<OrthancInstance> GetInstanceDetailsAsync(string instanceId);
    Task<List<string>> FindStudiesAsync(string query = "");
    Task<List<OrthancStudy>> GetStudiesWithDetailsAsync();
    Task<OrthancStatistics> GetStatisticsAsync();
    Task<string?> FindInstanceBySopInstanceUidAsync(string sopInstanceUid);
    Task<Dictionary<string, JsonElement>> GetInstanceTagsAsync(string instanceId);
    Task DeleteInstanceAsync(string instanceId);
}