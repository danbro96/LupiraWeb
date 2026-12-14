using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills.Dtos;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Endpoints.Skills;

internal static class SkillCooccurrence
{
    private const int MinSharedProjects = 2;
    private const int MaxSkills = 6;

    public static IReadOnlyList<SkillRefDto> UsedWith(
        CareerSkillDto skill, IEnumerable<CareerSkillDto> skills, IEnumerable<CareerProjectDto> projects)
    {
        var shared = projects
            .Where(p => p.Prominence != Prominence.Unlisted && p.SkillIds.Contains(skill.Id))
            .SelectMany(p => p.SkillIds.Distinct())
            .CountBy(id => id)
            .ToDictionary();

        return skills
            .Where(s => s.Id != skill.Id && s.Id != skill.ParentSkillId && s.ParentSkillId != skill.Id)
            .Where(s => !s.Retired && s.Prominence != Prominence.Unlisted)
            .Where(s => shared.GetValueOrDefault(s.Id) >= MinSharedProjects)
            .OrderByDescending(s => shared[s.Id])
            .ThenBy(s => s.Name)
            .Take(MaxSkills)
            .Select(s => new SkillRefDto { Name = s.Name, Slug = SkillSlug.From(s.Name) })
            .ToList();
    }
}
