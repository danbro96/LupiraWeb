using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Resume.Dtos;
using System.Net;
using System.Net.Http.Json;
using Xunit;

namespace LupiraWeb.Server.Tests.Resume;

public class ResumeEndpointsIntegrationTests : IClassFixture<ResumeTestFactory>
{
    private readonly ResumeTestFactory _factory;

    public ResumeEndpointsIntegrationTests(ResumeTestFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GetMe_returns_200_with_seeded_user()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/resume/me");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var me = await response.Content.ReadFromJsonAsync<MyInfo>();
        Assert.NotNull(me);
        Assert.Equal("Test User", me!.FullName);
        Assert.Equal(ResumeTestFactory.OwnerEmail, me.Email);
        Assert.Equal(ResumeTestFactory.OwnerPhone, me.Phone);
    }

    [Fact]
    public async Task GetEngagements_returns_200_with_list()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/resume/engagements");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var list = await response.Content.ReadFromJsonAsync<List<Engagement>>(TestJson.Options);
        Assert.NotNull(list);
        Assert.Contains(list!, e => e.Institution == "Strivo");
    }

    [Fact]
    public async Task GetEngagements_leaves_out_unlisted_engagements()
    {
        var list = await _factory.CreateClient().GetFromJsonAsync<List<Engagement>>("/api/resume/engagements", TestJson.Options);

        Assert.Equal(["Strivo"], list!.Select(e => e.Institution));
    }

    [Fact]
    public async Task GetProjects_leaves_out_unlisted_projects()
    {
        var list = (await _factory.CreateClient().GetFromJsonAsync<List<Project>>("/api/resume/projects", TestJson.Options))!;

        Assert.Equal([CareerApiStubHandler.ProjectSlug, CareerApiStubHandler.StealthProjectSlug], list.Select(p => p.Slug));
        Assert.Equal("Stealth AB", list[1].EngagementInstitution);
    }

    [Fact]
    public async Task GetSkills_leaves_out_unlisted_skills()
    {
        var list = await _factory.CreateClient().GetFromJsonAsync<List<Skill>>("/api/resume/skills", TestJson.Options);

        Assert.DoesNotContain(list!, s => s.Slug == "secret-sauce");
    }

    [Fact]
    public async Task Spoken_languages_are_profile_facts_not_skills()
    {
        var client = _factory.CreateClient();

        var me = await client.GetFromJsonAsync<MyInfo>("/api/resume/me");
        var skills = await client.GetFromJsonAsync<List<Skill>>("/api/resume/skills", TestJson.Options);

        var language = Assert.Single(me!.Languages);
        Assert.Equal(("Swedish", "Native"), (language.Name, language.Level));
        Assert.DoesNotContain(skills!, s => s.Name == "Swedish");
    }

    [Fact]
    public async Task GetEngagement_by_id_returns_200_for_seeded_id()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync($"/api/resume/engagements/{ResumeTestFactory.SeededEngagementId}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var eng = await response.Content.ReadFromJsonAsync<Engagement>(TestJson.Options);
        Assert.NotNull(eng);
        Assert.Equal("Strivo", eng!.Institution);
        Assert.Equal("Consultant", eng.Title);
        Assert.Contains(eng.Skills, s => s.Name == "C#");
        Assert.Contains(eng.Projects, p => p.Title == "LupiraWeb");
    }

    [Fact]
    public async Task GetEngagement_by_id_returns_404_for_unknown_id()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync($"/api/resume/engagements/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetProjects_returns_200_with_list()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/resume/projects");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var list = await response.Content.ReadFromJsonAsync<List<Project>>(TestJson.Options);
        Assert.NotNull(list);
        Assert.Contains(list!, p => p.Title == "LupiraWeb");
    }

    [Fact]
    public async Task GetProject_by_id_carries_the_markdown_narrative_and_slug()
    {
        var client = _factory.CreateClient();

        var project = await client.GetFromJsonAsync<Project>($"/api/resume/projects/{ResumeTestFactory.SeededProjectId}", TestJson.Options);

        Assert.Equal("## Problem", project!.Narrative);
        Assert.Equal(CareerApiStubHandler.ProjectSlug, project.Slug);
    }

    [Fact]
    public async Task GetProject_by_id_returns_404_for_unknown_id()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync($"/api/resume/projects/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetSkills_returns_200_with_list()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/resume/skills");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var list = await response.Content.ReadFromJsonAsync<List<Skill>>(TestJson.Options);
        Assert.NotNull(list);
        var csharp = Assert.Single(list!, s => s.Name == "C#");
        Assert.Equal("csharp", csharp.Slug);
        Assert.Equal(CareerApiStubHandler.ParentSkillId, csharp.ParentSkillId);
        Assert.Equal(Maturity.Working, csharp.Maturity);
    }

    [Fact]
    public async Task Livez_liveness_returns_200()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/livez");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Readyz_readiness_returns_200_when_db_reachable()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/readyz");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Openapi_document_lists_resume_routes()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/openapi/v1.json");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var json = await response.Content.ReadAsStringAsync();
        Assert.Contains("/api/resume/me", json);
        Assert.Contains("/api/resume/engagements", json);
        Assert.Contains("/api/resume/skills", json);
        Assert.Contains("/api/resume/projects", json);
    }
}
