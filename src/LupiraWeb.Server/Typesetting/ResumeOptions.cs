namespace LupiraWeb.Server.Typesetting;

internal sealed class ResumeOptions
{
    public const string SectionName = "Resume";

    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string TectonicPath { get; set; } = "tectonic";
    public int TimeoutSeconds { get; set; } = 60;
}
