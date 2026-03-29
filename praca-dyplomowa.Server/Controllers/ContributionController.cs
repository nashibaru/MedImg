using Entities.DTOs;
using Entities.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using praca_dyplomowa.Server.Data;
using praca_dyplomowa.Server.Services.Abstractions;
using System.Text.Json;

namespace praca_dyplomowa.Server.Controllers;

[ApiController]
[Route("api/contributions")]
public class ContributionController(ApplicationDbContext dbContext, IOrthancService orthancService, IAuthService authService) : ControllerBase
{
    private readonly ApplicationDbContext _dbContext = dbContext;
    private readonly IOrthancService _orthancService = orthancService;
    private readonly IAuthService _authService = authService;

    [HttpPost("bindings")]
    public async Task<IActionResult> CreateBinding([FromBody] CreateBindingRequest request)
    {
        var user = await TryGetCurrentUser();
        if (user?.Id == null) return Unauthorized();
        if (!Guid.TryParse(user.Id, out var userId)) return Unauthorized();

        var instanceDetails = await _orthancService.GetInstanceDetailsAsync(request.InstanceId);
        if (instanceDetails == null) return NotFound("Instance not found in Orthanc.");

        var existingBinding = await _dbContext.Bindings
        .FirstOrDefaultAsync(b => b.InstanceId == request.InstanceId && b.UserId == userId);
        if (existingBinding != null) return Conflict("You already have this instance");

        var publicElsewhere = await _dbContext.Bindings.AnyAsync(b => b.InstanceId == request.InstanceId && b.UserId != userId && !b.IsPrivate);

        bool finalIsPrivate = request.IsPrivate;
        if (publicElsewhere)
        {
            finalIsPrivate = true;
        }

        var binding = new ContributionBinding
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            InstanceId = request.InstanceId,
            SeriesId = request.SeriesId,
            IsPrivate = finalIsPrivate,
            SOPInstanceUID = request.SOPInstanceUID
        };
        await _dbContext.Bindings.AddAsync(binding);
        await _dbContext.SaveChangesAsync();
        return Ok(new { binding.Id });
    }

    [HttpGet("series/public")]
    public async Task<IActionResult> GetPublicSeries()
    {
        var publicBindings = await _dbContext.Bindings.Where(b => !b.IsPrivate).ToListAsync();
        var seriesGroups = publicBindings.GroupBy(b => b.SeriesId);
        var seriesList = new List<object>();

        foreach (var group in seriesGroups)
        {
            try
            {
                var seriesId = group.Key;
                var seriesDetails = await _orthancService.GetSeriesDetailsAsync(seriesId);
                var studyDetails = await _orthancService.GetStudyDetailsAsync(seriesDetails.ParentStudy);
                var instances = group.Select(b => new
                {
                    b.InstanceId,
                    b.SOPInstanceUID
                }).ToList();
                var firstInstance = instances.FirstOrDefault();
                if (firstInstance == null) continue;
                
                var instanceDetails = await _orthancService.GetInstanceDetailsAsync(firstInstance.InstanceId);
                var tags = await _orthancService.GetInstanceTagsAsync(firstInstance.InstanceId);
                seriesList.Add(new
                {
                    SeriesId = seriesId,
                    StudyDescription = studyDetails.MainDicomTags?.GetValueOrDefault("StudyDescription") ?? "",
                    seriesDetails.SeriesDescription,
                    seriesDetails.Modality,
                    BodyPart = GetDataElement(tags, "BodyPartExamined"),
                    PatientSex = GetDataElement(tags, "PatientSex"),
                    PatientAge = GetDataElement(tags, "PatientAge"),
                    ThumbnailUrl = $"/api/dicom/instances/{firstInstance.InstanceId}/preview",
                    Instances = instances,
                    Rows = GetDataElement(tags, "Rows"),
                    Columns = GetDataElement(tags, "Columns"),
                    BitsAllocated = GetDataElement(tags, "BitsAllocated"),
                    NumberOfFrames = GetDataElement(tags, "NumberOfFrames"),
                    PhotometricInterpretation = GetDataElement(tags, "PhotometricInterpretation"),
                    ImageOrientation = GetDataElement(tags, "ImageOrientationPatient")
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error for series {group.Key}: {ex}");
                continue;
            }
        }

        return Ok(seriesList);
    }

    [HttpGet("instances/check")]
    public async Task<IActionResult> CheckInstance([FromQuery] string sopInstanceId)
    {
        var user = await TryGetCurrentUser();
        if (user?.Id == null) return Unauthorized();
        if (!Guid.TryParse(user.Id, out var userId)) return Unauthorized();

        var binding = await _dbContext.Bindings.FirstOrDefaultAsync(b => b.SOPInstanceUID == sopInstanceId);

        if (binding == null)
        {
            return Ok(new { exists = false });
        }

        bool isOwnedByCurrentUser = binding.UserId == userId;
        bool isPublicElsewhere = !isOwnedByCurrentUser && !binding.IsPrivate;

        return Ok(new
        {
            exists = true,
            isOwnedByCurrentUser,
            isPublicElsewhere,
            isPrivate = binding.IsPrivate
        });
    }

    [HttpGet("instances")]
    public async Task<IActionResult> GetInstances()
    {
        var user = await TryGetCurrentUser();
        if (user?.Id == null) return Unauthorized();
        if (!Guid.TryParse(user.Id, out var userId)) return Unauthorized();

        var bindings = await _dbContext.Bindings.Where(b => b.UserId == userId).ToListAsync();

        var result = new List<object>();
        foreach (var b in bindings)
        {
            try
            {
                var instanceDetails = await _orthancService.GetInstanceDetailsAsync(b.InstanceId);
                var seriesDetails = await _orthancService.GetSeriesDetailsAsync(instanceDetails.ParentSeries);
                var studyDetails = await _orthancService.GetStudyDetailsAsync(seriesDetails.ParentStudy);
                var tags = await _orthancService.GetInstanceTagsAsync(b.InstanceId);

                bool isPublicElsewhere = await _dbContext.Bindings
                    .AnyAsync(b2 => b2.InstanceId == b.InstanceId && b2.UserId != userId && !b2.IsPrivate);

                result.Add(new
                {
                    b.InstanceId,
                    b.SeriesId,
                    StudyDescription = studyDetails.MainDicomTags?.GetValueOrDefault("StudyDescription") ?? "",
                    seriesDetails.SeriesDescription,
                    seriesDetails.Modality,
                    BodyPart = GetDataElement(tags, "BodyPartExamined"),
                    PatientSex = GetDataElement(tags, "PatientSex"),
                    PatientAge = GetDataElement(tags, "PatientAge"),
                    ThumbnailUrl = $"/api/dicom/instances/{b.InstanceId}/preview",
                    b.IsPrivate,
                    CanBePublic = !isPublicElsewhere
                });
            }
            catch (Exception)
            {
                continue;
            }
        }

        return Ok(result);
    }

    [HttpPatch("instances/{instanceId}")]
    public async Task<IActionResult> UpdatePrivacy(string instanceId, [FromBody] UpdatePrivacyRequest request)
    {
        var user = await TryGetCurrentUser();
        if (user?.Id == null) return Unauthorized();
        if (!Guid.TryParse(user.Id, out var userId)) return Unauthorized();

        var binding = await _dbContext.Bindings.FirstOrDefaultAsync(b => b.InstanceId == instanceId && b.UserId == userId);
        if (binding == null) return NotFound();

        binding.IsPrivate = request.IsPrivate;
        await _dbContext.SaveChangesAsync();

        return Ok();
    }

    [HttpDelete("instances/{instanceId}")]
    public async Task<IActionResult> DeleteInstance(string instanceId)
    {
        var user = await TryGetCurrentUser();
        if (user?.Id == null) return Unauthorized();
        if (!Guid.TryParse(user.Id, out var userId)) return Unauthorized();

        var binding = await _dbContext.Bindings.FirstOrDefaultAsync(b => b.InstanceId == instanceId && b.UserId == userId);
        if (binding == null) return NotFound();

        _dbContext.Bindings.Remove(binding);
        await _dbContext.SaveChangesAsync();

        var otherBindingsExist = await _dbContext.Bindings.AnyAsync(b => b.InstanceId == instanceId);
        if (!otherBindingsExist)
        {
            await _orthancService.DeleteInstanceAsync(instanceId);
        }

        return Ok();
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

    private static string GetDataElement(Dictionary<string, JsonElement> tags, string tagName)
    {
        if (!tags.TryGetValue(tagName, out var element))
            return "";

        return element.ValueKind switch
        {
            JsonValueKind.String => element.GetString() ?? "",
            JsonValueKind.Number => element.ToString(),
            JsonValueKind.True => "true",
            JsonValueKind.False => "false",
            _ => ""
        };
    }
}

public class CreateBindingRequest
{
    public string InstanceId { get; set; } = null!;
    public string SeriesId { get; set; } = null!;
    public bool IsPrivate { get; set; }
    public string SOPInstanceUID { get; set; } = null!;
}

public class UpdatePrivacyRequest
{
    public bool IsPrivate { get; set; }
}