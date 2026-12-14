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
              { "id": "20000000-0000-0000-0000-000000000001", "kind": "Personal", "title": "A", "slug": "a", "status": "Active", "skillIds": [], "prominence": "Unlisted" },
              { "id": "20000000-0000-0000-0000-000000000002", "kind": "Personal", "title": "B", "slug": "b", "status": "Active", "skillIds": [] }
            ]
            """, CareerApiJson.Options);

        Assert.Equal([Prominence.Unlisted, Prominence.Standard], projects!.Select(p => p.Prominence));
    }

    [Fact]
    public void Engagement_prominence_reads_by_name_and_is_standard_when_missing()
    {
        var engagements = JsonSerializer.Deserialize<List<CareerEngagementDto>>("""
            [
              { "id": "10000000-0000-0000-0000-000000000001", "kind": "Employment", "organizationId": "80000000-0000-0000-0000-000000000001", "start": "2024-09-02", "titles": [], "skillIds": [], "prominence": "Unlisted" },
              { "id": "10000000-0000-0000-0000-000000000002", "kind": "Employment", "organizationId": "80000000-0000-0000-0000-000000000001", "start": "2024-09-02", "titles": [], "skillIds": [] }
            ]
            """, CareerApiJson.Options);

        Assert.Equal([Prominence.Unlisted, Prominence.Standard], engagements!.Select(e => e.Prominence));
    }
}
