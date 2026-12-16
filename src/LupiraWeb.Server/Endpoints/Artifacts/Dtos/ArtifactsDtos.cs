using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Artifacts.Dtos;

public sealed class ArtifactDto
{
    public required Guid Id { get; set; }
    public required ArtifactKind Kind { get; set; }
    public required string Url { get; set; }
    public required string Title { get; set; }
    public required string? Description { get; set; }
    public required DateOnly? ProducedOn { get; set; }
    public required bool Archived { get; set; }
    public required IReadOnlyList<Guid> LinkedProjectIds { get; set; }
    public required IReadOnlyList<Guid> LinkedEngagementIds { get; set; }
    public required IReadOnlyList<ArtifactSkillLinkDto> LinkedSkills { get; set; }
}

public sealed class ArtifactSkillLinkDto
{
    public required Guid SkillId { get; set; }
    public required ArtifactRole Role { get; set; }
}
