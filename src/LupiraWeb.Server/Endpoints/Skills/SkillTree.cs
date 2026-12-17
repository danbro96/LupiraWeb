using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Endpoints.Skills;

/// <summary>Adds a skill's children into its use: links name the most specific skill, so a parent has no link of its own.</summary>
internal sealed class SkillTree(IEnumerable<CareerSkillDto> skills)
{
    private readonly ILookup<Guid, Guid> _children = skills
        .Where(s => s.ParentSkillId is not null && s.Prominence != Prominence.Unlisted)
        .ToLookup(s => s.ParentSkillId!.Value, s => s.Id);

    public SkillUse? UseOn(Guid skillId, CareerProjectDto project) => Use(skillId, project.Skills, project.Hours, []);

    public SkillUse? UseOn(Guid skillId, CareerEngagementDto engagement) => Use(skillId, engagement.Skills, null, []);

    private SkillUse? Use(Guid skillId, IReadOnlyList<CareerSkillLinkDto> links, int? cap, HashSet<Guid> path)
    {
        if (!path.Add(skillId)) return null;
        var own = links.FirstOrDefault(l => l.SkillId == skillId);
        var children = _children[skillId]
            .Select(id => (Id: id, Use: Use(id, links, cap, path)))
            .Where(x => x.Use is not null)
            .Select(x => (x.Id, Use: x.Use!))
            .ToList();
        path.Remove(skillId);
        if (own is null && children.Count == 0) return null;

        int? childHours = children.Any(x => x.Use.Hours is not null) ? children.Sum(x => x.Use.Hours ?? 0) : null;
        int? hours = own?.Hours is int h ? Math.Max(h, childHours ?? 0) : childHours;
        return new SkillUse(
            children.Select(x => x.Use.Intensity).Append(own?.Intensity ?? Intensity.Touched).Max(),
            hours is int total && cap is int limit ? Math.Min(total, limit) : hours,
            (own is null || own.Intensity == Intensity.Touched || own.Hours is not null) && children.All(x => x.Use.HoursComplete),
            [.. children.SelectMany(x => links.Any(l => l.SkillId == x.Id) ? x.Use.Via.Prepend(x.Id) : x.Use.Via)]);
    }
}
