using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Skills.Dtos;

public sealed class SkillDetailDto
{
    public required string Name { get; set; }
    public required string Slug { get; set; }
    public required SkillCategory Category { get; set; }
    public required Maturity Maturity { get; set; }
    public required SkillRefDto? Parent { get; set; }
    /// <summary>Most hours first.</summary>
    public required IReadOnlyList<SkillChildDto> Children { get; set; }
    public required IReadOnlyList<MaturityPointDto> Trajectory { get; set; }
    public required IReadOnlyList<SkillProjectDto> Projects { get; set; }
    public required IReadOnlyList<SkillEngagementDto> Engagements { get; set; }
    public required IReadOnlyList<SkillRefDto> UsedWith { get; set; }
    public required SkillUsageDto Usage { get; set; }
}
