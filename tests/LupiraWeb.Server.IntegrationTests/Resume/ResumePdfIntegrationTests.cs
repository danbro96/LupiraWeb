using System.Net;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace LupiraWeb.Server.Tests.Resume;

public class ResumePdfIntegrationTests(ResumeTestFactory factory) : IClassFixture<ResumeTestFactory>
{
    [Fact]
    public async Task GetResumePdf_typesets_the_resume_with_tectonic()
    {
        var response = await factory.CreateClient().GetAsync("/api/resume/pdf");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/pdf", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal("Resume_Test_User.pdf", response.Content.Headers.ContentDisposition?.FileNameStar);
        Assert.Equal("%PDF"u8.ToArray(), (await response.Content.ReadAsByteArrayAsync())[..4]);
    }

    [Fact]
    public async Task GetResumePdf_is_503_when_tectonic_is_unavailable()
    {
        var client = factory.WithWebHostBuilder(b => b.ConfigureAppConfiguration((_, c) =>
            c.AddInMemoryCollection(new Dictionary<string, string?> { ["Resume:TectonicPath"] = "/nonexistent/tectonic" })))
            .CreateClient();

        var response = await client.GetAsync("/api/resume/pdf");

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
    }
}
