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
        var engagementsTask = client.GetEngagementsAsync(ct);
        await Task.WhenAll(skillsTask, projectsTask, engagementsTask);

        var live = skillsTask.Result.Where(s => !s.Retired && !SpokenLanguages.Is(s)).ToList();
        var names = live.ToDictionary(s => s.Id, s => s.Name);
        var listedProjects = projectsTask.Result.Where(p => p.Prominence != Prominence.Unlisted).ToList();
        var listedEngagements = engagementsTask.Result.Where(e => e.Prominence != Prominence.Unlisted).ToList();
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var tree = new SkillTree(live);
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
                ProjectCount = listedProjects.Count(p => tree.UseOn(s.Id, p) is not null),
                Prominence = s.Prominence,
                Usage = SkillUsage.Of(s.Id, tree, listedProjects, listedEngagements, today),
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
        var listedEngagements = engagementsTask.Result.Where(e => e.Prominence != Prominence.Unlisted).ToList();
        var tree = new SkillTree(skills);
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var names = skills.ToDictionary(s => s.Id, s => s.Name);
        var uses = listedProjects
            .Select(p => (Project: p, Use: tree.UseOn(skill.Id, p)))
            .Where(x => x.Use is not null)
            .Select(x => (x.Project, Use: x.Use!))
            .ToList();
        return TypedResults.Ok(new SkillDetailDto
        {
            Name = skill.Name,
            Slug = slug,
            Category = skill.Category,
            Maturity = skill.CurrentMaturity,
            Parent = parent is null ? null : Ref(parent.Name),
            Children = skills
                .Where(s => s.ParentSkillId == skill.Id && s.Prominence != Prominence.Unlisted)
                .Select(s => new SkillChildDto { Name = s.Name, Slug = SkillSlug.From(s.Name), Hours = SkillUsage.Of(s.Id, tree, listedProjects, [], today).Hours })
                .OrderByDescending(c => c.Hours ?? -1)
                .ThenBy(c => c.Name)
                .ToList(),
            Trajectory = (maturityTask.Result?.Trajectory ?? [])
                .OrderBy(p => p.OccurredOn)
                .Select(p => new MaturityPointDto { OccurredOn = p.OccurredOn, Maturity = p.Maturity, Reason = p.Reason })
                .ToList(),
            Projects = uses
                .OrderByDescending(x => x.Use.Intensity)
                .ThenByDescending(x => x.Project.Start)
                .Select(x => new SkillProjectDto
                {
                    Title = x.Project.Title,
                    Slug = x.Project.Slug,
                    Intensity = x.Use.Intensity,
                    Hours = x.Use.Hours,
                    Via = [.. x.Use.Via.Select(id => names[id])],
                })
                .ToList(),
            Engagements = listedEngagements
                .Where(e => tree.UseOn(skill.Id, e) is not null || uses.Any(x => x.Project.EngagementId == e.Id))
                .OrderByDescending(e => e.Start)
                .Select(e => new SkillEngagementDto
                {
                    Institution = e.OrganizationName ?? "",
                    Title = e.CurrentTitle,
                    Kind = e.Kind,
                    Intensity = tree.UseOn(skill.Id, e)?.Intensity,
                })
                .ToList(),
            UsedWith = SkillCooccurrence.UsedWith(skill, skills, listedProjects),
            Usage = SkillUsage.Of(skill.Id, tree, listedProjects, listedEngagements, today),
        });
    }

    private static SkillRefDto Ref(string name) => new() { Name = name, Slug = SkillSlug.From(name) };
}
