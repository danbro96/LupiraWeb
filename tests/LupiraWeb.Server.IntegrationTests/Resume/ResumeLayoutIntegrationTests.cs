using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Data.Repositories;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using LupiraWeb.Server.Typesetting;
using Microsoft.Extensions.Options;
using UglyToad.PdfPig;
using UglyToad.PdfPig.Content;
using Xunit;

namespace LupiraWeb.Server.Tests.Resume;

public class ResumeLayoutIntegrationTests
{
    private const double Cm = 72 / 2.54;
    private const double HighlightWidth = 8 * Cm;
    private const double MarginBottom = 1 * Cm;

    private static readonly string[] LongTitle = ["Tekniksprånget Intern", "Design Engineer", "Production Technician"];

    [Fact]
    public async Task A_resume_longer_than_a_page_continues_on_the_next_page()
    {
        var pages = await TypesetLongResume();
        var words = pages.SelectMany(p => p.GetWords()).Select(w => w.Text).ToHashSet();

        Assert.True(pages.Count > 1);
        Assert.Contains("EDUCATION", words);
        for (var job = 1; job <= 4; job++)
            Assert.Contains($"Job{job}Bullet8", words);
        Assert.Contains("Skill45", words);
    }

    [Fact]
    public async Task No_text_runs_past_the_bottom_margin()
    {
        var pages = await TypesetLongResume();

        foreach (var page in pages)
            Assert.All(page.Letters, l => Assert.True(l.BoundingBox.Bottom >= MarginBottom / 2,
                $"'{l.Value}' on page {page.Number} sits at y={l.BoundingBox.Bottom:F1}pt"));
    }

    [Fact]
    public async Task A_long_job_title_stays_out_of_the_highlight_bar()
    {
        var pages = await TypesetLongResume();
        var titleWords = LongTitle.SelectMany(t => t.Split(' ')).ToHashSet();

        var placed = pages.SelectMany(p => p.GetWords().Where(w => titleWords.Contains(w.Text)).Select(w => (Page: p, Word: w))).ToList();

        Assert.NotEmpty(placed);
        // preamble.tex is singlesided: the highlight bar is on the left of every page
        Assert.All(placed, x => Assert.True(x.Word.BoundingBox.Left >= HighlightWidth,
            $"'{x.Word.Text}' on page {x.Page.Number} spans x={x.Word.BoundingBox.Left:F1}..{x.Word.BoundingBox.Right:F1}pt"));
    }

    private static async Task<IReadOnlyList<Page>> TypesetLongResume()
    {
        var jobs = Enumerable.Range(1, 4).Select(LongJob).ToList();
        var school = Engagement(EngagementKind.Study, "KTH", ["Mechanical Engineering"], new DateOnly(2016, 8, 15));
        var projects = jobs.SelectMany((job, i) => Enumerable.Range(1, 8).Select(b => Bullet(job.Id, i + 1, b))).ToList();
        var parent = Skill("Software Development", null);
        var skills = Enumerable.Range(1, 45).Select(n => Skill($"Skill{n}", parent.Id)).Prepend(parent).ToList();

        var tex = ResumeTexWriter.Write(new ResumeSource(Owner, [.. jobs, school], projects, skills));
        var pdf = await new TectonicTypesetter(Options.Create(new ResumeOptions())).TypesetAsync(tex, CancellationToken.None);

        using var document = PdfDocument.Open(pdf);
        return document.GetPages().ToList();
    }

    private static readonly OwnerInfo Owner = new(
        Guid.NewGuid(), "Ada Lovelace", "Engines and numbers", null, "London",
        "https://github.com/ada", "https://www.linkedin.com/in/ada/", null, "ada@example.com", "+44 1");

    private static CareerEngagementDto LongJob(int n) =>
        Engagement(EngagementKind.Employment, $"Company {n} AB", n == 1 ? LongTitle : ["Engineer"], new DateOnly(2024 - n * 2, 1, 1),
            summary: string.Join(' ', Enumerable.Repeat("Designed, built and documented equipment in close contact with production.", 3)));

    private static CareerEngagementDto Engagement(
        EngagementKind kind, string org, string[] titles, DateOnly start, string? summary = null) =>
        new(Guid.NewGuid(), kind, Guid.NewGuid(), org, start, null, new Location(LocationKind.Office, "Stockholm", "Sweden"),
            summary, titles[^1], [.. titles.Select((t, i) => new CareerTitleEpochDto(Guid.NewGuid(), t, start.AddYears(i), null))], []);

    private static CareerProjectDto Bullet(Guid engagementId, int job, int bullet) =>
        new(Guid.NewGuid(), ProjectKind.Professional, $"P{job}-{bullet}", $"p{job}-{bullet}",
            $"Rebuilt the acceptance test bench with conveyors, sensors and stations, then handed it over Job{job}Bullet{bullet}",
            null, null, engagementId, new DateOnly(2000 + bullet, 1, 1), null, null, ProjectStatus.Shipped, [], [], []);

    private static CareerSkillDto Skill(string name, Guid? parent) =>
        new(Guid.NewGuid(), name, SkillCategory.Tool, [], parent, false, null, Maturity.Working);
}
