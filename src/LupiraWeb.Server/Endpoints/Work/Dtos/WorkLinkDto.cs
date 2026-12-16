using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Work.Dtos;

public sealed class WorkLinkDto
{
    public required ArtifactKind Kind { get; set; }
    public required string Title { get; set; }
    public required string Url { get; set; }
    public required string? Description { get; set; }
}
