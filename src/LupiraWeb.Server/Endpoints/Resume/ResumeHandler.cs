using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Data.Repositories;
using LupiraWeb.Server.Endpoints.Resume.Dtos;
using LupiraWeb.Server.Integration.CareerApi;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using Microsoft.AspNetCore.Http.HttpResults;

namespace LupiraWeb.Server.Endpoints.Resume;

internal class ResumeHandler(
    IMyInfoRepository myInfoRepository,
    IEngagementRepository engagementRepository,
    IProjectRepository projectRepository,
    ISkillRepository skillRepository)
{
    public async Task<Results<Ok<MyInfo>, NotFound>> GetMeAsync(CancellationToken ct)
    {
        var owner = await myInfoRepository.GetAsync(ct);
        if (owner is null)
            return TypedResults.NotFound();

        var languages = SpokenLanguages.From(await skillRepository.ListAsync(ct))
            .Select(l => new SpokenLanguageDto { Name = l.Name, Level = SpokenLanguageLevel.Label(l.CurrentMaturity) })
            .ToList();
        return TypedResults.Ok(MyInfo.From(owner, languages));
    }

    public async Task<Ok<IReadOnlyList<Engagement>>> GetEngagementsAsync(CancellationToken ct)
    {
        var engagements = await engagementRepository.ListAsync(ct);
        var ctx = await BuildContextAsync(ct);
        return TypedResults.Ok<IReadOnlyList<Engagement>>(engagements
            .Where(e => e.Prominence != Prominence.Unlisted)
            .Select(e => ToEngagementDto(e, ctx))
            .ToList());
    }

    public async Task<Results<Ok<Engagement>, NotFound>> GetEngagementAsync(Guid id, CancellationToken ct)
    {
        var engagement = await engagementRepository.GetAsync(id, ct);
        if (engagement is null)
            return TypedResults.NotFound();

        var ctx = await BuildContextAsync(ct);
        return TypedResults.Ok(ToEngagementDto(engagement, ctx));
    }

    public async Task<Ok<IReadOnlyList<Project>>> GetProjectsAsync(CancellationToken ct)
    {
        var projects = await projectRepository.ListAsync(ct);
        var ctx = await BuildContextAsync(ct);
        return TypedResults.Ok<IReadOnlyList<Project>>(projects
            .Where(p => p.Prominence != Prominence.Unlisted)
            .Select(p => ToProjectDto(p, ctx))
            .ToList());
    }

    public async Task<Results<Ok<Project>, NotFound>> GetProjectAsync(Guid id, CancellationToken ct)
    {
        var project = await projectRepository.GetAsync(id, ct);
        if (project is null)
            return TypedResults.NotFound();

        var ctx = await BuildContextAsync(ct);
        return TypedResults.Ok(ToProjectDto(project, ctx));
    }

    public async Task<Ok<IReadOnlyList<Skill>>> GetSkillsAsync(CancellationToken ct)
    {
        var skills = await skillRepository.ListAsync(ct);
        return TypedResults.Ok<IReadOnlyList<Skill>>(skills
            .Where(s => s.Prominence != Prominence.Unlisted && !SpokenLanguages.Is(s))
            .Select(Skill.From)
            .ToList());
    }

    private async Task<ResumeContext> BuildContextAsync(CancellationToken ct)
    {
        var skills = (await skillRepository.ListAsync(ct)).ToDictionary(s => s.Id);
        var projects = (await projectRepository.ListAsync(ct)).ToList();
        var engagements = (await engagementRepository.ListAsync(ct)).ToDictionary(e => e.Id);
        return new ResumeContext(skills, projects, engagements);
    }

    private static Engagement ToEngagementDto(CareerEngagementDto e, ResumeContext ctx)
    {
        var skills = e.SkillIds
            .Where(ctx.SkillsById.ContainsKey)
            .Select(id => Skill.From(ctx.SkillsById[id]));
        var projects = ctx.Projects
            .Where(p => p.EngagementId == e.Id && p.Prominence != Prominence.Unlisted)
            .Select(p => ToProjectDto(p, ctx));
        return Engagement.From(e, skills, projects);
    }

    private static Project ToProjectDto(CareerProjectDto p, ResumeContext ctx)
    {
        var skills = p.SkillIds
            .Where(ctx.SkillsById.ContainsKey)
            .Select(id => Skill.From(ctx.SkillsById[id]));
        string? engagementInstitution = null;
        if (p.EngagementId is Guid eid
            && ctx.EngagementsById.TryGetValue(eid, out var eng))
        {
            engagementInstitution = eng.OrganizationName;
        }

        return Project.From(p, skills, engagementInstitution);
    }

    private sealed record ResumeContext(
        IReadOnlyDictionary<Guid, CareerSkillDto> SkillsById,
        IReadOnlyList<CareerProjectDto> Projects,
        IReadOnlyDictionary<Guid, CareerEngagementDto> EngagementsById);
}
