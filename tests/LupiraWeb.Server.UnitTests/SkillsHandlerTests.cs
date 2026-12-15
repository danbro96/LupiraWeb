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

    private static async Task<SkillDetailDto> GetReactAsync(
        IReadOnlyList<CareerSkillDto> skills, IReadOnlyList<CareerEngagementDto> engagements, IReadOnlyList<CareerProjectDto> projects)
    {
        var client = Substitute.For<ICareerApiClient>();
        client.GetSkillsAsync(Arg.Any<CancellationToken>()).Returns(skills);
        client.GetProjectsAsync(null, Arg.Any<CancellationToken>()).Returns(projects);
        client.GetEngagementsAsync(Arg.Any<CancellationToken>()).Returns(engagements);

        var result = await new SkillsHandler(client).GetAsync("react", CancellationToken.None);

        return Assert.IsType<Ok<SkillDetailDto>>(result.Result).Value!;
    }

    private static Task<SkillDetailDto> GetReactAsync(CareerEngagementDto engagement, CareerProjectDto project) =>
        GetReactAsync([React], [engagement], [project]);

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

    [Fact]
    public async Task Get_serves_an_unlisted_skill()
    {
        var skill = await GetReactAsync([React with { Prominence = Prominence.Unlisted }], [], []);

        Assert.Equal("React", skill.Name);
    }

    [Fact]
    public async Task Get_leaves_unlisted_projects_and_engagements_out_of_where_it_was_used()
    {
        var hidden = Strivo(ReactId) with { Id = Guid.NewGuid(), Prominence = Prominence.Unlisted };
        var listed = Portal(null) with { Slug = "listed" };

        var skill = await GetReactAsync([React], [hidden, Strivo()], [Portal(StrivoId) with { Prominence = Prominence.Unlisted }, listed]);

        Assert.Equal(["listed"], skill.Projects.Select(p => p.Slug));
        Assert.Empty(skill.Engagements);
    }

    [Fact]
    public async Task Get_lists_the_skills_often_used_with_it()
    {
        var sql = new CareerSkillDto(Guid.NewGuid(), "SQL", SkillCategory.Language, [], null, false, null, Maturity.Fluent);
        var portal = Portal(null) with { SkillIds = [ReactId, sql.Id] };

        var skill = await GetReactAsync([React, sql], [], [portal, portal with { Id = Guid.NewGuid() }]);

        Assert.Equal(["sql"], skill.UsedWith.Select(s => s.Slug));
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

    [Fact]
    public async Task List_leaves_out_unlisted_skills_and_carries_prominence()
    {
        var skills = await ListAsync([React with { Prominence = Prominence.Featured }, Frontend with { Prominence = Prominence.Unlisted }]);

        var item = Assert.Single(skills);
        Assert.Equal("React", item.Name);
        Assert.Equal(Prominence.Featured, item.Prominence);
    }

    [Fact]
    public async Task List_leaves_out_spoken_languages()
    {
        var swedish = new CareerSkillDto(Guid.NewGuid(), "Swedish", SkillCategory.SpokenLanguage, [], null, false, null, Maturity.Teaching);

        var skills = await ListAsync([React, swedish]);

        Assert.Equal(["React"], skills.Select(s => s.Name));
    }

    [Fact]
    public async Task Get_has_no_page_for_a_spoken_language()
    {
        var client = Substitute.For<ICareerApiClient>();
        client.GetSkillsAsync(Arg.Any<CancellationToken>()).Returns(
            [new CareerSkillDto(Guid.NewGuid(), "Swedish", SkillCategory.SpokenLanguage, [], null, false, null, Maturity.Teaching)]);

        var result = await new SkillsHandler(client).GetAsync("swedish", CancellationToken.None);

        Assert.IsType<NotFound>(result.Result);
    }

    [Fact]
    public async Task List_counts_only_listed_projects()
    {
        var skills = await ListAsync([React], Portal(null), Portal(null) with { Prominence = Prominence.Unlisted });

        Assert.Equal(1, Assert.Single(skills).ProjectCount);
    }
}
