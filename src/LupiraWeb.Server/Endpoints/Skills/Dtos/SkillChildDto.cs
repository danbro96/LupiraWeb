namespace LupiraWeb.Server.Endpoints.Skills.Dtos;

public sealed class SkillChildDto
{
    public required string Name { get; set; }
    public required string Slug { get; set; }

    /// <summary>Estimated hours on listed projects, its own children included.</summary>
    public required int? Hours { get; set; }
}
