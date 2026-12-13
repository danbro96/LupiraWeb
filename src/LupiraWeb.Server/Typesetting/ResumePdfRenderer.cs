using System.Security.Cryptography;
using System.Text;

namespace LupiraWeb.Server.Typesetting;

/// <summary>Typesets only when the document changed; one compile at a time.</summary>
internal sealed class ResumePdfRenderer(ITypesetter typesetter)
{
    private readonly SemaphoreSlim _gate = new(1, 1);
    private (string Hash, byte[] Pdf)? _last;

    public async Task<byte[]> RenderAsync(string tex, CancellationToken ct)
    {
        var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(tex)));
        await _gate.WaitAsync(ct);
        try
        {
            if (_last is { } cached && cached.Hash == hash)
                return cached.Pdf;

            var pdf = await typesetter.TypesetAsync(tex, ct);
            _last = (hash, pdf);
            return pdf;
        }
        finally
        {
            _gate.Release();
        }
    }
}
