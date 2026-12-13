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
        var project = Assert.Single(skill.Projects);
        Assert.Equal(CareerApiStubHandler.ProjectSlug, project.Slug);
        var engagement = Assert.Single(skill.Engagements);
        Assert.Equal("Strivo", engagement.Institution);
        Assert.Equal("Consultant", engagement.Title);
    }

    [Fact]
    public async Task GetSkill_lists_children_of_a_parent_skill()
    {
        var client = _factory.CreateClient();

        var skill = await client.GetFromJsonAsync<SkillDetailDto>("/api/skills/software-development", TestJson.Options);

        Assert.Null(skill!.Parent);
        Assert.Equal("csharp", Assert.Single(skill.Children).Slug);
        Assert.Empty(skill.Projects);
    }

    [Fact]
    public async Task GetSkill_returns_404_for_unknown_slug()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/skills/cobol");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
