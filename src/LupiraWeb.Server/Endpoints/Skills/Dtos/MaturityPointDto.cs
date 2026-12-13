using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Skills.Dtos;

public sealed class MaturityPointDto
{
    public required DateOnly OccurredOn { get; set; }
    public required Maturity Maturity { get; set; }
    public string? Reason { get; set; }
}
