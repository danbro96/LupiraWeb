using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Work.Dtos;

public sealed class WorkDetailDto
{
    public required string Slug { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }

    /// <summary>Markdown.</summary>
    public string? Narrative { get; set; }
    public string? Outcome { get; set; }
    public string? Url { get; set; }
    public required ProjectKind Kind { get; set; }
    public required ProjectStatus Status { get; set; }
    public DateOnly? Start { get; set; }
    public DateOnly? End { get; set; }
    public string? OrganizationName { get; set; }
    public required IReadOnlyList<string> Skills { get; set; }
    public required IReadOnlyList<WorkMediaDto> Media { get; set; }
    public required IReadOnlyList<WorkLinkDto> Links { get; set; }
}
