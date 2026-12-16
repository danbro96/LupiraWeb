namespace LupiraWeb.Server.Endpoints.Skills.Dtos;

public sealed class SkillUsageDto
{
    /// <summary>Estimated hours across listed projects; null when none are recorded.</summary>
    public required int? Hours { get; set; }

    /// <summary>True when every Core and Regular project link carries hours, so the total is not a lower bound.</summary>
    public required bool HoursComplete { get; set; }

    public required int CoreProjects { get; set; }

    public required DateOnly? FirstUsed { get; set; }

    public required DateOnly? LastUsed { get; set; }

    public required bool Current { get; set; }
}
