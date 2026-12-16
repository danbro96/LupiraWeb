using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Work.Dtos;

public sealed class WorkSkillDto
{
    public required string Name { get; set; }
    public required string Slug { get; set; }
    public required Intensity Intensity { get; set; }
}
