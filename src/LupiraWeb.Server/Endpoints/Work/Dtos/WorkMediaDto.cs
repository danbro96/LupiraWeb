using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Work.Dtos;

public sealed class WorkMediaDto
{
    public required string Url { get; set; }
    public required string MimeType { get; set; }
    public required string AltText { get; set; }
    public required string? Caption { get; set; }
    public required int? Width { get; set; }
    public required int? Height { get; set; }
    public required MediaRole Role { get; set; }
}
