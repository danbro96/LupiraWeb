using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using Xunit;

namespace LupiraWeb.Server.Tests.Skills;

public class SkillCooccurrenceTests
{
    private static CareerSkillDto Skill(string name, Guid? parent = null, Prominence prominence = Prominence.Standard) =>
        new(Guid.NewGuid(), name, SkillCategory.Tool, [], parent, false, null, Maturity.Working, prominence);

    private static CareerProjectDto Project(Prominence prominence, params CareerSkillDto[] skills) =>
        new(Guid.NewGuid(), ProjectKind.Professional, "P", "p", null, null, null, null, null, null, null,
            ProjectStatus.Shipped, [.. skills.Select(s => new CareerSkillLinkDto(s.Id, Intensity.Regular))], [], [], prominence);

    private static CareerProjectDto Project(params CareerSkillDto[] skills) => Project(Prominence.Standard, skills);

    private static IEnumerable<string> UsedWith(CareerSkillDto skill, IReadOnlyList<CareerSkillDto> skills, params CareerProjectDto[] projects) =>
        SkillCooccurrence.UsedWith(skill, skills, projects).Select(s => s.Name);

    [Fact]
    public void Lists_skills_sharing_at_least_two_projects()
    {
        var csharp = Skill("C#");
        var sql = Skill("SQL");
        var docker = Skill("Docker");

        var names = UsedWith(csharp, [csharp, sql, docker],
            Project(csharp, sql, docker), Project(csharp, sql), Project(docker));

        Assert.Equal(["SQL"], names);
    }

    [Fact]
    public void Orders_by_shared_projects_then_name()
    {
        var csharp = Skill("C#");
        var sql = Skill("SQL");
        var azure = Skill("Azure");
        var docker = Skill("Docker");

        var names = UsedWith(csharp, [csharp, sql, docker, azure],
            Project(csharp, sql, docker, azure), Project(csharp, sql, docker, azure), Project(csharp, sql));

        Assert.Equal(["SQL", "Azure", "Docker"], names);
    }

    [Fact]
    public void Lists_at_most_six()
    {
        var csharp = Skill("C#");
        var others = Enumerable.Range(1, 8).Select(i => Skill($"Skill {i}")).ToList();
        var shared = others.Prepend(csharp).ToArray();

        var names = UsedWith(csharp, [.. shared], Project(shared), Project(shared));

        Assert.Equal(others.Take(6).Select(s => s.Name), names);
    }

    [Fact]
    public void Leaves_out_the_skill_itself_its_parent_and_its_children()
    {
        var software = Skill("Software");
        var csharp = Skill("C#", software.Id);
        var linq = Skill("LINQ", csharp.Id);
        var sql = Skill("SQL");
        var all = new[] { software, csharp, linq, sql };

        var names = UsedWith(csharp, all, Project(all), Project(all));

        Assert.Equal(["SQL"], names);
    }

    [Fact]
    public void Ignores_unlisted_projects_and_skills()
    {
        var csharp = Skill("C#");
        var sql = Skill("SQL");
        var secret = Skill("Secret", prominence: Prominence.Unlisted);
        var retired = Skill("Retired") with { Retired = true };

        var names = UsedWith(csharp, [csharp, sql, secret, retired],
            Project(csharp, sql, secret, retired), Project(csharp, secret, retired), Project(Prominence.Unlisted, csharp, sql));

        Assert.Empty(names);
    }

    [Fact]
    public void Links_each_skill_by_slug()
    {
        var csharp = Skill("C#");
        var dotnet = Skill(".NET");

        var item = Assert.Single(SkillCooccurrence.UsedWith(csharp, [csharp, dotnet], [Project(csharp, dotnet), Project(csharp, dotnet)]));

        Assert.Equal("net", item.Slug);
    }
}
