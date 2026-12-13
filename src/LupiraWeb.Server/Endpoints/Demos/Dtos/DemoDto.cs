namespace LupiraWeb.Server.Endpoints.Demos.Dtos;

public sealed class DemoDto
{
    public required DemoKind Kind { get; set; }

    /// <summary>The demo's backend answered its last probe; probes run every minute.</summary>
    public required bool IsAvailable { get; set; }
}
