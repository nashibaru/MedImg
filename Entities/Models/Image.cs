namespace Entities.Models;

public class Image
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string FileName { get; set; } = null!;
    public string ExamType { get; set; } = null!;
    public string ViewPosition { get; set; } = null!;
    public string BodyPart { get; set; } = null!;
    public int PatientAge { get; set; }
    public string PatientGender { get; set; } = null!;
    public string BodySide { get; set; } = null!;

    public string ContentType { get; set; } = null!;
    public byte[] Data { get; set; } = null!;
}
