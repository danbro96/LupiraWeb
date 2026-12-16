using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Data.Repositories;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using LupiraWeb.Server.Typesetting;
using Xunit;

namespace LupiraWeb.Server.Tests.Typesetting;

public class ResumeTexWriterTests
{
    private static readonly OwnerInfo Owner = new(
        Guid.NewGuid(), "Ada Lovelace", "Engines and numbers", null, "London",
        "https://github.com/ada", "https://www.linkedin.com/in/ada/", null, "ada@example.com", "+44 1");

    private static string Write(
        IReadOnlyList<CareerEngagementDto>? engagements = null,
        IReadOnlyList<CareerProjectDto>? projects = null,
        IReadOnlyList<CareerSkillDto>? skills = null,
        OwnerInfo? owner = null) =>
        ResumeTexWriter.Write(new ResumeSource(
            owner ?? Owner, engagements ?? [], projects ?? [], skills ?? []));

    private static CareerEngagementDto Engagement(
        EngagementKind kind, string org, string title, DateOnly start, DateOnly? end = null,
        string? city = null, string? summary = null, Guid? id = null) =>
        new(id ?? Guid.NewGuid(), kind, Guid.NewGuid(), org, start, end,
            city is null ? null : new Location(LocationKind.Office, city, "Sweden"), summary, title,
            [new CareerTitleEpochDto(Guid.NewGuid(), title, start, end)], []);

    private static CareerProjectDto Project(
        string title, string? description = null, Guid? engagementId = null, DateOnly? start = null,
        ProjectStatus status = ProjectStatus.Active) =>
        new(Guid.NewGuid(), ProjectKind.Professional, title, title.ToLowerInvariant(), description, null, null, engagementId, start, null,
            null, status, [], [], []);

    private static CareerSkillDto Skill(
        string name, Maturity maturity = Maturity.Working, Guid? parent = null, Guid? id = null,
        SkillCategory category = SkillCategory.Tool) =>
        new(id ?? Guid.NewGuid(), name, category, [], parent, false, null, maturity);

    [Fact]
    public void Escapes_latex_special_characters_in_data()
    {
        var tex = Write(owner: Owner with { FullName = @"R&D #1 100% $5 a_b ~ ^ \ {x}" });

        Assert.Contains(
            @"\name{R\&D \#1 100\% \$5 a\_b \textasciitilde{} \textasciicircum{} \textbackslash{} \{x\}}", tex);
    }

    [Fact]
    public void Contact_lists_only_the_fields_that_are_present()
    {
        var tex = Write(owner: Owner with { LinkedInUrl = null });

        Assert.Contains(@"\email{ada@example.com}", tex);
        Assert.Contains(@"\phone{+44 1}", tex);
        Assert.Contains(@"\location{London}", tex);
        Assert.Contains(@"\github{@ada}{https://github.com/ada}", tex);
        Assert.DoesNotContain(@"\linkedin", tex);
        Assert.DoesNotContain(@"\homepage", tex);
    }

    [Fact]
    public void Employment_is_a_job_with_its_projects_as_bullets()
    {
        var job = Engagement(EngagementKind.Employment, "RapAdd MFG AB", "Founder & CTO", new DateOnly(2022, 4, 25),
            city: "Stockholm", summary: "Lead of the R&D team.");

        var tex = Write([job], [Project("Plate changer", "Built the plate changer.", job.Id)]);

        Assert.Contains(@"\section[\faGears]{Work history}", tex);
        Assert.Contains(@"\job{2022/04 - present}{RapAdd MFG AB, Stockholm}{Founder \& CTO}", tex);
        Assert.Contains(@"Lead of the R\&D team.", tex);
        Assert.Contains(@"\item Built the plate changer.", tex);
    }

    [Fact]
    public void Ended_engagement_shows_its_date_range()
    {
        var tex = Write([Engagement(EngagementKind.Employment, "Firefly AB", "Design Engineer",
            new DateOnly(2016, 2, 15), new DateOnly(2021, 4, 14))]);

        Assert.Contains(@"\job{2016/02 - 2021/04}{Firefly AB}{Design Engineer}", tex);
    }

