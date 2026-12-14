using System.Net;
using System.Net.Http.Json;
using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Work.Dtos;
using LupiraWeb.Server.Tests.Resume;
using Xunit;

namespace LupiraWeb.Server.Tests.Work;

public class WorkEndpointsIntegrationTests(ResumeTestFactory factory) : IClassFixture<ResumeTestFactory>
{
    [Fact]
    public async Task List_returns_published_projects_as_work_items()
    {
        var items = await factory.CreateClient().GetFromJsonAsync<List<WorkItemDto>>("/api/work", TestJson.Options);

        var item = Assert.Single(items!);
        Assert.Equal(CareerApiStubHandler.ProjectSlug, item.Slug);
        Assert.Equal("LupiraWeb", item.Title);
        Assert.Equal("Strivo", item.OrganizationName);
        Assert.Equal(CareerApiStubHandler.HeroImageUrl, item.Thumbnail!.Url);
    }

    [Fact]
    public async Task List_carries_the_video_linked_as_thumbnail_as_the_clip()
    {
        var items = await factory.CreateClient().GetFromJsonAsync<List<WorkItemDto>>("/api/work", TestJson.Options);

        var item = Assert.Single(items!);
        Assert.Equal(CareerApiStubHandler.ThumbnailClipUrl, item.Clip!.Url);
        Assert.Equal("video/mp4", item.Clip.MimeType);
        Assert.Equal(CareerApiStubHandler.HeroImageUrl, item.Thumbnail!.Url);
    }

    [Fact]
    public async Task List_carries_each_projects_skills_with_slugs()
    {
        var items = await factory.CreateClient().GetFromJsonAsync<List<WorkItemDto>>("/api/work", TestJson.Options);

        var skill = Assert.Single(Assert.Single(items!).Skills);
        Assert.Equal("C#", skill.Name);
        Assert.Equal("csharp", skill.Slug);
    }

    [Fact]
    public async Task Get_by_slug_returns_narrative_media_links_and_skills()
    {
        var work = await factory.CreateClient().GetFromJsonAsync<WorkDetailDto>($"/api/work/{CareerApiStubHandler.ProjectSlug}", TestJson.Options);

        Assert.Equal("## Problem", work!.Narrative);
        Assert.Equal("Strivo", work.OrganizationName);
        Assert.Equal(["C#"], work.Skills);
        var media = Assert.Single(work.Media);
        Assert.Equal(CareerApiStubHandler.HeroImageUrl, media.Url);
        Assert.Equal(MediaRole.Hero, media.Role);
        Assert.Equal("The landing page", media.AltText);
        var link = Assert.Single(work.Links);
        Assert.Equal("https://github.com/danbro96/LupiraWeb", link.Url);
        Assert.Equal(ArtifactKind.Repo, link.Kind);
    }

    [Fact]
    public async Task Get_unknown_slug_returns_404()
    {
        var response = await factory.CreateClient().GetAsync("/api/work/missing");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
