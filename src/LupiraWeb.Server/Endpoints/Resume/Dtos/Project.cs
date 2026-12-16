using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Endpoints.Resume.Dtos;

public sealed class Project
{
    public required Guid Id { get; set; }
    public required ProjectKind Kind { get; set; }
    public required string Title { get; set; }
    public required string Slug { get; set; }
    public required string? Description { get; set; }
    public required string? Narrative { get; set; }
    public required string? Url { get; set; }
    public required DateOnly? Start { get; set; }
    public required DateOnly? End { get; set; }
    public required ProjectStatus Status { get; set; }
    public required Guid? EngagementId { get; set; }
    public required string? EngagementInstitution { get; set; }
    public required IReadOnlyList<Skill> Skills { get; set; }

    public static Project From(
        CareerProjectDto p,
        IEnumerable<Skill>? skills = null,
        string? engagementInstitution = null) => new()
        {
            Id = p.Id,
            Kind = p.Kind,
            Title = p.Title,
            Slug = p.Slug,
            Description = p.Description,
            Narrative = p.Narrative,
            Url = p.Url,
            Start = p.Start,
            End = p.End,
            Status = p.Status,
            EngagementId = p.EngagementId,
            EngagementInstitution = engagementInstitution,
            Skills = (skills ?? Array.Empty<Skill>()).ToList(),
        };
}
