using LupiraWeb.Server.Contracts;

namespace LupiraWeb.Server.Endpoints.Skills;

/// <summary>A skill's use on one project or engagement, its own link and its children's added up.</summary>
internal sealed record SkillUse(Intensity Intensity, int? Hours, bool HoursComplete, IReadOnlyList<Guid> Via);
