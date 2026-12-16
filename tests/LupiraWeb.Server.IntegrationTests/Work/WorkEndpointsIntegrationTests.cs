using System.Net;
using System.Net.Http.Json;
using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Work.Dtos;
using LupiraWeb.Server.Tests.Resume;
using Xunit;

namespace LupiraWeb.Server.Tests.Work;

public class WorkEndpointsIntegrationTests(ResumeTestFactory factory) : IClassFixture<ResumeTestFactory>
{
    private async Task<WorkItemDto> ListedAsync(string slug) =>
        (await factory.CreateClient().GetFromJsonAsync<List<WorkItemDto>>("/api/work", TestJson.Options))!.Single(i => i.Slug == slug);

    [Fact]
    public async Task List_returns_published_projects_as_work_items()
    {
        var item = await ListedAsync(CareerApiStubHandler.ProjectSlug);

        Assert.Equal("LupiraWeb", item.Title);
        Assert.Equal("Strivo", item.OrganizationName);
        Assert.Equal(CareerApiStubHandler.HeroImageUrl, item.Thumbnail!.Url);
    }

    [Fact]
    public async Task List_carries_the_video_linked_as_thumbnail_as_the_clip()
    {
        var item = await ListedAsync(CareerApiStubHandler.ProjectSlug);

        Assert.Equal(CareerApiStubHandler.ThumbnailClipUrl, item.Clip!.Url);
        Assert.Equal("video/mp4", item.Clip.MimeType);
        Assert.Equal(CareerApiStubHandler.HeroImageUrl, item.Thumbnail!.Url);
    }

    [Fact]
    public async Task List_carries_each_projects_skills_with_slugs()
    {
        var item = await ListedAsync(CareerApiStubHandler.ProjectSlug);

        Assert.Equal(["sql", "csharp"], item.Skills.Select(s => s.Slug));
        Assert.Equal("SQL", item.Skills[0].Name);
    }

    [Fact]
    public async Task List_leaves_out_unlisted_projects_and_carries_prominence()
    {
        var items = (await factory.CreateClient().GetFromJsonAsync<List<WorkItemDto>>("/api/work", TestJson.Options))!;

        Assert.Equal([CareerApiStubHandler.ProjectSlug, CareerApiStubHandler.StealthProjectSlug], items.Select(i => i.Slug));
        Assert.Equal(Prominence.Featured, items[1].Prominence);
    }

    [Fact]
    public async Task Get_by_slug_serves_an_unlisted_project()
    {
        var response = await factory.CreateClient().GetAsync($"/api/work/{CareerApiStubHandler.UnlistedProjectSlug}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task A_project_under_an_unlisted_engagement_keeps_its_organization()
    {
        var item = await ListedAsync(CareerApiStubHandler.StealthProjectSlug);
        var work = await factory.CreateClient().GetFromJsonAsync<WorkDetailDto>($"/api/work/{CareerApiStubHandler.StealthProjectSlug}", TestJson.Options);

        Assert.Equal("Stealth AB", item.OrganizationName);
        Assert.Equal("Stealth AB", work!.OrganizationName);
    }

    [Fact]
    public async Task Get_by_slug_returns_narrative_media_links_and_skills()
    {
        var work = await factory.CreateClient().GetFromJsonAsync<WorkDetailDto>($"/api/work/{CareerApiStubHandler.ProjectSlug}", TestJson.Options);

        Assert.Equal("## Problem", work!.Narrative);
        Assert.Equal("Strivo", work.OrganizationName);
        Assert.Equal(["SQL", "C#"], work.Skills.Select(s => s.Name));
        Assert.Equal(["sql", "csharp"], work.Skills.Select(s => s.Slug));
        Assert.Equal([Intensity.Core, Intensity.Regular], work.Skills.Select(s => s.Intensity));
        Assert.Equal(300, work.Hours);
        var media = Assert.Single(work.Media);
        Assert.Equal(CareerApiStubHandler.HeroImageUrl, media.Url);
        Assert.Equal(MediaRole.Hero, media.Role);
        Assert.Equal("The landing page", media.AltText);
        var link = Assert.Single(work.Links);
        Assert.Equal("https://github.com/danbro96/LupiraWeb", link.Url);
        Assert.Equal(ArtifactKind.Repo, link.Kind);
    }

    [Fact]
    public async Task Role_team_audience_and_impact_pass_through()
    {
        var work = await factory.CreateClient().GetFromJsonAsync<WorkDetailDto>($"/api/work/{CareerApiStubHandler.ProjectSlug}", TestJson.Options);

        Assert.Equal((ProjectRole.Lead, 4, ProjectAudience.Customers), (work!.Role, work.TeamSize, work.Audience));
        Assert.Equal([("Revenue", "1.89 MSEK"), ("Orders", "40 per week")], work.Impact.Select(i => (i.Label, i.Value)));
    }

    [Fact]
    public async Task Milestones_are_ordered_by_date_and_carry_their_published_media()
    {
        var work = await factory.CreateClient().GetFromJsonAsync<WorkDetailDto>($"/api/work/{CareerApiStubHandler.ProjectSlug}", TestJson.Options);

        Assert.Equal(["First prototype", "Public launch"], work!.Milestones.Select(m => m.Title));
        var first = work.Milestones[0];
        Assert.Equal((new DateOnly(2026, 3, 1), "Static pages only"), (first.On, first.Note));
        Assert.Equal(CareerApiStubHandler.HeroImageUrl, first.Media!.Url);
        Assert.Null(work.Milestones[1].Media);
    }

    [Fact]
    public async Task Get_unknown_slug_returns_404()
    {
        var response = await factory.CreateClient().GetAsync("/api/work/missing");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
