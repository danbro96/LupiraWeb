using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Experiences.Dtos;

public sealed class ExperienceDto
{
    public required Guid Id { get; set; }
    public required ExperienceKind Kind { get; set; }
    public required string Title { get; set; }
    public required DateOnly OccurredOn { get; set; }
    public required DateOnly? EndDate { get; set; }
    public required Guid? EngagementId { get; set; }
    public required Guid? ProjectId { get; set; }
    public required IReadOnlyList<Guid> SkillIds { get; set; }
    public required Location? Location { get; set; }
}
