namespace LupiraWeb.Server.Typesetting;

internal interface ITypesetter
{
    Task<byte[]> TypesetAsync(string tex, CancellationToken ct);
}
