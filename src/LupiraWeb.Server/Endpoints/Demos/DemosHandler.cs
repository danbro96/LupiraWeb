using LupiraWeb.Server.Dependencies;
using LupiraWeb.Server.Endpoints.Demos.Dtos;
using Microsoft.AspNetCore.Http.HttpResults;

namespace LupiraWeb.Server.Endpoints.Demos;

public sealed class DemosHandler(IReadOnlyList<DependencyTarget> targets, DependencyReportCache cache)
{
    public Ok<List<DemoDto>> List()
    {
        var healthy = cache.Current().Dependencies
            .Where(d => d.Status == DependencyStatus.Healthy)
            .Select(d => d.Name)
            .ToHashSet();

        return TypedResults.Ok(targets
            .Select(t => new DemoDto { Kind = t.Demo, IsAvailable = healthy.Contains(t.Name) })
            .ToList());
    }
}
