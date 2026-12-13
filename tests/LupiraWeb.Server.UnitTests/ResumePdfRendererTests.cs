using System.Text;
using LupiraWeb.Server.Typesetting;
using NSubstitute;
using Xunit;

namespace LupiraWeb.Server.Tests.Typesetting;

public class ResumePdfRendererTests
{
    [Fact]
    public async Task Typesets_each_distinct_document_once()
    {
        var typesetter = Substitute.For<ITypesetter>();
        typesetter.TypesetAsync(Arg.Any<string>(), Arg.Any<CancellationToken>())
            .Returns(call => Encoding.UTF8.GetBytes(call.Arg<string>()));
        var renderer = new ResumePdfRenderer(typesetter);

        await renderer.RenderAsync("a", CancellationToken.None);
        var cached = await renderer.RenderAsync("a", CancellationToken.None);
        var changed = await renderer.RenderAsync("b", CancellationToken.None);

        await typesetter.Received(1).TypesetAsync("a", Arg.Any<CancellationToken>());
        Assert.Equal("a"u8.ToArray(), cached);
        Assert.Equal("b"u8.ToArray(), changed);
    }
}
