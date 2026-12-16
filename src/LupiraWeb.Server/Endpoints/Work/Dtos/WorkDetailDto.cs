using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Work.Dtos;

public sealed class WorkDetailDto
{
    public required string Slug { get; set; }
    public required string Title { get; set; }
    public required string? Description { get; set; }

    /// <summary>Markdown.</summary>
    public required string? Narrative { get; set; }
    public required string? Outcome { get; set; }
    public required string? Url { get; set; }
    public required ProjectKind Kind { get; set; }
    public required ProjectStatus Status { get; set; }
    public required DateOnly? Start { get; set; }
    public required DateOnly? End { get; set; }
    public required string? OrganizationName { get; set; }
    /// <summary>Estimated hours spent on the project.</summary>
    public required int? Hours { get; set; }
    public required ProjectRole? Role { get; set; }

    /// <summary>People who worked on it, the owner included.</summary>
    public required int? TeamSize { get; set; }
    public required ProjectAudience? Audience { get; set; }

    /// <summary>Measured results as label and value pairs.</summary>
    public required IReadOnlyList<WorkImpactDto> Impact { get; set; }

    /// <summary>Most central first.</summary>
    public required IReadOnlyList<WorkSkillDto> Skills { get; set; }
    public required IReadOnlyList<WorkMediaDto> Media { get; set; }

    /// <summary>Oldest first.</summary>
    public required IReadOnlyList<WorkMilestoneDto> Milestones { get; set; }
    public required IReadOnlyList<WorkLinkDto> Links { get; set; }
}
