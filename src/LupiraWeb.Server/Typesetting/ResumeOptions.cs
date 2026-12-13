namespace LupiraWeb.Server.Typesetting;

internal sealed class ResumeOptions
{
    public const string SectionName = "Resume";

    public string TectonicPath { get; set; } = "tectonic";
    public int TimeoutSeconds { get; set; } = 60;
}
