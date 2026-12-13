namespace LupiraWeb.Server.Data.Repositories;

/// <summary>The owner's published profile, flattened for the public résumé.</summary>
public sealed record OwnerInfo(
    Guid Id,
    string FullName,
    string? Tagline,
    string? Bio,
    string? Location,
    string? GithubUrl,
    string? LinkedInUrl,
    string? WebsiteUrl,
    string? Email,
    string? Phone);

public interface IMyInfoRepository
{
    Task<OwnerInfo?> GetAsync(CancellationToken ct);
}
