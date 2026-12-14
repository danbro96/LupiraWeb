namespace LupiraWeb.Server.Endpoints.Skills;

public static class SkillsEndpoints
{
    public static IEndpointRouteBuilder MapSkillsEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/skills").WithTags("Skills");

        group.MapGet("/",
                (SkillsHandler handler, CancellationToken ct) => handler.ListAsync(ct))
            .WithName("ListSkills");

        group.MapGet("/{slug}",
                (string slug, SkillsHandler handler, CancellationToken ct) => handler.GetAsync(slug, ct))
            .WithName("GetSkill");

        return app;
    }
}
