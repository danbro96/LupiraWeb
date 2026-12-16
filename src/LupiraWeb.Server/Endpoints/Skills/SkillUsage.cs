using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills.Dtos;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Endpoints.Skills;

internal static class SkillUsage
{
    public static SkillUsageDto Of(
        Guid skillId, IEnumerable<CareerProjectDto> projects, IEnumerable<CareerEngagementDto> engagements, DateOnly today)
    {
        var projectLinks = projects
            .SelectMany(p => p.Skills.Where(l => l.SkillId == skillId).Select(l => (Link: l, p.Start, p.End)))
            .ToList();
        var periods = projectLinks.Select(x => (Start: x.Start, End: x.End))
            .Concat(engagements.Where(e => e.Skills.Any(l => l.SkillId == skillId)).Select(e => (Start: (DateOnly?)e.Start, End: e.End)))
            .ToList();
        var hours = projectLinks.Where(x => x.Link.Hours is not null).ToList();

        return new SkillUsageDto
        {
            Hours = hours.Count == 0 ? null : hours.Sum(x => x.Link.Hours!.Value),
            HoursComplete = hours.Count > 0
                && projectLinks.Where(x => x.Link.Intensity != Intensity.Touched).All(x => x.Link.Hours is not null),
            CoreProjects = projectLinks.Count(x => x.Link.Intensity == Intensity.Core),
            FirstUsed = periods.Min(x => x.Start),
            LastUsed = periods.Count == 0 ? null : periods.Max(x => x.End ?? today),
            Current = periods.Any(x => x.End is null),
        };
    }
}
