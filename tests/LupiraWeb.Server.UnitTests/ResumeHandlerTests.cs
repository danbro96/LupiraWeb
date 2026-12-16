using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Data.Repositories;
using LupiraWeb.Server.Endpoints.Resume;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using Microsoft.AspNetCore.Http.HttpResults;
using NSubstitute;
using Xunit;
using Dtos = LupiraWeb.Server.Endpoints.Resume.Dtos;

namespace LupiraWeb.Server.Tests.Resume;

public class ResumeHandlerTests
{
    private static ResumeHandler CreateHandler(
        IMyInfoRepository? myInfoRepository = null,
        IEngagementRepository? engagementRepository = null,
        IProjectRepository? projectRepository = null,
        ISkillRepository? skillRepository = null) =>
        new(
            myInfoRepository ?? Substitute.For<IMyInfoRepository>(),
            engagementRepository ?? Substitute.For<IEngagementRepository>(),
            projectRepository ?? Substitute.For<IProjectRepository>(),
            skillRepository ?? StubSkillRepo());

    private static IEngagementRepository StubEngagementRepo(IReadOnlyList<CareerEngagementDto> list)
    {
        var repo = Substitute.For<IEngagementRepository>();
        repo.ListAsync(Arg.Any<CancellationToken>()).Returns(list);
        return repo;
    }

    private static IProjectRepository StubProjectRepo(IReadOnlyList<CareerProjectDto> list)
    {
        var repo = Substitute.For<IProjectRepository>();
        repo.ListAsync(Arg.Any<CancellationToken>()).Returns(list);
        return repo;
    }

    private static ISkillRepository StubSkillRepo(params CareerSkillDto[] list)
    {
        var repo = Substitute.For<ISkillRepository>();
        repo.ListAsync(Arg.Any<CancellationToken>()).Returns(list);
        return repo;
    }

    private static CareerProjectDto Project(string title, Guid? engagementId, Prominence prominence = Prominence.Standard, params Guid[] skillIds) => new(
        Guid.NewGuid(),
        ProjectKind.Professional,
        title,
        title.ToLowerInvariant(),
        null,
        null,
        null,
        engagementId,
        new DateOnly(2024, 1, 1),
        null,
        null,
        ProjectStatus.Active,
        [.. skillIds.Select(id => new CareerSkillLinkDto(id, Intensity.Regular))],
        [],
        [],
        prominence);

    private static CareerEngagementDto Engagement(Guid id) => new(
        id,
        EngagementKind.Employment,
        Guid.NewGuid(),
        "Strivo",
        new DateOnly(2023, 1, 1),
        null,
        null,
        null,
        "Consultant",
        [new CareerTitleEpochDto(Guid.NewGuid(), "Consultant", new DateOnly(2023, 1, 1), null)],
        []);

    [Fact]
    public async Task GetMeAsync_returns_NotFound_when_repository_is_empty()
    {
        var myInfoRepository = Substitute.For<IMyInfoRepository>();
        myInfoRepository.GetAsync(Arg.Any<CancellationToken>()).Returns((OwnerInfo?) null);
        var handler = CreateHandler(myInfoRepository: myInfoRepository);

        var result = await handler.GetMeAsync(CancellationToken.None);

        Assert.IsType<NotFound>(result.Result);
    }

    [Fact]
    public async Task GetMeAsync_returns_Ok_with_dto_when_present()
    {
        var myInfoRepository = Substitute.For<IMyInfoRepository>();
        myInfoRepository.GetAsync(Arg.Any<CancellationToken>()).Returns(new OwnerInfo(
            Guid.NewGuid(),
            "Daniel Broström",
            null, null, null, null, null, null,
            "owner@example.test", "+46 70 000 00 00"));
        var handler = CreateHandler(myInfoRepository: myInfoRepository);

        var result = await handler.GetMeAsync(CancellationToken.None);

        var ok = Assert.IsType<Ok<Dtos.MyInfo>>(result.Result);
        Assert.Equal("Daniel Broström", ok.Value!.FullName);
        Assert.Equal("owner@example.test", ok.Value.Email);
        Assert.Equal("+46 70 000 00 00", ok.Value.Phone);
    }

    [Fact]
    public async Task GetEngagementsAsync_returns_mapped_list()
    {
        var handler = CreateHandler(engagementRepository: StubEngagementRepo([Engagement(Guid.NewGuid())]));

        var result = await handler.GetEngagementsAsync(CancellationToken.None);

        Assert.Single(result.Value!);
        Assert.Equal("Strivo", result.Value![0].Institution);
        Assert.Equal("Consultant", result.Value[0].Title);
    }

