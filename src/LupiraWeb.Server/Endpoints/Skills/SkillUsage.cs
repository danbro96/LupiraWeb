using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills.Dtos;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Endpoints.Skills;

internal static class SkillUsage
{
    public static SkillUsageDto Of(
        Guid skillId, SkillTree tree, IEnumerable<CareerProjectDto> projects, IEnumerable<CareerEngagementDto> engagements, DateOnly today)
    {
        var uses = projects
            .Select(p => (Use: tree.UseOn(skillId, p), p.Start, p.End))
            .Where(x => x.Use is not null)
            .Select(x => (Use: x.Use!, x.Start, x.End))
            .ToList();
        var periods = uses.Select(x => (Start: x.Start, End: x.End))
            .Concat(engagements.Where(e => tree.UseOn(skillId, e) is not null).Select(e => (Start: (DateOnly?)e.Start, End: e.End)))
            .ToList();
        var hours = uses.Where(x => x.Use.Hours is not null).ToList();

        return new SkillUsageDto
        {
            Hours = hours.Count == 0 ? null : hours.Sum(x => x.Use.Hours!.Value),
            HoursComplete = hours.Count > 0 && uses.All(x => x.Use.HoursComplete),
            CoreProjects = uses.Count(x => x.Use.Intensity == Intensity.Core),
            FirstUsed = periods.Min(x => x.Start),
            LastUsed = periods.Count == 0 ? null : periods.Max(x => x.End ?? today),
            Current = periods.Any(x => x.End is null),
        };
    }
}
