using System.Globalization;
using System.Text;
using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Integration.CareerApi;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Typesetting;

/// <summary>Writes the body of a résumé for <c>Template/my-resume.cls</c>; layout lives in the class, not here.</summary>
internal static class ResumeTexWriter
{
    public static string Write(ResumeSource s)
    {
        var engagements = s.Engagements.Where(e => e.Prominence != Prominence.Unlisted).ToList();
        var projects = s.Projects.Where(p => p.Prominence != Prominence.Unlisted).ToList();
        var skills = s.Skills.Where(k => k.Prominence != Prominence.Unlisted && !SpokenLanguages.Is(k)).ToList();

        var tex = new StringBuilder();
        tex.AppendLine(@"\input{preamble}");
        tex.AppendLine(@"\begin{document}");
        tex.AppendLine($@"\name{{{Text(s.Owner.FullName)}}}");
        tex.AppendLine($@"\tagline{{{Text(s.Owner.Tagline)}}}");
        tex.AppendLine(@"\photo[round]{photo.png}{\dimexpr \headerheight-\marginbottom/2}");
        tex.AppendLine(@"\makeheader");

        tex.AppendLine(@"\highlightbar{");
        WriteContact(tex, s);
        WriteSkills(tex, skills);
        WriteLanguages(tex, SpokenLanguages.From(s.Skills));
        tex.AppendLine();
        tex.AppendLine(@"\section{References}");
        tex.AppendLine(@"\simpleskill{Available upon request}");
        tex.AppendLine("}");

        tex.AppendLine(@"\mainbar{");
        var byKind = engagements.OrderByDescending(e => e.Start).ToLookup(e => e.Kind);
        WriteJobs(tex, @"\faGears", "Work history", byKind[EngagementKind.Employment], projects);
        WriteJobs(tex, @"\faCode", "Projects",
            byKind[EngagementKind.Hobby].Concat(byKind[EngagementKind.OpenSource]).OrderByDescending(e => e.Start),
            projects, projects.Where(p => p.EngagementId is null).OrderByDescending(p => p.Start).ToList());
        WriteJobs(tex, @"\faHeart", "Volunteering", byKind[EngagementKind.Volunteer], projects);
        WriteJobs(tex, @"\faMortarBoard", "Education", byKind[EngagementKind.Study], projects);
        tex.AppendLine("}");

        tex.AppendLine(@"\makebody");
        tex.AppendLine(@"\end{document}");
        return tex.ToString();
    }

    private static void WriteContact(StringBuilder tex, ResumeSource s)
    {
        tex.AppendLine(@"\section{Contact}");
        if (Present(s.Owner.Email)) tex.AppendLine($@"\email{{{Text(s.Owner.Email)}}}");
        if (Present(s.Owner.Phone)) tex.AppendLine($@"\phone{{{Text(s.Owner.Phone)}}}");
        if (Present(s.Owner.Location)) tex.AppendLine($@"\location{{{Text(s.Owner.Location)}}}");
        if (Present(s.Owner.LinkedInUrl))
            tex.AppendLine($@"\linkedin{{{Text(s.Owner.FullName)}}}{{{Url(s.Owner.LinkedInUrl!)}}}");
        if (Present(s.Owner.GithubUrl))
            tex.AppendLine($@"\github{{@{Text(LastPathSegment(s.Owner.GithubUrl!))}}}{{{Url(s.Owner.GithubUrl!)}}}");
        if (Present(s.Owner.WebsiteUrl))
            tex.AppendLine($@"\homepage{{{Text(new Uri(s.Owner.WebsiteUrl!).Host)}}}{{{Url(s.Owner.WebsiteUrl!)}}}");
    }

    private static void WriteLanguages(StringBuilder tex, IReadOnlyList<CareerSkillDto> languages)
    {
        if (languages.Count == 0) return;

        tex.AppendLine(@"\section{Languages}");
        var spoken = languages.Select(l => $"{Text(l.Name)} ({SpokenLanguageLevel.Label(l.CurrentMaturity).ToLowerInvariant()})");
        tex.AppendLine($@"\simpleskill{{{string.Join(", ", spoken)}}}");
    }

