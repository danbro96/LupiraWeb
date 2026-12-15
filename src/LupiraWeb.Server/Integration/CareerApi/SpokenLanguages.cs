using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Integration.CareerApi;

internal static class SpokenLanguages
{
    public static bool Is(CareerSkillDto skill) => skill.Category == SkillCategory.SpokenLanguage;

    // A spoken-language skill with children is the group they sit under, not a language.
    public static IReadOnlyList<CareerSkillDto> From(IReadOnlyList<CareerSkillDto> skills)
    {
        var groups = skills.Where(s => s.ParentSkillId is not null).Select(s => s.ParentSkillId!.Value).ToHashSet();
        return skills
            .Where(s => Is(s) && !s.Retired && s.Prominence != Prominence.Unlisted && !groups.Contains(s.Id))
            .OrderBy(s => s.FirstLearnedOn ?? DateOnly.MaxValue)
            .ThenBy(s => s.Name, StringComparer.CurrentCultureIgnoreCase)
            .ToList();
    }
}