    [Fact]
    public void Job_shows_the_title_progression_in_order()
    {
        var firefly = Engagement(EngagementKind.Employment, "Firefly AB", "Production Technician",
            new DateOnly(2016, 2, 15), new DateOnly(2022, 3, 31)) with
        {
            Titles =
            [
                new CareerTitleEpochDto(Guid.NewGuid(), "Production Technician", new DateOnly(2021, 4, 15), null),
                new CareerTitleEpochDto(Guid.NewGuid(), "Design Engineer", new DateOnly(2017, 8, 16), new DateOnly(2021, 4, 14)),
                new CareerTitleEpochDto(Guid.NewGuid(), "Intern", new DateOnly(2016, 2, 15), new DateOnly(2017, 8, 15)),
            ],
        };

        var tex = Write([firefly]);

        Assert.Contains(@"{Intern $\rightarrow$ Design Engineer $\rightarrow$ Production Technician}", tex);
    }

    [Fact]
    public void Study_goes_under_education_and_empty_sections_are_omitted()
    {
        var tex = Write([Engagement(EngagementKind.Study, "KTH", "Mechanical Engineering", new DateOnly(2016, 8, 1),
            new DateOnly(2018, 6, 2))]);

        Assert.Contains(@"\section[\faMortarBoard]{Education}", tex);
        Assert.Contains(@"\job{2016/08 - 2018/06}{KTH}{Mechanical Engineering}", tex);
        Assert.DoesNotContain("Work history", tex);
        Assert.DoesNotContain("{Projects}", tex);
    }

    [Fact]
    public void Hobby_engagements_and_standalone_projects_go_under_projects()
    {
        var hobby = Engagement(EngagementKind.Hobby, "Lupira", "Self-hosted family platform", new DateOnly(2024, 1, 1));

        var tex = Write([hobby], [Project("Mlemmel", "Voron/VzBot hybrid printer.", start: new DateOnly(2025, 5, 1))]);

        Assert.Contains(@"\section[\faCode]{Projects}", tex);
        Assert.Contains(@"\job{2024/01 - present}{Lupira}{Self-hosted family platform}", tex);
        Assert.Contains(@"\worksample{2025/05 - present}{Mlemmel}{Voron/VzBot hybrid printer.}", tex);
    }

    [Fact]
    public void A_project_that_is_not_active_and_has_no_end_shows_only_its_start()
    {
        var tex = Write(projects: [Project("Bench", "Test bench.", start: new DateOnly(2021, 4, 1), status: ProjectStatus.Archived)]);

        Assert.Contains(@"\worksample{2021/04}{Bench}{Test bench.}", tex);
    }

    [Fact]
    public void Skills_group_under_their_root_with_maturity_dots_and_details()
    {
        var hardware = Guid.NewGuid();
        var cad = Guid.NewGuid();

        var tex = Write(skills:
        [
            Skill("Hardware Dev", id: hardware),
            Skill("CAD", Maturity.Teaching, hardware, cad),
            Skill("SolidWorks", parent: cad),
            Skill("Autodesk Inventor", parent: cad),
            Skill("PLC", Maturity.Fluent, hardware),
        ]);

        Assert.Contains(@"\skillsection{Hardware Dev}", tex);
        Assert.Contains(@"\skill{CAD}{5}", tex);
        Assert.Contains("(Autodesk Inventor, SolidWorks)", tex);
        Assert.Contains(@"\skill{PLC}{3}", tex);
        Assert.True(tex.IndexOf(@"\skill{CAD}", StringComparison.Ordinal) < tex.IndexOf(@"\skill{PLC}", StringComparison.Ordinal));
        Assert.DoesNotContain(@"\skill{Hardware Dev}", tex);
    }

