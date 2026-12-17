using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills.Dtos;
using LupiraWeb.Server.Tests.Resume;
using System.Net;
using System.Net.Http.Json;
using Xunit;

namespace LupiraWeb.Server.Tests.Skills;

public class SkillsEndpointsIntegrationTests : IClassFixture<ResumeTestFactory>
{
    private readonly ResumeTestFactory _factory;

    public SkillsEndpointsIntegrationTests(ResumeTestFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task ListSkills_returns_slugs_parents_and_project_counts()
    {
        var skills = await _factory.CreateClient().GetFromJsonAsync<List<SkillItemDto>>("/api/skills", TestJson.Options);

        var csharp = skills!.Single(s => s.Slug == "csharp");
        Assert.Equal("software-development", csharp.ParentSlug);
        Assert.Equal(2, csharp.ProjectCount);
        Assert.Equal(new DateOnly(2023, 1, 1), csharp.Since);
        Assert.Null(skills.Single(s => s.Slug == "software-development").ParentSlug);
    }

    [Fact]
    public async Task Spoken_languages_have_no_skill_entry_or_page()
    {
        var client = _factory.CreateClient();

        var skills = await client.GetFromJsonAsync<List<SkillItemDto>>("/api/skills", TestJson.Options);

        Assert.DoesNotContain(skills!, s => s.Slug == "swedish");
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync("/api/skills/swedish")).StatusCode);
    }

    [Fact]
    public async Task GetSkill_by_slug_returns_history_and_where_it_was_used()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/skills/csharp");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var skill = await response.Content.ReadFromJsonAsync<SkillDetailDto>(TestJson.Options);
        Assert.NotNull(skill);
        Assert.Equal("C#", skill!.Name);
        Assert.Equal("csharp", skill.Slug);
        Assert.Equal(Maturity.Working, skill.Maturity);
        Assert.Equal("software-development", skill.Parent?.Slug);
        Assert.Empty(skill.Children);
        var point = Assert.Single(skill.Trajectory);
        Assert.Equal("Learned", point.Reason);
        Assert.Equal([CareerApiStubHandler.ProjectSlug, CareerApiStubHandler.StealthProjectSlug], skill.Projects.Select(p => p.Slug));
        var engagement = Assert.Single(skill.Engagements);
        Assert.Equal("Strivo", engagement.Institution);
        Assert.Equal("Consultant", engagement.Title);
    }

    [Fact]
    public async Task ListSkills_leaves_out_unlisted_skills_and_carries_prominence()
    {
        var skills = await _factory.CreateClient().GetFromJsonAsync<List<SkillItemDto>>("/api/skills", TestJson.Options);

        Assert.DoesNotContain(skills!, s => s.Slug == "secret-sauce");
        Assert.All(skills!, s => Assert.Equal(Prominence.Standard, s.Prominence));
    }

    [Fact]
    public async Task GetSkill_serves_an_unlisted_skill()
    {
        var response = await _factory.CreateClient().GetAsync("/api/skills/secret-sauce");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task GetSkill_lists_the_skills_often_used_with_it()
    {
        var skill = await _factory.CreateClient().GetFromJsonAsync<SkillDetailDto>("/api/skills/csharp", TestJson.Options);

        Assert.Equal(["sql"], skill!.UsedWith.Select(s => s.Slug));
    }

    [Fact]
    public async Task GetSkill_on_a_parent_adds_up_its_children()
    {
        var client = _factory.CreateClient();

        var skill = await client.GetFromJsonAsync<SkillDetailDto>("/api/skills/software-development", TestJson.Options);

        Assert.Null(skill!.Parent);
        var child = Assert.Single(skill.Children);
        Assert.Equal(("csharp", (int?)60), (child.Slug, child.Hours));
        Assert.Contains(skill.Projects, p => p.Slug == CareerApiStubHandler.ProjectSlug && p.Hours == 60 && p.Via.SequenceEqual(["C#"]));
        Assert.Equal(60, skill.Usage.Hours);
    }

    [Fact]
    public async Task GetSkill_returns_404_for_unknown_slug()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/skills/cobol");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
