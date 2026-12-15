namespace LupiraWeb.Server.Contracts;

public static class SpokenLanguageLevel
{
    public static string Label(Maturity maturity) => maturity switch
    {
        Maturity.Aware => "Basic",
        Maturity.Working => "Conversational",
        Maturity.Fluent => "Fluent",
        Maturity.Expert => "Near-native",
        Maturity.Teaching => "Native",
        _ => throw new ArgumentOutOfRangeException(nameof(maturity), maturity, null),
    };
}
