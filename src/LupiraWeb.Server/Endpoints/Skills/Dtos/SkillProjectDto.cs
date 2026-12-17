using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Skills.Dtos;

public sealed class SkillProjectDto
{
    public required string Title { get; set; }
    public required string Slug { get; set; }
    public required Intensity Intensity { get; set; }
    public required int? Hours { get; set; }

    /// <summary>The more specific skills the project used it through; empty when linked itself.</summary>
    public required IReadOnlyList<string> Via { get; set; }
}
