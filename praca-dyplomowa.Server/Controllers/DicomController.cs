using Entities.DTOs;
using Microsoft.AspNetCore.Mvc;
using praca_dyplomowa.Server.Services.Abstractions;
using System.Text;

namespace praca_dyplomowa.Server.Controllers;

[ApiController]
[Route("api/dicom")]
[Produces("application/json")]
public class DicomController(IOrthancService orthancService, IDicomService dicomService, IAuthService authService) : ControllerBase
{
    private readonly IOrthancService _orthancService = orthancService;
    private readonly IDicomService _dicomService = dicomService;
    private readonly IAuthService _authService = authService;

    [HttpGet("studies")]
    public async Task<IActionResult> GetStudies()
    {
        try
        {
            var studyIds = await _orthancService.GetStudyIdsAsync();
            return Ok(studyIds);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpGet("studies/{studyId}/instances")]
    public async Task<IActionResult> GetStudyInstances(string studyId)
    {
        try
        {
            var instances = await _orthancService.GetStudyInstancesAsync(studyId);
            return Ok(instances);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPost("upload")]
    public async Task<IActionResult> UploadDicom(IFormFile file, [FromForm] string? sopInstanceUid = null)
    {
        if (file == null || file.Length == 0) return BadRequest("No file uploaded.");
        try
        {
            async Task<string?> GetOrUploadInstanceIdAsync()
            {
                if (!string.IsNullOrEmpty(sopInstanceUid))
                {
                    var found = await _orthancService.FindInstanceBySopInstanceUidAsync(sopInstanceUid);
                    if (!string.IsNullOrEmpty(found)) return found;
                }

                await using var stream = file.OpenReadStream();
                return await _dicomService.UploadDicomAsync(stream);
            }

            var instanceId = await GetOrUploadInstanceIdAsync();

            if (string.IsNullOrEmpty(instanceId)) return StatusCode(500, "Could not obtain instanceId.");

            var instanceDetails = await _orthancService.GetInstanceDetailsAsync(instanceId);
            var seriesId = instanceDetails.ParentSeries;

            return Ok(new
            {
                Success = true,
                InstanceId = instanceId,
                SeriesId = seriesId,
                Message = "File uploaded and linked to user"
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpGet("download/{instanceId}/file")]
    public async Task<IActionResult> DownloadInstance(string instanceId)
    {
        try
        {
            var dicomStream = await _dicomService.DownloadInstanceAsync(instanceId);
            return File(dicomStream, "application/dicom", $"{instanceId}.dcm");
        }
        catch (HttpRequestException ex) when (ex.StatusCode == System.Net.HttpStatusCode.NotFound)
        {
            return NotFound(new { error = "Instance not found" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpGet("series/{seriesId}/archive")]
    public async Task<IActionResult> DownloadSeriesArchive(string seriesId)
    {
        try
        {
            var archiveStream = await _dicomService.DownloadSeriesArchiveAsync(seriesId);
            return File(archiveStream, "application/zip", $"{seriesId}.zip");
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPost("archive/multiple-studies")]
    public async Task<IActionResult> CreateArchiveForStudies([FromBody] List<string> studyIds)
    {
        if (studyIds == null || studyIds.Count == 0)
            return BadRequest("No study IDs provided");

        try
        {
            var archiveStream = await _dicomService.CreateArchiveForStudiesAsync(studyIds);
            var timestamp = DateTime.Now.ToString("yyyyMMdd_HHmmss");
            return File(archiveStream, "application/zip", $"studies_{timestamp}.zip");
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpGet("instances/{instanceId}/preview")]
    public async Task<IActionResult> GetInstancePreview(string instanceId)
    {
        try
        {
            var client = new HttpClient
            {
                BaseAddress = new Uri("http://localhost:8042/")
            };
            var byteArray = Encoding.ASCII.GetBytes("orthanc:orthanc");
            client.DefaultRequestHeaders.Authorization =
                new System.Net.Http.Headers.AuthenticationHeaderValue("Basic", Convert.ToBase64String(byteArray));

            var response = await client.GetAsync($"instances/{instanceId}/preview");
            var imageStream = await response.Content.ReadAsStreamAsync();

            return File(imageStream, "image/png");
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }


    private async Task<UserDTO?> TryGetCurrentUser()
    {
        try
        {
            return await _authService.GetCurrentUserAsync(HttpContext);
        }
        catch
        {
            return null;
        }
    }
}