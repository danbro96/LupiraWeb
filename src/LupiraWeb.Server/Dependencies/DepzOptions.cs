namespace LupiraWeb.Server.Dependencies;

/// <summary>Binds <c>Depz</c> — the non-gating dependency probe (/depz). Blank
/// <see cref="ProbeKey"/> = /depz off; the poller always runs because demo availability reads it.</summary>
public sealed class DepzOptions
{
    public const string SectionName = "Depz";

    public string ProbeKey { get; set; } = "";
    public TimeSpan PollInterval { get; set; } = TimeSpan.FromSeconds(60);
    public TimeSpan StartupDelay { get; set; } = TimeSpan.FromSeconds(5);
    public TimeSpan ProbeTimeout { get; set; } = TimeSpan.FromSeconds(5);
}
