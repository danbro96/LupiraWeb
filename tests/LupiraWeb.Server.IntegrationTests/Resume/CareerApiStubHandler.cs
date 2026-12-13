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
    public static readonly Guid HeroImageId = Guid.Parse("50000000-0000-0000-0000-000000000001");
    public const string ProjectSlug = "lupiraweb";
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
        ["public", _, "engagements"] => Json(new[] { Engagement }),
        ["public", _, "engagements", var id] => MatchOr404(id, ResumeTestFactory.SeededEngagementId, Engagement),
        ["public", _, "projects"] => Json(new[] { Project }),
        ["public", _, "projects", var id] => MatchOr404(id, ResumeTestFactory.SeededProjectId, Project),
        ["public", _, "projects", "by-slug", var slug] => slug == ProjectSlug ? Json(Project) : new HttpResponseMessage(HttpStatusCode.NotFound),
        ["public", _, "skills"] => Json(new[] { Skill, ParentSkill }),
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

    private static HttpResponseMessage Empty() => new(HttpStatusCode.OK);

    private static HttpResponseMessage Json<T>(T value) =>
        new(HttpStatusCode.OK) { Content = JsonContent.Create(value, options: JsonOpts) };

    private static CareerProfileDto Profile =>
        new(OwnerPrincipalId, "Test User", "Tester", null, null,
            ResumeTestFactory.OwnerEmail, ResumeTestFactory.OwnerPhone, null, null, null);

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
        [ResumeTestFactory.SeededSkillId]);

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
        [ResumeTestFactory.SeededSkillId]);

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
    ];
}
