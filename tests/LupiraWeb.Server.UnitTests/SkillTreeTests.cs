using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Endpoints.Skills;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using Xunit;

namespace LupiraWeb.Server.Tests.Skills;

public class SkillTreeTests
{
    private static readonly CareerSkillDto Hardware = Skill("Hardware Development");
    private static readonly CareerSkillDto Cad = Skill("CAD", Hardware.Id);
    private static readonly CareerSkillDto Inventor = Skill("Autodesk Inventor", Cad.Id);
    private static readonly CareerSkillDto SolidWorks = Skill("SolidWorks", Cad.Id);
    private static readonly SkillTree Tree = new([Hardware, Cad, Inventor, SolidWorks]);

    private static CareerSkillDto Skill(string name, Guid? parent = null) =>
        new(Guid.NewGuid(), name, SkillCategory.Tool, [], parent, false, null, Maturity.Working);

    private static CareerSkillLinkDto Link(CareerSkillDto skill, Intensity intensity, int? hours = null) => new(skill.Id, intensity, hours);

    private static CareerProjectDto Project(int? hours, params CareerSkillLinkDto[] links) =>
        new(Guid.NewGuid(), ProjectKind.Personal, "P", "p", null, null, null, null, null, null, null,
            ProjectStatus.Active, links, [], [], Hours: hours);

    [Fact]
    public void A_parent_takes_its_strongest_childs_intensity_and_the_sum_of_their_hours()
    {
        var use = Tree.UseOn(Cad.Id, Project(100, Link(Inventor, Intensity.Core, 40), Link(SolidWorks, Intensity.Touched, 5)))!;

        Assert.Equal((Intensity.Core, 45), (use.Intensity, use.Hours));
        Assert.Equal([Inventor.Id, SolidWorks.Id], use.Via);
    }

    [Fact]
    public void A_parents_hours_never_exceed_the_projects()
    {
        var use = Tree.UseOn(Cad.Id, Project(50, Link(Inventor, Intensity.Core, 40), Link(SolidWorks, Intensity.Core, 30)))!;

        Assert.Equal(50, use.Hours);
    }

    [Fact]
    public void A_parent_linked_next_to_its_child_counts_the_larger_figure_once()
    {
        var own = Tree.UseOn(Cad.Id, Project(null, Link(Cad, Intensity.Regular, 60), Link(Inventor, Intensity.Core, 40)))!;
        var children = Tree.UseOn(Cad.Id, Project(null, Link(Cad, Intensity.Touched, 10), Link(Inventor, Intensity.Core, 40)))!;

        Assert.Equal((Intensity.Core, 60), (own.Intensity, own.Hours));
        Assert.Equal(40, children.Hours);
    }

    [Fact]
    public void Use_rolls_up_through_every_level()
    {
        var use = Tree.UseOn(Hardware.Id, Project(null, Link(Inventor, Intensity.Regular, 20)))!;

        Assert.Equal((Intensity.Regular, 20), (use.Intensity, use.Hours));
        Assert.Equal([Inventor.Id], use.Via);
    }

    [Fact]
    public void A_skill_with_no_link_in_its_branch_is_unused()
    {
        Assert.Null(Tree.UseOn(Inventor.Id, Project(null, Link(SolidWorks, Intensity.Core, 10))));
        Assert.Null(Tree.UseOn(Cad.Id, Project(null)));
    }

    [Fact]
    public void Hours_are_complete_only_when_every_core_and_regular_link_in_the_branch_has_them()
    {
        Assert.True(Tree.UseOn(Cad.Id, Project(null, Link(Inventor, Intensity.Core, 40), Link(SolidWorks, Intensity.Touched)))!.HoursComplete);
        Assert.False(Tree.UseOn(Cad.Id, Project(null, Link(Inventor, Intensity.Core, 40), Link(SolidWorks, Intensity.Regular)))!.HoursComplete);
    }

    [Fact]
    public void Unlisted_children_stay_out_of_their_parent()
    {
        var hidden = Skill("FreeCAD", Cad.Id) with { Prominence = Prominence.Unlisted };
        var tree = new SkillTree([Hardware, Cad, Inventor, SolidWorks, hidden]);

        Assert.Null(tree.UseOn(Cad.Id, Project(null, Link(hidden, Intensity.Core, 10))));
        Assert.NotNull(tree.UseOn(hidden.Id, Project(null, Link(hidden, Intensity.Core, 10))));
    }

    [Fact]
    public void An_engagement_uses_a_parent_through_its_child()
    {
        var engagement = new CareerEngagementDto(Guid.NewGuid(), EngagementKind.Employment, Guid.NewGuid(), "Org", new DateOnly(2020, 1, 1),
            null, null, null, null, [], [Link(SolidWorks, Intensity.Regular)]);

        Assert.Equal(Intensity.Regular, Tree.UseOn(Cad.Id, engagement)!.Intensity);
    }
}
