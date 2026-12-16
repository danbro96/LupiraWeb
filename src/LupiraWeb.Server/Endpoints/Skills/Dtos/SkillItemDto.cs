using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Skills.Dtos;

public sealed class SkillItemDto
{
    public required string Name { get; set; }
    public required string Slug { get; set; }
    public required string? ParentSlug { get; set; }
    public required SkillCategory Category { get; set; }
    public required Maturity Maturity { get; set; }
    public required IReadOnlyList<string> Aliases { get; set; }
    public required DateOnly? Since { get; set; }
    public required int ProjectCount { get; set; }
    public required Prominence Prominence { get; set; }
    public required SkillUsageDto Usage { get; set; }
}
