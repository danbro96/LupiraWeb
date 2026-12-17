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
        [.. skillIds.Select(id => new CareerSkillLinkDto(id, Intensity.Regular))]);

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
        [new CareerSkillLinkDto(ReactId, Intensity.Regular)],
        [],
        []);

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
        var portal = Portal(null) with { Skills = [new CareerSkillLinkDto(ReactId, Intensity.Regular), new CareerSkillLinkDto(sql.Id, Intensity.Regular)] };

        var skill = await GetReactAsync([React, sql], [], [portal, portal with { Id = Guid.NewGuid() }]);

        Assert.Equal(["sql"], skill.UsedWith.Select(s => s.Slug));
    }

    private static CareerSkillLinkDto ReactLink(Intensity intensity, int? hours = null) => new(ReactId, intensity, hours);

    [Fact]
    public async Task Get_orders_projects_core_first_and_carries_intensity_and_hours()
    {
        var older = Portal(null) with { Title = "Older", Slug = "older", Start = new DateOnly(2022, 1, 1), Skills = [ReactLink(Intensity.Core, 120)] };
        var newer = Portal(null) with { Title = "Newer", Slug = "newer", Start = new DateOnly(2025, 1, 1), Skills = [ReactLink(Intensity.Touched)] };
        var middle = Portal(null) with { Title = "Middle", Slug = "middle", Start = new DateOnly(2023, 1, 1), Skills = [ReactLink(Intensity.Core, 60)] };

        var skill = await GetReactAsync([React], [], [newer, older, middle]);

        Assert.Equal(["middle", "older", "newer"], skill.Projects.Select(p => p.Slug));
        Assert.Equal([Intensity.Core, Intensity.Core, Intensity.Touched], skill.Projects.Select(p => p.Intensity));
        Assert.Equal([60, 120, null], skill.Projects.Select(p => p.Hours));
    }

    [Fact]
    public async Task Get_summarizes_the_skills_usage()
    {
        var portal = Portal(null) with { Skills = [ReactLink(Intensity.Core, 120)], End = null };

        var skill = await GetReactAsync([React], [], [portal]);

        Assert.Equal(120, skill.Usage.Hours);
        Assert.True(skill.Usage.HoursComplete);
        Assert.Equal(1, skill.Usage.CoreProjects);
        Assert.Equal(portal.Start, skill.Usage.FirstUsed);
        Assert.True(skill.Usage.Current);
    }

    [Fact]
    public async Task Get_gives_an_engagement_its_intensity_only_when_it_links_the_skill_itself()
    {
        var direct = Strivo() with { Skills = [ReactLink(Intensity.Regular)] };
        var viaProject = Strivo() with { Id = Guid.NewGuid(), OrganizationName = "Other AB" };

        var skill = await GetReactAsync([React], [direct, viaProject], [Portal(viaProject.Id)]);

        Assert.Equal(Intensity.Regular, skill.Engagements.Single(e => e.Institution == "Strivo AB").Intensity);
        Assert.Null(skill.Engagements.Single(e => e.Institution == "Other AB").Intensity);
    }

    private static readonly CareerSkillDto Frontend = new(
        Guid.NewGuid(), "Frontend", SkillCategory.Domain, [], null, false, new DateOnly(2020, 1, 1), Maturity.Fluent);

    private static async Task<IReadOnlyList<SkillItemDto>> ListAsync(IReadOnlyList<CareerSkillDto> skills, params CareerProjectDto[] projects)
    {
        var client = Substitute.For<ICareerApiClient>();
        client.GetSkillsAsync(Arg.Any<CancellationToken>()).Returns(skills);
        client.GetProjectsAsync(null, Arg.Any<CancellationToken>()).Returns(projects);
        client.GetEngagementsAsync(Arg.Any<CancellationToken>()).Returns([]);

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
    public async Task List_carries_each_skills_usage()
    {
        var project = Portal(null) with { Skills = [ReactLink(Intensity.Core, 80)] };

        var skills = await ListAsync([React, Frontend], project);

        Assert.Equal(80, skills.Single(s => s.Name == "React").Usage.Hours);
        Assert.Null(skills.Single(s => s.Name == "Frontend").Usage.Hours);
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

    private static readonly CareerSkillDto Frameworks = new(
        Guid.NewGuid(), "Frameworks", SkillCategory.Domain, [], null, false, null, Maturity.Fluent);

    private static async Task<SkillDetailDto> GetAsync(string slug, IReadOnlyList<CareerSkillDto> skills, params CareerProjectDto[] projects)
    {
        var client = Substitute.For<ICareerApiClient>();
        client.GetSkillsAsync(Arg.Any<CancellationToken>()).Returns(skills);
        client.GetProjectsAsync(null, Arg.Any<CancellationToken>()).Returns(projects);
        client.GetEngagementsAsync(Arg.Any<CancellationToken>()).Returns([]);

        var result = await new SkillsHandler(client).GetAsync(slug, CancellationToken.None);

        return Assert.IsType<Ok<SkillDetailDto>>(result.Result).Value!;
    }

    [Fact]
    public async Task Get_on_a_parent_lists_the_projects_of_its_children_and_names_them()
    {
        var react = React with { ParentSkillId = Frameworks.Id };
        var portal = Portal(null) with { Hours = 300, Skills = [ReactLink(Intensity.Core, 120)] };

        var skill = await GetAsync("frameworks", [Frameworks, react], portal);

        var project = Assert.Single(skill.Projects);
        Assert.Equal((Intensity.Core, 120), (project.Intensity, project.Hours));
        Assert.Equal(["React"], project.Via);
        Assert.Equal(120, skill.Usage.Hours);
    }

    [Fact]
    public async Task Get_names_no_child_when_the_skill_is_linked_itself()
    {
        var skill = await GetAsync("react", [React], Portal(null) with { Skills = [ReactLink(Intensity.Core, 120)] });

        Assert.Empty(Assert.Single(skill.Projects).Via);
    }

    [Fact]
    public async Task Get_breaks_a_parent_down_by_listed_child_most_hours_first()
    {
        var react = React with { ParentSkillId = Frameworks.Id };
        var vue = new CareerSkillDto(Guid.NewGuid(), "Vue", SkillCategory.Framework, [], Frameworks.Id, false, null, Maturity.Working);
        var angular = new CareerSkillDto(Guid.NewGuid(), "Angular", SkillCategory.Framework, [], Frameworks.Id, false, null, Maturity.Aware);
        var hidden = new CareerSkillDto(Guid.NewGuid(), "Hidden", SkillCategory.Framework, [], Frameworks.Id, false, null, Maturity.Aware, Prominence.Unlisted);
        var portal = Portal(null) with { Skills = [ReactLink(Intensity.Core, 40), new CareerSkillLinkDto(vue.Id, Intensity.Regular, 90)] };

        var skill = await GetAsync("frameworks", [Frameworks, react, vue, angular, hidden], portal);

        Assert.Equal([("Vue", (int?)90), ("React", 40), ("Angular", null)], skill.Children.Select(c => (c.Name, c.Hours)));
        Assert.Equal(["vue", "react", "angular"], skill.Children.Select(c => c.Slug));
    }

    [Fact]
    public async Task List_counts_and_adds_up_projects_through_children()
    {
        var react = React with { ParentSkillId = Frameworks.Id };

        var skills = await ListAsync([Frameworks, react], Portal(null) with { Skills = [ReactLink(Intensity.Core, 80)] });

        var parent = skills.Single(s => s.Name == "Frameworks");
        Assert.Equal((1, (int?)80), (parent.ProjectCount, parent.Usage.Hours));
    }
}
