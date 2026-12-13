namespace LupiraWeb.Server.Endpoints.Demos;

public static class DemosEndpoints
{
    public static IEndpointRouteBuilder MapDemosEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/demos", (DemosHandler handler) => handler.List())
            .WithTags("Demos")
            .WithName("ListDemos");

        return app;
    }
}
