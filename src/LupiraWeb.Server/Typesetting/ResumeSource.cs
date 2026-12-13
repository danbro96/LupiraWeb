using LupiraWeb.Server.Data.Repositories;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Typesetting;

internal sealed record ResumeSource(
    OwnerInfo Owner,
    string? Email,
    string? Phone,
    IReadOnlyList<CareerEngagementDto> Engagements,
    IReadOnlyList<CareerProjectDto> Projects,
    IReadOnlyList<CareerSkillDto> Skills);
