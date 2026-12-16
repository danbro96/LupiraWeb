namespace LupiraWeb.Server.Endpoints.Work.Dtos;

public sealed class WorkMilestoneDto
{
    public required DateOnly On { get; set; }
    public required string Title { get; set; }
    public required string? Note { get; set; }
    public required WorkMediaDto? Media { get; set; }
}
