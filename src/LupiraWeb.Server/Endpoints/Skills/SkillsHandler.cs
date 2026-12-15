using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills.Dtos;
using LupiraWeb.Server.Integration.CareerApi;
using Microsoft.AspNetCore.Http.HttpResults;

namespace LupiraWeb.Server.Endpoints.Skills;

public class SkillsHandler(ICareerApiClient client)
{
    public async Task<Ok<IReadOnlyList<SkillItemDto>>> ListAsync(CancellationToken ct)
    {
        var skillsTask = client.GetSkillsAsync(ct);
        var projectsTask = client.GetProjectsAsync(null, ct);
        await Task.WhenAll(skillsTask, projectsTask);

        var live = skillsTask.Result.Where(s => !s.Retired && !SpokenLanguages.Is(s)).ToList();
        var names = live.ToDictionary(s => s.Id, s => s.Name);
        var listedProjects = projectsTask.Result.Where(p => p.Prominence != Prominence.Unlisted).ToList();
        return TypedResults.Ok<IReadOnlyList<SkillItemDto>>(live
            .Where(s => s.Prominence != Prominence.Unlisted)
            .OrderBy(s => s.Name)
            .Select(s => new SkillItemDto
            {
                Name = s.Name,
                Slug = SkillSlug.From(s.Name),
                ParentSlug = s.ParentSkillId is Guid parentId && names.TryGetValue(parentId, out var parent) ? SkillSlug.From(parent) : null,
                Category = s.Category,
                Maturity = s.CurrentMaturity,
                Aliases = s.Aliases,
                Since = s.FirstLearnedOn,
                ProjectCount = listedProjects.Count(p => p.SkillIds.Contains(s.Id)),
                Prominence = s.Prominence,
            })
            .ToList());
    }

    public async Task<Results<Ok<SkillDetailDto>, NotFound>> GetAsync(string slug, CancellationToken ct)
    {
        var skills = await client.GetSkillsAsync(ct);
        var skill = skills.FirstOrDefault(s => SkillSlug.From(s.Name) == slug);
        if (skill is null || SpokenLanguages.Is(skill))
            return TypedResults.NotFound();

        var maturityTask = client.GetSkillMaturityAsync(skill.Id, ct);
        var projectsTask = client.GetProjectsAsync(null, ct);
        var engagementsTask = client.GetEngagementsAsync(ct);
        await Task.WhenAll(maturityTask, projectsTask, engagementsTask);

        var parent = skills.FirstOrDefault(s => s.Id == skill.ParentSkillId);
        var listedProjects = projectsTask.Result.Where(p => p.Prominence != Prominence.Unlisted).ToList();
        return TypedResults.Ok(new SkillDetailDto
        {
            Name = skill.Name,
            Slug = slug,
            Category = skill.Category,
            Maturity = skill.CurrentMaturity,
            Parent = parent is null ? null : Ref(parent.Name),
            Children = skills.Where(s => s.ParentSkillId == skill.Id).OrderBy(s => s.Name).Select(s => Ref(s.Name)).ToList(),
            Trajectory = (maturityTask.Result?.Trajectory ?? [])
                .OrderBy(p => p.OccurredOn)
                .Select(p => new MaturityPointDto { OccurredOn = p.OccurredOn, Maturity = p.Maturity, Reason = p.Reason })
                .ToList(),
            Projects = listedProjects
                .Where(p => p.SkillIds.Contains(skill.Id))
                .OrderByDescending(p => p.Start)
                .Select(p => new SkillProjectDto { Title = p.Title, Slug = p.Slug })
                .ToList(),
            Engagements = engagementsTask.Result
                .Where(e => e.Prominence != Prominence.Unlisted)
                .Where(e => e.SkillIds.Contains(skill.Id)
                    || listedProjects.Any(p => p.EngagementId == e.Id && p.SkillIds.Contains(skill.Id)))
                .OrderByDescending(e => e.Start)
                .Select(e => new SkillEngagementDto { Institution = e.OrganizationName ?? "", Title = e.CurrentTitle, Kind = e.Kind })
                .ToList(),
            UsedWith = SkillCooccurrence.UsedWith(skill, skills, listedProjects),
        });
    }

    private static SkillRefDto Ref(string name) => new() { Name = name, Slug = SkillSlug.From(name) };
}