    [Fact]
    public void Ungrouped_skills_fall_under_their_category()
    {
        var tex = Write(skills: [Skill("Python", Maturity.Expert, category: SkillCategory.Language)]);

        Assert.Contains(@"\skillsection{Programming languages}", tex);
        Assert.Contains(@"\skill{Python}{4}", tex);
    }

    [Fact]
    public void Spoken_languages_are_a_section_of_their_own_with_the_level_in_words()
    {
        var group = Guid.NewGuid();
        var tex = Write(skills:
        [
            Skill("Spoken Languages", Maturity.Teaching, id: group, category: SkillCategory.SpokenLanguage),
            Skill("English", Maturity.Fluent, group, category: SkillCategory.SpokenLanguage) with { FirstLearnedOn = new DateOnly(2003, 8, 1) },
            Skill("Swedish", Maturity.Teaching, group, category: SkillCategory.SpokenLanguage) with { FirstLearnedOn = new DateOnly(1996, 5, 1) },
        ]);

        Assert.Contains(@"\section{Languages}", tex);
        Assert.Contains(@"\simpleskill{Swedish (native), English (fluent)}", tex);
        Assert.DoesNotContain(@"\skill{Swedish}", tex);
        Assert.DoesNotContain(@"\skillsection{Spoken Languages}", tex);
    }

    [Fact]
    public void Featured_skills_lead_their_group()
    {
        var tex = Write(skills:
        [
            Skill("Python", Maturity.Expert, category: SkillCategory.Language),
            Skill("Rust", category: SkillCategory.Language) with { Prominence = Prominence.Featured },
        ]);

        Assert.True(tex.IndexOf(@"\skill{Rust}", StringComparison.Ordinal) < tex.IndexOf(@"\skill{Python}", StringComparison.Ordinal));
    }

    [Fact]
    public void Unlisted_skills_are_left_out()
    {
        var tex = Write(skills: [Skill("Python"), Skill("Cobol") with { Prominence = Prominence.Unlisted }]);

        Assert.Contains(@"\skill{Python}", tex);
        Assert.DoesNotContain("Cobol", tex);
    }

    [Fact]
    public void Unlisted_engagements_are_left_out_with_their_projects()
    {
        var hidden = Engagement(EngagementKind.Employment, "Stealth AB", "Engineer", new DateOnly(2020, 1, 1)) with
        {
            Prominence = Prominence.Unlisted,
        };

        var tex = Write([hidden], [Project("Tool", "Built the stealth tool.", hidden.Id)]);

        Assert.DoesNotContain("Stealth AB", tex);
        Assert.DoesNotContain("stealth tool", tex);
        Assert.DoesNotContain("Work history", tex);
    }

    [Fact]
    public void Unlisted_projects_are_left_out()
    {
        var job = Engagement(EngagementKind.Employment, "Strivo AB", "System Developer", new DateOnly(2024, 9, 2));

        var tex = Write([job],
        [
            Project("Portal", "Built the portal.", job.Id),
            Project("Hidden", "Built the hidden thing.", job.Id) with { Prominence = Prominence.Unlisted },
            Project("Sketch", "A sketch.", start: new DateOnly(2025, 1, 1)) with { Prominence = Prominence.Unlisted },
        ]);

        Assert.Contains(@"\item Built the portal.", tex);
        Assert.DoesNotContain("hidden thing", tex);
        Assert.DoesNotContain("Sketch", tex);
    }

    [Fact]
    public void Sidebar_sections_start_on_a_new_paragraph()
    {
        var tex = Write(skills: [Skill("Python")]).ReplaceLineEndings("\n");

        Assert.Contains("\n\n\\section{Skills}", tex);
        Assert.Contains("\n\n\\section{References}", tex);
    }

    [Fact]
    public void Blank_lines_in_text_become_paragraphs()
    {
        var job = Engagement(EngagementKind.Employment, "Strivo AB", "System Developer", new DateOnly(2024, 9, 2),
            summary: "First.\n\nSecond\nline.");

        Assert.Contains(@"First.\par Second line.", Write([job]));
    }
}
