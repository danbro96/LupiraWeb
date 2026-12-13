using System.Globalization;
using System.Text;

namespace LupiraWeb.Server.Endpoints.Skills;

/// <summary>Skill URLs are derived from the name, so a rename moves the page.</summary>
internal static class SkillSlug
{
    public static string From(string name)
    {
        var slug = new StringBuilder();
        foreach (var c in name.Replace("#", "sharp").Replace("+", "plus").Normalize(NormalizationForm.FormD).ToLowerInvariant())
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) == UnicodeCategory.NonSpacingMark) continue;
            if (c is >= 'a' and <= 'z' or >= '0' and <= '9') slug.Append(c);
            else if (slug.Length > 0 && slug[^1] != '-') slug.Append('-');
        }
        return slug.ToString().TrimEnd('-');
    }
}
