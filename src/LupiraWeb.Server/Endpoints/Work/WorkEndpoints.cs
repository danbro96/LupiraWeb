namespace LupiraWeb.Server.Endpoints.Work;

public static class WorkEndpoints
{
    public static IEndpointRouteBuilder MapWorkEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/work").WithTags("Work");

        group.MapGet("/",
                (WorkHandler handler, CancellationToken ct) => handler.ListAsync(ct))
            .WithName("ListWork");

        group.MapGet("/{slug}",
                (string slug, WorkHandler handler, CancellationToken ct) => handler.GetAsync(slug, ct))
            .WithName("GetWork");

        return app;
    }
}
