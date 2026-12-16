using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Endpoints.Resume.Dtos;

public sealed class Engagement
{
    public required Guid Id { get; set; }
    public required EngagementKind Kind { get; set; }
    public required string Institution { get; set; }
    public required string? Title { get; set; }
    public required IReadOnlyList<TitleEpochDto> Titles { get; set; }
    public required DateOnly Start { get; set; }
    public required DateOnly? End { get; set; }
    public required string? Summary { get; set; }
    public required Location? Location { get; set; }
    public required IReadOnlyList<Skill> Skills { get; set; }
    public required IReadOnlyList<Project> Projects { get; set; }

    public static Engagement From(
        CareerEngagementDto e,
        IEnumerable<Skill> skills,
        IEnumerable<Project> projects) => new()
        {
            Id = e.Id,
            Kind = e.Kind,
            Institution = e.OrganizationName ?? "",
            Title = e.CurrentTitle,
            Titles = e.Titles.Select(t => new TitleEpochDto
            {
                TitleId = t.TitleId,
                Text = t.Text,
                From = t.From,
                To = t.To,
            }).ToList(),
            Start = e.Start,
            End = e.End,
            Summary = e.Summary,
            Location = e.Location,
            Skills = skills.ToList(),
            Projects = projects.ToList(),
        };
}

public sealed class TitleEpochDto
{
    public required Guid TitleId { get; set; }
    public required string Text { get; set; }
    public required DateOnly From { get; set; }
    public required DateOnly? To { get; set; }
}
