using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Endpoints.Resume.Dtos;

public sealed class Skill
{
    public required Guid Id { get; set; }
    public required string Name { get; set; }
    public required string Slug { get; set; }
    public required SkillCategory Category { get; set; }
    public required Guid? ParentSkillId { get; set; }
    public required Maturity Maturity { get; set; }
    public required Prominence Prominence { get; set; }

    public static Skill From(CareerSkillDto s) => new()
    {
        Id = s.Id,
        Name = s.Name,
        Slug = SkillSlug.From(s.Name),
        Category = s.Category,
        ParentSkillId = s.ParentSkillId,
        Maturity = s.CurrentMaturity,
        Prominence = s.Prominence,
    };
}
