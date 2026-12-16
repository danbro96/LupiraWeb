using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills.Dtos;

namespace LupiraWeb.Server.Endpoints.Work.Dtos;

public sealed class WorkItemDto
{
    public required string Slug { get; set; }
    public required string Title { get; set; }
    public required string? Description { get; set; }
    public required ProjectKind Kind { get; set; }
    public required ProjectStatus Status { get; set; }
    public required DateOnly? Start { get; set; }
    public required DateOnly? End { get; set; }
    public required string? OrganizationName { get; set; }
    public required Prominence Prominence { get; set; }
    public required IReadOnlyList<SkillRefDto> Skills { get; set; }
    public required WorkMediaDto? Thumbnail { get; set; }

    /// <summary>Short looping video for previews; a video linked with the Thumbnail role.</summary>
    public required WorkMediaDto? Clip { get; set; }
}
