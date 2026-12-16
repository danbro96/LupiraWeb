using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Media.Dtos;

public sealed class MediaAssetDto
{
    public required Guid Id { get; set; }
    public required string Url { get; set; }
    public required string MimeType { get; set; }
    public required int? Width { get; set; }
    public required int? Height { get; set; }
    public required string AltText { get; set; }
    public required string? Caption { get; set; }
    public required bool Archived { get; set; }
    public required IReadOnlyList<MediaProjectLinkDto> LinkedProjects { get; set; }
    public required IReadOnlyList<Guid> LinkedSkillIds { get; set; }
}

public sealed class MediaProjectLinkDto
{
    public required Guid ProjectId { get; set; }
    public required MediaRole Role { get; set; }
}
