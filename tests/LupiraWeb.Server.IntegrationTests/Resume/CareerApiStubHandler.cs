using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Integration.CareerApi.Dtos;

namespace LupiraWeb.Server.Tests.Resume;

/// <summary>
/// In-process stub for LupiraCareerApi. Replaces the typed client's network handler so the full path —
/// endpoint → handler → repository → <c>CareerApiClient</c> → auth handler → here — is exercised without a
/// live CareerApi or a database. Serves the same seeded data the old Marten seed produced, so the existing
/// integration assertions hold. Enums are emitted as numbers (web defaults), matching CareerApi's real output.
/// </summary>
internal sealed class CareerApiStubHandler : HttpMessageHandler
{
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);
    private static readonly DateOnly Start = new(2023, 1, 1);

    public static readonly Guid OwnerPrincipalId = Guid.Parse("90000000-0000-0000-0000-000000000001");
    public static readonly Guid OrganizationId = Guid.Parse("80000000-0000-0000-0000-000000000001");
    public static readonly Guid ParentSkillId = Guid.Parse("30000000-0000-0000-0000-000000000002");
    public static readonly Guid SqlSkillId = Guid.Parse("30000000-0000-0000-0000-000000000003");
    public static readonly Guid UnlistedSkillId = Guid.Parse("30000000-0000-0000-0000-000000000004");
    public static readonly Guid UnlistedEngagementId = Guid.Parse("10000000-0000-0000-0000-000000000002");
    public static readonly Guid StealthProjectId = Guid.Parse("20000000-0000-0000-0000-000000000002");
    public static readonly Guid UnlistedProjectId = Guid.Parse("20000000-0000-0000-0000-000000000003");
    public static readonly Guid HeroImageId = Guid.Parse("50000000-0000-0000-0000-000000000001");
    public const string ProjectSlug = "lupiraweb";
    public const string StealthProjectSlug = "stealth-tool";
    public const string UnlistedProjectSlug = "unlisted-sketch";
    public const string HeroImageUrl = "https://s3.test/lupira-career/media/x/hero.png?X-Amz-Signature=abc";
    public const string ThumbnailClipUrl = "https://s3.test/lupira-career/media/y/loop.mp4?X-Amz-Signature=def";

    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var segments = request.RequestUri!.AbsolutePath.Trim('/').Split('/');
        return Task.FromResult(Route(segments));
    }

    // The public, handle-addressed surface (/public/{handle}/…); the handle segment is ignored by the stub.
    private static HttpResponseMessage Route(string[] segments) => segments switch
    {
        ["livez"] => Empty(),
        ["public", _, "profile"] => Json(Profile),
        ["public", _, "engagements"] => Json(Engagements),
        ["public", _, "engagements", var id] => FindOr404(Engagements, e => e.Id.ToString() == id),
        ["public", _, "projects"] => Json(Projects),
        ["public", _, "projects", var id] => FindOr404(Projects, p => p.Id.ToString() == id),
        ["public", _, "projects", "by-slug", var slug] => FindOr404(Projects, p => p.Slug == slug),
        ["public", _, "skills"] => Json(new[] { Skill, ParentSkill, Sql, UnlistedSkill, Swedish }),
        ["public", _, "skills", var id, "maturity"] => MatchOr404(id, ResumeTestFactory.SeededSkillId, Maturity),
        ["public", _, "experience"] => Json(Experience),
        ["public", _, "media"] => Json(new[] { HeroImage, ThumbnailClip }),
        ["public", _, "media", var id] => MatchOr404(id, HeroImageId, HeroImage),
        ["public", _, "artifacts"] => Json(new[] { Repo }),
        _ => new HttpResponseMessage(HttpStatusCode.NotFound),
    };

    private static HttpResponseMessage MatchOr404<T>(string routeId, Guid seededId, T value) =>
        Guid.TryParse(routeId, out var id) && id == seededId
            ? Json(value)
            : new HttpResponseMessage(HttpStatusCode.NotFound);

    private static HttpResponseMessage FindOr404<T>(IEnumerable<T> values, Func<T, bool> match) =>
        values.FirstOrDefault(match) is { } value ? Json(value) : new HttpResponseMessage(HttpStatusCode.NotFound);

    private static HttpResponseMessage Empty() => new(HttpStatusCode.OK);

    private static HttpResponseMessage Json<T>(T value) =>
        new(HttpStatusCode.OK) { Content = JsonContent.Create(value, options: JsonOpts) };

    private static CareerProfileDto Profile =>
        new(OwnerPrincipalId, "Test User", "Tester", null, null,
            ResumeTestFactory.OwnerEmail, ResumeTestFactory.OwnerPhone, null, null, null);

    private static CareerSkillLinkDto Regular(Guid skillId) => new(skillId, Intensity.Regular);

    private static CareerEngagementDto Engagement => new(
        ResumeTestFactory.SeededEngagementId,
        EngagementKind.Employment,
        OrganizationId,
        "Strivo",
        Start,
        null,
        null,
        null,
        "Consultant",
        [new CareerTitleEpochDto(ResumeTestFactory.SeededTitleId, "Consultant", Start, null)],
        [Regular(ResumeTestFactory.SeededSkillId)]);

    private static CareerEngagementDto UnlistedEngagement => new(
        UnlistedEngagementId,
        EngagementKind.Employment,
        Guid.Parse("80000000-0000-0000-0000-000000000002"),
        "Stealth AB",
        new DateOnly(2021, 1, 1),
        new DateOnly(2022, 12, 31),
        null,
        null,
        "Engineer",
        [],
        [Regular(ResumeTestFactory.SeededSkillId)],
        Prominence.Unlisted);

    private static CareerEngagementDto[] Engagements => [Engagement, UnlistedEngagement];

    private static CareerProjectDto[] Projects => [Project, StealthProject, UnlistedProject];

    private static CareerProjectDto Project => new(
        ResumeTestFactory.SeededProjectId,
        ProjectKind.Professional,
        "LupiraWeb",
        ProjectSlug,
        null,
        "## Problem",
        null,
        ResumeTestFactory.SeededEngagementId,
        Start,
        null,
        null,
        ProjectStatus.Active,
        [new CareerSkillLinkDto(ResumeTestFactory.SeededSkillId, Intensity.Regular, 60), new CareerSkillLinkDto(SqlSkillId, Intensity.Core, 120)],
        [
            new CareerMilestoneDto(Guid.Parse("70000000-0000-0000-0000-000000000002"), new DateOnly(2026, 8, 1), "Public launch", null, Guid.Parse("50000000-0000-0000-0000-000000000099")),
            new CareerMilestoneDto(Guid.Parse("70000000-0000-0000-0000-000000000001"), new DateOnly(2026, 3, 1), "First prototype", "Static pages only", HeroImageId),
        ],
        [new CareerImpactDto("Revenue", "1.89 MSEK"), new CareerImpactDto("Orders", "40 per week")],
        Hours: 300,
        Role: ProjectRole.Lead,
        TeamSize: 4,
        Audience: ProjectAudience.Customers);

    private static CareerProjectDto StealthProject => new(
        StealthProjectId,
        ProjectKind.Professional,
        "Stealth tool",
        StealthProjectSlug,
        null,
        null,
        null,
        UnlistedEngagementId,
        new DateOnly(2021, 6, 1),
        null,
        null,
        ProjectStatus.Shipped,
        [Regular(ResumeTestFactory.SeededSkillId), Regular(SqlSkillId)],
        [],
        [],
        Prominence.Featured);

    private static CareerProjectDto UnlistedProject => new(
        UnlistedProjectId,
        ProjectKind.Personal,
        "Unlisted sketch",
        UnlistedProjectSlug,
        null,
        null,
        null,
        null,
        new DateOnly(2022, 1, 1),
        null,
        null,
        ProjectStatus.Shelved,
        [Regular(ResumeTestFactory.SeededSkillId), Regular(UnlistedSkillId)],
        [],
        [],
        Prominence.Unlisted);

    private static CareerMediaDto HeroImage => new(
        HeroImageId,
        HeroImageUrl,
        "image/png",
        1200,
        630,
        "The landing page",
        "Landing",
        false,
        [new CareerProjectLink(ResumeTestFactory.SeededProjectId, MediaRole.Hero)],
        []);

    private static CareerMediaDto ThumbnailClip => new(
        Guid.Parse("50000000-0000-0000-0000-000000000002"),
        ThumbnailClipUrl,
        "video/mp4",
        1280,
        720,
        "The landing page scrolling",
        null,
        false,
        [new CareerProjectLink(ResumeTestFactory.SeededProjectId, MediaRole.Thumbnail)],
        []);

    private static CareerArtifactDto Repo => new(
        Guid.Parse("60000000-0000-0000-0000-000000000001"),
        ArtifactKind.Repo,
        "https://github.com/danbro96/LupiraWeb",
        "Source",
        null,
        null,
        false,
        [ResumeTestFactory.SeededProjectId],
        [],
        []);

    private static CareerSkillDto Skill => new(
        ResumeTestFactory.SeededSkillId,
        "C#",
        SkillCategory.Language,
        [],
        ParentSkillId,
        false,
        Start,
        LupiraWeb.Server.Contracts.Maturity.Working);

    private static CareerSkillDto ParentSkill => new(
        ParentSkillId,
        "Software Development",
        SkillCategory.Domain,
        [],
        null,
        false,
        Start,
        LupiraWeb.Server.Contracts.Maturity.Fluent);

    private static CareerSkillDto Sql => new(
        SqlSkillId,
        "SQL",
        SkillCategory.Language,
        [],
        null,
        false,
        Start,
        LupiraWeb.Server.Contracts.Maturity.Fluent);

    private static CareerSkillDto Swedish => new(
        Guid.Parse("30000000-0000-0000-0000-0000000000a1"),
        "Swedish",
        SkillCategory.SpokenLanguage,
        [],
        null,
        false,
        Start,
        LupiraWeb.Server.Contracts.Maturity.Teaching);

    private static CareerSkillDto UnlistedSkill => new(
        UnlistedSkillId,
        "Secret sauce",
        SkillCategory.Other,
        [],
        null,
        false,
        Start,
        LupiraWeb.Server.Contracts.Maturity.Working,
        Prominence.Unlisted);

    private static CareerSkillMaturityDto Maturity => new(
        ResumeTestFactory.SeededSkillId,
        OwnerPrincipalId,
        LupiraWeb.Server.Contracts.Maturity.Working,
        [new CareerSkillMaturityPointDto(Start, LupiraWeb.Server.Contracts.Maturity.Working, "Learned")]);

    private static CareerExperienceItemDto[] Experience =>
    [
        new(ExperienceKind.Engagement, ResumeTestFactory.SeededEngagementId, "Strivo", Start, null,
            OrganizationId, "Strivo", null, [ResumeTestFactory.SeededSkillId]),
        new(ExperienceKind.Project, ResumeTestFactory.SeededProjectId, "LupiraWeb", Start, null,
            null, null, null, [ResumeTestFactory.SeededSkillId]),
        new(ExperienceKind.Engagement, UnlistedEngagementId, "Stealth AB", new DateOnly(2021, 1, 1), new DateOnly(2022, 12, 31),
            Guid.Parse("80000000-0000-0000-0000-000000000002"), "Stealth AB", null, [ResumeTestFactory.SeededSkillId]),
        new(ExperienceKind.Project, StealthProjectId, "Stealth tool", new DateOnly(2021, 6, 1), null,
            null, null, null, [ResumeTestFactory.SeededSkillId]),
        new(ExperienceKind.Project, UnlistedProjectId, "Unlisted sketch", new DateOnly(2022, 1, 1), null,
            null, null, null, [ResumeTestFactory.SeededSkillId]),
    ];
}
