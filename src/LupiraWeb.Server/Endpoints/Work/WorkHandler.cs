using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Data.Repositories;
using LupiraWeb.Server.Endpoints.Skills;
using LupiraWeb.Server.Endpoints.Skills.Dtos;
using LupiraWeb.Server.Endpoints.Work.Dtos;
using LupiraWeb.Server.Integration.CareerApi;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using Microsoft.AspNetCore.Http.HttpResults;

namespace LupiraWeb.Server.Endpoints.Work;

public class WorkHandler(
    IProjectRepository projects,
    IEngagementRepository engagements,
    ISkillRepository skills,
    ICareerApiClient client)
{
    public async Task<Ok<IReadOnlyList<WorkItemDto>>> ListAsync(CancellationToken ct)
    {
        var projectList = await projects.ListAsync(ct);
        var organizations = await OrganizationNamesAsync(ct);
        var media = await client.GetMediaAsync(ct);
        var skillRefs = (await skills.ListAsync(ct))
            .ToDictionary(s => s.Id, s => new SkillRefDto { Name = s.Name, Slug = SkillSlug.From(s.Name) });

        return TypedResults.Ok<IReadOnlyList<WorkItemDto>>(projectList.Where(p => p.Prominence != Prominence.Unlisted).Select(p =>
        {
            var projectMedia = MediaOf(p, media).ToList();
            return new WorkItemDto
            {
                Slug = p.Slug,
                Title = p.Title,
                Description = p.Description,
                Kind = p.Kind,
                Status = p.Status,
                Start = p.Start,
                End = p.End,
                OrganizationName = OrganizationOf(p, organizations),
                Prominence = p.Prominence,
                Skills = MostCentralFirst(p).Where(l => skillRefs.ContainsKey(l.SkillId)).Select(l => skillRefs[l.SkillId]).ToList(),
                Thumbnail = projectMedia
                    .Where(m => m.MimeType.StartsWith("image/", StringComparison.Ordinal))
                    .OrderBy(m => m.Role switch { MediaRole.Thumbnail => 0, MediaRole.Hero => 1, _ => 2 })
                    .FirstOrDefault(),
                Clip = projectMedia
                    .FirstOrDefault(m => m.Role == MediaRole.Thumbnail && m.MimeType.StartsWith("video/", StringComparison.Ordinal)),
            };
        }).ToList());
    }

    public async Task<Results<Ok<WorkDetailDto>, NotFound>> GetAsync(string slug, CancellationToken ct)
    {
        var p = await projects.GetBySlugAsync(slug, ct);
        if (p is null)
            return TypedResults.NotFound();

        var organizations = await OrganizationNamesAsync(ct);
        var skillNames = (await skills.ListAsync(ct)).ToDictionary(s => s.Id, s => s.Name);
        var media = await client.GetMediaAsync(ct);
        var artifacts = await client.GetArtifactsAsync(ct);

        return TypedResults.Ok(new WorkDetailDto
        {
            Slug = p.Slug,
            Title = p.Title,
            Description = p.Description,
            Narrative = p.Narrative,
            Outcome = p.Outcome,
            Url = p.Url,
            Kind = p.Kind,
            Status = p.Status,
            Start = p.Start,
            End = p.End,
            OrganizationName = OrganizationOf(p, organizations),
            Hours = p.Hours,
            Role = p.Role,
            TeamSize = p.TeamSize,
            Audience = p.Audience,
            Impact = [.. p.Impact.Select(i => new WorkImpactDto { Label = i.Label, Value = i.Value })],
            Skills = MostCentralFirst(p)
                .Where(l => skillNames.ContainsKey(l.SkillId))
                .Select(l => new WorkSkillDto { Name = skillNames[l.SkillId], Slug = SkillSlug.From(skillNames[l.SkillId]), Intensity = l.Intensity })
                .ToList(),
            Media = MediaOf(p, media)
                .Where(m => m.Role != MediaRole.Thumbnail)
                .OrderBy(m => m.Role == MediaRole.Hero ? 0 : 1)
                .ToList(),
            Milestones = p.Milestones
                .OrderBy(m => m.On)
                .Select(m => new WorkMilestoneDto { On = m.On, Title = m.Title, Note = m.Note, Media = MilestoneMediaOf(p, m, media) })
                .ToList(),
            Links = artifacts
                .Where(a => a.LinkedProjectIds.Contains(p.Id))
                .Select(a => new WorkLinkDto { Kind = a.Kind, Title = a.Title, Url = a.Url, Description = a.Description })
                .ToList(),
        });
    }

    private static IEnumerable<CareerSkillLinkDto> MostCentralFirst(CareerProjectDto p) =>
        p.Skills.OrderByDescending(l => l.Intensity);

    private async Task<Dictionary<Guid, string?>> OrganizationNamesAsync(CancellationToken ct) =>
        (await engagements.ListAsync(ct)).ToDictionary(e => e.Id, e => e.OrganizationName);

    private static string? OrganizationOf(CareerProjectDto p, Dictionary<Guid, string?> organizations) =>
        p.EngagementId is Guid id ? organizations.GetValueOrDefault(id) : null;

    private static IEnumerable<WorkMediaDto> MediaOf(CareerProjectDto p, IEnumerable<CareerMediaDto> media) =>
        media.SelectMany(m => m.LinkedProjects.Where(l => l.ProjectId == p.Id).Select(l => ToWorkMedia(m, l.Role)));

    private static WorkMediaDto? MilestoneMediaOf(CareerProjectDto p, CareerMilestoneDto milestone, IEnumerable<CareerMediaDto> media) =>
        media.Where(m => m.Id == milestone.MediaId)
            .SelectMany(m => m.LinkedProjects.Where(l => l.ProjectId == p.Id).Select(l => ToWorkMedia(m, l.Role)))
            .FirstOrDefault();

    private static WorkMediaDto ToWorkMedia(CareerMediaDto m, MediaRole role) => new()
    {
        Url = m.Url,
        MimeType = m.MimeType,
        AltText = m.AltText,
        Caption = m.Caption,
        Width = m.Width,
        Height = m.Height,
        Role = role,
    };
}
