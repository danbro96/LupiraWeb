using LupiraWeb.Server.Contracts;
using LupiraWeb.Server.Integration.CareerApi;
using LupiraWeb.Server.Integration.CareerApi.Dtos;
using Xunit;

namespace LupiraWeb.Server.Tests.Resume;

public class SpokenLanguagesTests
{
    private static CareerSkillDto Spoken(
        string name, Maturity maturity, DateOnly? learned = null, Guid? parent = null, Guid? id = null,
        bool retired = false, Prominence prominence = Prominence.Standard) =>
        new(id ?? Guid.NewGuid(), name, SkillCategory.SpokenLanguage, [], parent, retired, learned, maturity, prominence);

    [Theory]
    [InlineData(Maturity.Aware, "Basic")]
    [InlineData(Maturity.Working, "Conversational")]
    [InlineData(Maturity.Fluent, "Fluent")]
    [InlineData(Maturity.Expert, "Near-native")]
    [InlineData(Maturity.Teaching, "Native")]
    public void Levels_read_as_language_proficiency(Maturity maturity, string label) =>
        Assert.Equal(label, SpokenLanguageLevel.Label(maturity));

    [Fact]
    public void Lists_the_languages_not_the_group_they_sit_under_oldest_first()
    {
        var group = Guid.NewGuid();
        var skills = new[]
        {
            Spoken("English", Maturity.Fluent, new DateOnly(2003, 8, 1), group),
            Spoken("Spoken Languages", Maturity.Teaching, new DateOnly(1996, 5, 1), id: group),
            Spoken("Swedish", Maturity.Teaching, new DateOnly(1996, 5, 1), group),
        };

        Assert.Equal(["Swedish", "English"], SpokenLanguages.From(skills).Select(s => s.Name));
    }

    [Fact]
    public void Leaves_out_retired_and_unlisted_languages_and_other_categories()
    {
        var skills = new[]
        {
            Spoken("Swedish", Maturity.Teaching),
            Spoken("Latin", Maturity.Aware, retired: true),
            Spoken("Klingon", Maturity.Aware, prominence: Prominence.Unlisted),
            new CareerSkillDto(Guid.NewGuid(), "C#", SkillCategory.Language, [], null, false, null, Maturity.Fluent),
        };

        Assert.Equal(["Swedish"], SpokenLanguages.From(skills).Select(s => s.Name));
    }
}
