namespace Entities.Models;

public class ContributionBinding
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string SOPInstanceUID { get; set; } = null!;
    public string InstanceId { get; set; } = null!;
    public string SeriesId { get; set; } = null!;
    public bool IsPrivate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
