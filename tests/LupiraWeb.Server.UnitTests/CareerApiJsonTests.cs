using System.Text.Json;
using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Integration.CareerApi;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using Xunit;

namespace LupiraWeb.Server.Tests.Integration;

public class CareerApiJsonTests
{
    [Fact]
    public void Skill_prominence_reads_by_name_and_is_standard_when_missing()
    {
        var skills = JsonSerializer.Deserialize<List<CareerSkillDto>>("""
            [
              { "id": "30000000-0000-0000-0000-000000000001", "name": "C#", "category": "Language", "aliases": [], "retired": false, "currentMaturity": "Fluent", "prominence": "Featured" },
              { "id": "30000000-0000-0000-0000-000000000002", "name": "SQL", "category": "Language", "aliases": [], "retired": false, "currentMaturity": "Fluent" }
            ]
            """, CareerApiJson.Options);

        Assert.Equal([Prominence.Featured, Prominence.Standard], skills!.Select(s => s.Prominence));
    }

    [Fact]
    public void Project_prominence_reads_by_name_and_is_standard_when_missing()
    {
        var projects = JsonSerializer.Deserialize<List<CareerProjectDto>>("""
            [
              { "id": "20000000-0000-0000-0000-000000000001", "kind": "Personal", "title": "A", "slug": "a", "status": "Active", "skills": [], "prominence": "Unlisted" },
              { "id": "20000000-0000-0000-0000-000000000002", "kind": "Personal", "title": "B", "slug": "b", "status": "Active", "skills": [] }
            ]
            """, CareerApiJson.Options);

        Assert.Equal([Prominence.Unlisted, Prominence.Standard], projects!.Select(p => p.Prominence));
    }

    [Fact]
    public void Engagement_prominence_reads_by_name_and_is_standard_when_missing()
    {
        var engagements = JsonSerializer.Deserialize<List<CareerEngagementDto>>("""
            [
              { "id": "10000000-0000-0000-0000-000000000001", "kind": "Employment", "organizationId": "80000000-0000-0000-0000-000000000001", "start": "2024-09-02", "titles": [], "skills": [], "prominence": "Unlisted" },
              { "id": "10000000-0000-0000-0000-000000000002", "kind": "Employment", "organizationId": "80000000-0000-0000-0000-000000000001", "start": "2024-09-02", "titles": [], "skills": [] }
            ]
            """, CareerApiJson.Options);

        Assert.Equal([Prominence.Unlisted, Prominence.Standard], engagements!.Select(e => e.Prominence));
    }

    [Fact]
    public void Project_skill_links_read_intensity_by_name_with_optional_hours()
    {
        var projects = JsonSerializer.Deserialize<List<CareerProjectDto>>("""
            [
              { "id": "20000000-0000-0000-0000-000000000001", "kind": "Personal", "title": "A", "slug": "a", "status": "Active", "hours": 300,
                "skills": [
                  { "skillId": "30000000-0000-0000-0000-000000000001", "intensity": "Core", "hours": 120 },
                  { "skillId": "30000000-0000-0000-0000-000000000002", "intensity": "Touched" }
                ] }
            ]
            """, CareerApiJson.Options);

        var project = Assert.Single(projects!);
        Assert.Equal(300, project.Hours);
        Assert.Equal([(Intensity.Core, (int?)120), (Intensity.Touched, null)], project.Skills.Select(l => (l.Intensity, l.Hours)));
    }
}
