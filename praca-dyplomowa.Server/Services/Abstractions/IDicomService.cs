namespace praca_dyplomowa.Server.Services.Abstractions;

public interface IDicomService
{
    Task<string> UploadDicomAsync(Stream stream);
    Task<Stream> DownloadInstanceAsync(string instanceId);
    Task<Stream> DownloadSeriesArchiveAsync(string seriesId);
    Task<Stream> CreateArchiveForStudiesAsync(List<string> studyIds);
}