    // Roots with children are the résumé's skill groups; their grandchildren are listed as detail.
    private static void WriteSkills(StringBuilder tex, IReadOnlyList<CareerSkillDto> skills)
    {
        if (skills.Count == 0) return;

        var ids = skills.Select(k => k.Id).ToHashSet();
        var children = skills.Where(k => k.ParentSkillId is Guid p && ids.Contains(p)).ToLookup(k => k.ParentSkillId!.Value);
        var roots = skills.Where(k => k.ParentSkillId is not Guid p || !ids.Contains(p)).ToList();

        var groups = roots.Where(r => children.Contains(r.Id))
            .OrderBy(r => r.Name, StringComparer.CurrentCultureIgnoreCase)
            .Select(r => (Label: r.Name, Rows: (IEnumerable<CareerSkillDto>) children[r.Id]))
            .Concat(roots.Where(r => !children.Contains(r.Id))
                .GroupBy(r => r.Category)
                .OrderBy(g => g.Key)
                .Select(g => (Label: CategoryLabel(g.Key), Rows: (IEnumerable<CareerSkillDto>) g)));

        tex.AppendLine();
        tex.AppendLine(@"\section{Skills}");
        foreach (var (label, rows) in groups)
        {
            tex.AppendLine(@"\vspace{0.5em}");
            tex.AppendLine($@"\skillsection{{{Text(label)}}}");
            foreach (var skill in rows
                .OrderByDescending(k => k.Prominence == Prominence.Featured)
                .ThenByDescending(k => k.CurrentMaturity)
                .ThenBy(k => k.Name, StringComparer.CurrentCultureIgnoreCase))
            {
                tex.AppendLine($@"\skill{{{Text(skill.Name)}}}{{{Dots(skill.CurrentMaturity)}}}");
                var details = children[skill.Id].Select(d => d.Name).Order(StringComparer.CurrentCultureIgnoreCase).ToList();
                if (details.Count > 0)
                    tex.AppendLine($@"({Text(string.Join(", ", details))}) \vspace{{0.25em}} \par");
            }
        }
        tex.AppendLine(@"\bigskip");
    }

    private static void WriteJobs(
        StringBuilder tex, string icon, string title, IEnumerable<CareerEngagementDto> engagements,
        IReadOnlyList<CareerProjectDto> projects, IReadOnlyList<CareerProjectDto>? samples = null)
    {
        var jobs = engagements.ToList();
        samples ??= [];
        if (jobs.Count == 0 && samples.Count == 0) return;

        tex.AppendLine($@"\section[{icon}]{{{title}}}");
        foreach (var e in jobs)
        {
            var place = e.Location?.City is { Length: > 0 } city ? $"{e.OrganizationName}, {city}" : e.OrganizationName;
            var role = Role(e);
            var bullets = projects.Where(p => p.EngagementId == e.Id).OrderByDescending(p => p.Start).ToList();

            tex.AppendLine($@"\job{{{Range(e.Start, e.End)}}}{{{Text(place)}}}{{{role}}}{{");
            if (Present(e.Summary) || bullets.Count > 0) tex.AppendLine(@"\vspace{0.5em}");
            if (Present(e.Summary)) tex.AppendLine(Text(e.Summary));
            if (bullets.Count > 0)
            {
                tex.AppendLine(@"\begin{itemize}");
                foreach (var p in bullets) tex.AppendLine($@"\item {Text(p.Description ?? p.Title)}");
                tex.AppendLine(@"\end{itemize}");
            }
            tex.AppendLine("}");
        }

        foreach (var p in samples)
            tex.AppendLine($@"\worksample{{{(p.Start is DateOnly start ? Range(start, p.End, ongoing: p.Status == ProjectStatus.Active) : "")}}}{{{Text(p.Title)}}}{{{Text(p.Description)}}}");
    }

    private static string Role(CareerEngagementDto e)
    {
        var titles = e.Titles.OrderBy(t => t.From).Select(t => Text(t.Text)).Where(t => t.Length > 0).ToList();
        return titles.Count == 0 ? Text(e.CurrentTitle) : string.Join(@" $\rightarrow$ ", titles);
    }

    private static string Range(DateOnly start, DateOnly? end, bool ongoing = true) =>
        end is DateOnly e ? $"{Month(start)} - {Month(e)}" : ongoing ? $"{Month(start)} - present" : Month(start);

    private static string Month(DateOnly d) => d.ToString("yyyy/MM", CultureInfo.InvariantCulture);

    private static int Dots(Maturity m) => m switch
    {
        Maturity.Aware => 1,
        Maturity.Working => 2,
        Maturity.Fluent => 3,
        Maturity.Expert => 4,
        Maturity.Teaching => 5,
        _ => 0,
    };

    private static string CategoryLabel(SkillCategory c) => c switch
    {
        SkillCategory.Language => "Programming languages",
        SkillCategory.Framework => "Frameworks",
        SkillCategory.Tool => "Tools",
        SkillCategory.Platform => "Platforms",
        SkillCategory.Method => "Methods",
        SkillCategory.Domain => "Domains",
        _ => "Other",
    };

    private static bool Present(string? value) => !string.IsNullOrWhiteSpace(value);

    private static string LastPathSegment(string url) => new Uri(url).AbsolutePath.Trim('/').Split('/')[^1];

    private static string Text(string? value)
    {
        if (string.IsNullOrEmpty(value)) return "";

        var escaped = new StringBuilder(value.Length);
        foreach (var c in value.ReplaceLineEndings("\n").Trim())
        {
            escaped.Append(c switch
            {
                '\\' => @"\textbackslash{}",
                '{' => @"\{",
                '}' => @"\}",
                '$' => @"\$",
                '&' => @"\&",
                '#' => @"\#",
                '%' => @"\%",
                '_' => @"\_",
                '~' => @"\textasciitilde{}",
                '^' => @"\textasciicircum{}",
                _ => c.ToString(),
            });
        }
        return escaped.ToString().Replace("\n\n", @"\par ").Replace('\n', ' ');
    }

    private static string Url(string url) =>
        url.Replace(@"\", "").Replace("{", "").Replace("}", "").Replace("%", @"\%").Replace("#", @"\#");
}
