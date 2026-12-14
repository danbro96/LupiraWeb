using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills;
using LupiraWeb.Server.Endpoints.Skills.Dtos;
using LupiraWeb.Server.Integration.CareerApi;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using Microsoft.AspNetCore.Http.HttpResults;
using NSubstitute;
using Xunit;

namespace LupiraWeb.Server.Tests.Skills;

public class SkillsHandlerTests
{
    private static readonly Guid ReactId = Guid.NewGuid();
    private static readonly Guid StrivoId = Guid.NewGuid();

    private static readonly CareerSkillDto React = new(
        ReactId, "React", SkillCategory.Framework, [], null, false, new DateOnly(2022, 4, 25), Maturity.Fluent);

    private static CareerEngagementDto Strivo(params Guid[] skillIds) => new(
        StrivoId,
        EngagementKind.Employment,
        Guid.NewGuid(),
        "Strivo AB",
        new DateOnly(2024, 9, 2),
        null,
        null,
        null,
        "System Developer",
        [],
        skillIds);

    private static CareerProjectDto Portal(Guid? engagementId) => new(
        Guid.NewGuid(),
        ProjectKind.Professional,
        "Strivo customer portal rewrite",
        "strivo-customer-portal-rewrite",
        null,
        null,
        null,
        engagementId,
        new DateOnly(2025, 8, 13),
        new DateOnly(2026, 3, 2),
        null,
        ProjectStatus.Shipped,
        [ReactId]);

    private static async Task<SkillDetailDto> GetReactAsync(CareerEngagementDto engagement, CareerProjectDto project)
    {
        var client = Substitute.For<ICareerApiClient>();
        client.GetSkillsAsync(Arg.Any<CancellationToken>()).Returns([React]);
        client.GetProjectsAsync(null, Arg.Any<CancellationToken>()).Returns([project]);
        client.GetEngagementsAsync(Arg.Any<CancellationToken>()).Returns([engagement]);

        var result = await new SkillsHandler(client).GetAsync("react", CancellationToken.None);

        return Assert.IsType<Ok<SkillDetailDto>>(result.Result).Value!;
    }

    [Fact]
    public async Task Get_lists_an_engagement_whose_project_uses_the_skill()
    {
        var skill = await GetReactAsync(Strivo(), Portal(StrivoId));

        var engagement = Assert.Single(skill.Engagements);
        Assert.Equal("Strivo AB", engagement.Institution);
    }

    [Fact]
    public async Task Get_lists_an_engagement_once_when_it_and_its_project_both_use_the_skill()
    {
        var skill = await GetReactAsync(Strivo(ReactId), Portal(StrivoId));

        Assert.Single(skill.Engagements);
    }

    [Fact]
    public async Task Get_leaves_out_an_engagement_when_only_a_standalone_project_uses_the_skill()
    {
        var skill = await GetReactAsync(Strivo(), Portal(null));

        Assert.Empty(skill.Engagements);
    }

    private static readonly CareerSkillDto Frontend = new(
        Guid.NewGuid(), "Frontend", SkillCategory.Domain, [], null, false, new DateOnly(2020, 1, 1), Maturity.Fluent);

    private static async Task<IReadOnlyList<SkillItemDto>> ListAsync(IReadOnlyList<CareerSkillDto> skills, params CareerProjectDto[] projects)
    {
        var client = Substitute.For<ICareerApiClient>();
        client.GetSkillsAsync(Arg.Any<CancellationToken>()).Returns(skills);
        client.GetProjectsAsync(null, Arg.Any<CancellationToken>()).Returns(projects);

        var result = await new SkillsHandler(client).ListAsync(CancellationToken.None);

        return result.Value!;
    }

    [Fact]
    public async Task List_counts_the_published_projects_using_each_skill()
    {
        var skills = await ListAsync([React, Frontend], Portal(null), Portal(StrivoId));

        Assert.Equal(2, skills.Single(s => s.Name == "React").ProjectCount);
        Assert.Equal(0, skills.Single(s => s.Name == "Frontend").ProjectCount);
    }

    [Fact]
    public async Task List_names_the_parent_by_slug()
    {
        var hooks = new CareerSkillDto(
            Guid.NewGuid(), "React Hooks", SkillCategory.Framework, ["Hooks"], ReactId, false, null, Maturity.Working);

        var skills = await ListAsync([React, hooks]);

        var item = skills.Single(s => s.Name == "React Hooks");
        Assert.Equal("react-hooks", item.Slug);
        Assert.Equal("react", item.ParentSlug);
        Assert.Equal(["Hooks"], item.Aliases);
        Assert.Null(item.Since);
        Assert.Null(skills.Single(s => s.Name == "React").ParentSlug);
        Assert.Equal(new DateOnly(2022, 4, 25), skills.Single(s => s.Name == "React").Since);
    }

    [Fact]
    public async Task List_leaves_out_retired_skills()
    {
        var retired = Frontend with { Retired = true };

        var skills = await ListAsync([React, retired]);

        Assert.Equal(["React"], skills.Select(s => s.Name));
    }
}
