using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Skills.Dtos;

public sealed class SkillEngagementDto
{
    public required string Institution { get; set; }
    public string? Title { get; set; }
    public required EngagementKind Kind { get; set; }
}
