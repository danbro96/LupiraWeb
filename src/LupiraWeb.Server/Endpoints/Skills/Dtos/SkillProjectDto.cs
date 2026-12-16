using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Skills.Dtos;

public sealed class SkillProjectDto
{
    public required string Title { get; set; }
    public required string Slug { get; set; }
    public required Intensity Intensity { get; set; }
    public required int? Hours { get; set; }
}
