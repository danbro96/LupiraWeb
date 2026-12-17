using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using Xunit;

namespace LupiraWeb.Server.Tests.Skills;

public class SkillUsageTests
{
    private static readonly Guid Csharp = Guid.NewGuid();
    private static readonly DateOnly Today = new(2026, 12, 16);

    private static CareerSkillLinkDto Link(Intensity intensity, int? hours = null, Guid? skill = null) =>
        new(skill ?? Csharp, intensity, hours);

    private static CareerProjectDto Project(DateOnly? start, DateOnly? end, params CareerSkillLinkDto[] links) =>
        new(Guid.NewGuid(), ProjectKind.Professional, "P", "p", null, null, null, null, start, end, null,
            ProjectStatus.Shipped, links, [], []);

    private static CareerEngagementDto Engagement(DateOnly start, DateOnly? end, params CareerSkillLinkDto[] links) =>
        new(Guid.NewGuid(), EngagementKind.Employment, Guid.NewGuid(), "Org", start, end, null, null, null, [], links);

    private static Endpoints.Skills.Dtos.SkillUsageDto Usage(
        IReadOnlyList<CareerProjectDto> projects, IReadOnlyList<CareerEngagementDto>? engagements = null) =>
        SkillUsage.Of(Csharp, new SkillTree([]), projects, engagements ?? [], Today);

    [Fact]
    public void Hours_sum_the_links_of_this_skill_only()
    {
        var other = Guid.NewGuid();

        var usage = Usage([
            Project(null, null, Link(Intensity.Core, 100), Link(Intensity.Core, 999, other)),
            Project(null, null, Link(Intensity.Regular, 40)),
            Project(null, null, Link(Intensity.Touched, 5, other)),
        ]);

        Assert.Equal(140, usage.Hours);
    }

    [Fact]
    public void Hours_are_unknown_when_no_link_has_them()
    {
        var usage = Usage([Project(null, null, Link(Intensity.Core))]);

        Assert.Null(usage.Hours);
        Assert.False(usage.HoursComplete);
    }

    [Fact]
    public void Hours_are_complete_when_every_core_and_regular_link_has_them()
    {
        var complete = Usage([Project(null, null, Link(Intensity.Core, 100), Link(Intensity.Touched))]);
        var missing = Usage([Project(null, null, Link(Intensity.Core, 100)), Project(null, null, Link(Intensity.Regular))]);

        Assert.True(complete.HoursComplete);
        Assert.False(missing.HoursComplete);
    }

    [Fact]
    public void Core_projects_count_only_core_links()
    {
        var usage = Usage([
            Project(null, null, Link(Intensity.Core)),
            Project(null, null, Link(Intensity.Core)),
            Project(null, null, Link(Intensity.Regular)),
            Project(null, null, Link(Intensity.Core, skill: Guid.NewGuid())),
        ]);

        Assert.Equal(2, usage.CoreProjects);
    }

    [Fact]
    public void Dates_span_the_linked_projects_and_engagements()
    {
        var usage = Usage(
            [Project(new DateOnly(2020, 3, 1), new DateOnly(2021, 1, 1), Link(Intensity.Core))],
            [Engagement(new DateOnly(2016, 2, 15), new DateOnly(2019, 7, 1), Link(Intensity.Regular))]);

        Assert.Equal(new DateOnly(2016, 2, 15), usage.FirstUsed);
        Assert.Equal(new DateOnly(2021, 1, 1), usage.LastUsed);
        Assert.False(usage.Current);
    }

    [Fact]
    public void An_open_ended_link_runs_to_today_and_is_current()
    {
        var usage = Usage([
            Project(new DateOnly(2020, 3, 1), new DateOnly(2021, 1, 1), Link(Intensity.Core)),
            Project(new DateOnly(2024, 1, 1), null, Link(Intensity.Regular)),
        ]);

        Assert.Equal(Today, usage.LastUsed);
        Assert.True(usage.Current);
    }

    [Fact]
    public void A_skill_nobody_linked_has_an_empty_usage()
    {
        var usage = Usage([Project(new DateOnly(2020, 1, 1), null, Link(Intensity.Core, skill: Guid.NewGuid()))]);

        Assert.Null(usage.Hours);
        Assert.Equal(0, usage.CoreProjects);
        Assert.Null(usage.FirstUsed);
        Assert.Null(usage.LastUsed);
        Assert.False(usage.Current);
    }

    [Fact]
    public void A_parent_adds_up_the_use_of_its_children()
    {
        var parent = new CareerSkillDto(Guid.NewGuid(), "CAD", SkillCategory.Tool, [], null, false, null, Maturity.Fluent);
        var tree = new SkillTree([parent, new CareerSkillDto(Csharp, "Inventor", SkillCategory.Tool, [], parent.Id, false, null, Maturity.Working)]);

        var usage = SkillUsage.Of(parent.Id, tree, [Project(new DateOnly(2020, 1, 1), null, Link(Intensity.Core, 40)), Project(null, null, Link(Intensity.Regular, 10))], [], Today);

        Assert.Equal((50, 1, new DateOnly(2020, 1, 1)), (usage.Hours, usage.CoreProjects, usage.FirstUsed));
    }
}