    [Fact]
    public async Task GetEngagementAsync_returns_NotFound_when_missing()
    {
        var repo = Substitute.For<IEngagementRepository>();
        repo.GetAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>()).Returns((CareerEngagementDto?) null);
        var handler = CreateHandler(engagementRepository: repo);

        var result = await handler.GetEngagementAsync(Guid.NewGuid(), CancellationToken.None);

        Assert.IsType<NotFound>(result.Result);
    }

    [Fact]
    public async Task GetEngagementAsync_returns_Ok_when_found()
    {
        var id = Guid.NewGuid();
        var engagement = Engagement(id);
        var repo = Substitute.For<IEngagementRepository>();
        repo.GetAsync(id, Arg.Any<CancellationToken>()).Returns(engagement);
        repo.ListAsync(Arg.Any<CancellationToken>()).Returns([engagement]);
        var handler = CreateHandler(engagementRepository: repo);

        var result = await handler.GetEngagementAsync(id, CancellationToken.None);

        var ok = Assert.IsType<Ok<Dtos.Engagement>>(result.Result);
        Assert.Equal(id, ok.Value!.Id);
        Assert.Equal("Consultant", ok.Value.Title);
    }

    [Fact]
    public async Task GetProjectAsync_returns_NotFound_when_missing()
    {
        var repo = Substitute.For<IProjectRepository>();
        repo.GetAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>()).Returns((CareerProjectDto?) null);
        var handler = CreateHandler(projectRepository: repo);

        var result = await handler.GetProjectAsync(Guid.NewGuid(), CancellationToken.None);

        Assert.IsType<NotFound>(result.Result);
    }

    [Fact]
    public async Task GetSkillsAsync_returns_mapped_list()
    {
        var skillRepository = Substitute.For<ISkillRepository>();
        skillRepository.ListAsync(Arg.Any<CancellationToken>()).Returns(new List<CareerSkillDto>
        {
            new(Guid.NewGuid(), "C#", SkillCategory.Language, [], null, false, null, Maturity.Aware),
            new(Guid.NewGuid(), ".NET", SkillCategory.Framework, [], null, false, null, Maturity.Aware),
        });
        var handler = CreateHandler(skillRepository: skillRepository);

        var result = await handler.GetSkillsAsync(CancellationToken.None);

        Assert.Equal(2, result.Value!.Count);
        Assert.Contains(result.Value!, s => s.Name == "C#");
    }

    [Fact]
    public async Task GetEngagementsAsync_leaves_out_unlisted_engagements()
    {
        var hidden = Engagement(Guid.NewGuid()) with { OrganizationName = "Stealth AB", Prominence = Prominence.Unlisted };
        var handler = CreateHandler(engagementRepository: StubEngagementRepo([Engagement(Guid.NewGuid()), hidden]));

        var result = await handler.GetEngagementsAsync(CancellationToken.None);

        Assert.Equal(["Strivo"], result.Value!.Select(e => e.Institution));
    }

    [Fact]
    public async Task GetEngagementsAsync_leaves_unlisted_projects_out_of_each_engagement()
    {
        var id = Guid.NewGuid();
        var handler = CreateHandler(
            engagementRepository: StubEngagementRepo([Engagement(id)]),
            projectRepository: StubProjectRepo([Project("Portal", id), Project("Secret", id, Prominence.Unlisted)]));

        var result = await handler.GetEngagementsAsync(CancellationToken.None);

        Assert.Equal(["Portal"], Assert.Single(result.Value!).Projects.Select(p => p.Title));
    }

    [Fact]
    public async Task GetEngagementAsync_serves_an_unlisted_engagement()
    {
        var id = Guid.NewGuid();
        var hidden = Engagement(id) with { Prominence = Prominence.Unlisted };
        var repo = StubEngagementRepo([hidden]);
        repo.GetAsync(id, Arg.Any<CancellationToken>()).Returns(hidden);
        var handler = CreateHandler(engagementRepository: repo);

        var result = await handler.GetEngagementAsync(id, CancellationToken.None);

        Assert.IsType<Ok<Dtos.Engagement>>(result.Result);
    }

    [Fact]
    public async Task GetProjectsAsync_leaves_out_unlisted_projects_and_names_an_unlisted_engagement()
    {
        var hiddenId = Guid.NewGuid();
        var hidden = Engagement(hiddenId) with { OrganizationName = "Stealth AB", Prominence = Prominence.Unlisted };
        var handler = CreateHandler(
            engagementRepository: StubEngagementRepo([hidden]),
            projectRepository: StubProjectRepo([Project("Tool", hiddenId), Project("Sketch", null, Prominence.Unlisted)]));

        var result = await handler.GetProjectsAsync(CancellationToken.None);

        var project = Assert.Single(result.Value!);
        Assert.Equal("Tool", project.Title);
        Assert.Equal("Stealth AB", project.EngagementInstitution);
    }

    [Fact]
    public async Task GetProjectAsync_serves_an_unlisted_project()
    {
        var sketch = Project("Sketch", null, Prominence.Unlisted);
        var repo = StubProjectRepo([sketch]);
        repo.GetAsync(sketch.Id, Arg.Any<CancellationToken>()).Returns(sketch);
        var handler = CreateHandler(engagementRepository: StubEngagementRepo([]), projectRepository: repo);

        var result = await handler.GetProjectAsync(sketch.Id, CancellationToken.None);

        Assert.IsType<Ok<Dtos.Project>>(result.Result);
    }

    [Fact]
    public async Task GetSkillsAsync_leaves_out_unlisted_skills_and_carries_prominence()
    {
        var handler = CreateHandler(skillRepository: StubSkillRepo(
            new(Guid.NewGuid(), "C#", SkillCategory.Language, [], null, false, null, Maturity.Fluent, Prominence.Featured),
            new(Guid.NewGuid(), "Cobol", SkillCategory.Language, [], null, false, null, Maturity.Aware, Prominence.Unlisted)));

        var result = await handler.GetSkillsAsync(CancellationToken.None);

        var skill = Assert.Single(result.Value!);
        Assert.Equal("C#", skill.Name);
        Assert.Equal(Prominence.Featured, skill.Prominence);
    }

    [Fact]
    public async Task GetSkillsAsync_leaves_out_spoken_languages()
    {
        var handler = CreateHandler(skillRepository: StubSkillRepo(
            new(Guid.NewGuid(), "C#", SkillCategory.Language, [], null, false, null, Maturity.Fluent),
            new(Guid.NewGuid(), "Swedish", SkillCategory.SpokenLanguage, [], null, false, null, Maturity.Teaching)));

        var result = await handler.GetSkillsAsync(CancellationToken.None);

        Assert.Equal(["C#"], result.Value!.Select(s => s.Name));
    }

    [Fact]
    public async Task GetMeAsync_carries_the_spoken_languages_with_their_level()
    {
        var group = Guid.NewGuid();
        var myInfoRepository = Substitute.For<IMyInfoRepository>();
        myInfoRepository.GetAsync(Arg.Any<CancellationToken>()).Returns(new OwnerInfo(
            Guid.NewGuid(), "Daniel Broström", null, null, null, null, null, null, null, null));
        var handler = CreateHandler(myInfoRepository: myInfoRepository, skillRepository: StubSkillRepo(
            new(group, "Spoken Languages", SkillCategory.SpokenLanguage, [], null, false, new DateOnly(1996, 5, 1), Maturity.Teaching),
            new(Guid.NewGuid(), "English", SkillCategory.SpokenLanguage, [], group, false, new DateOnly(2003, 8, 1), Maturity.Fluent),
            new(Guid.NewGuid(), "Swedish", SkillCategory.SpokenLanguage, [], group, false, new DateOnly(1996, 5, 1), Maturity.Teaching)));

        var result = await handler.GetMeAsync(CancellationToken.None);

        var languages = Assert.IsType<Ok<Dtos.MyInfo>>(result.Result).Value!.Languages;
        Assert.Equal([("Swedish", "Native"), ("English", "Fluent")], languages.Select(l => (l.Name, l.Level)));
    }

    [Fact]
    public async Task A_projects_skills_keep_unlisted_skills()
    {
        var cobol = new CareerSkillDto(Guid.NewGuid(), "Cobol", SkillCategory.Language, [], null, false, null, Maturity.Aware, Prominence.Unlisted);
        var handler = CreateHandler(
            engagementRepository: StubEngagementRepo([]),
            projectRepository: StubProjectRepo([Project("Mainframe", null, Prominence.Standard, cobol.Id)]),
            skillRepository: StubSkillRepo(cobol));

        var result = await handler.GetProjectsAsync(CancellationToken.None);

        Assert.Equal(["Cobol"], Assert.Single(result.Value!).Skills.Select(s => s.Name));
    }
}
