using LupiraWeb.Server.Endpoints.Skills;
using Xunit;

namespace LupiraWeb.Server.Tests.Skills;

public class SkillSlugTests
{
    [Theory]
    [InlineData("C#", "csharp")]
    [InlineData("C++", "cplusplus")]
    [InlineData("ASP.NET Core", "asp-net-core")]
    [InlineData("HTML / CSS", "html-css")]
    [InlineData(".NET", "net")]
    [InlineData("Rätt & Snabbt", "ratt-snabbt")]
    [InlineData("Siemens TIA Portal", "siemens-tia-portal")]
    public void From_derives_a_url_slug_from_the_skill_name(string name, string slug) =>
        Assert.Equal(slug, SkillSlug.From(name));
}
