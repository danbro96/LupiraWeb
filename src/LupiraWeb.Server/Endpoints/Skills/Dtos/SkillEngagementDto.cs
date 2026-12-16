using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Skills.Dtos;

public sealed class SkillEngagementDto
{
    public required string Institution { get; set; }
    public required string? Title { get; set; }
    public required EngagementKind Kind { get; set; }

    /// <summary>Set when the engagement links the skill itself; null when only its projects use it.</summary>
    public required Intensity? Intensity { get; set; }
}
