using System.Net;
using System.Net.Http.Json;
using LupiraWeb.Server.Dependencies;
using LupiraWeb.Server.Endpoints.Demos.Dtos;
using LupiraWeb.Server.Tests.Resume;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace LupiraWeb.Server.Tests.Demos;

public class DemosEndpointsIntegrationTests(ResumeTestFactory factory) : IClassFixture<ResumeTestFactory>
{
    [Fact]
    public async Task Only_demos_whose_backend_answers_are_available()
    {
        var app = WithDemoBackends(TimeSpan.Zero);
        var client = app.CreateClient();
        var cache = app.Services.GetRequiredService<DependencyReportCache>();
        for (var i = 0; i < 500 && cache.Current().LastPolledUtc is null; i++)
            await Task.Delay(20);

        var demos = await client.GetFromJsonAsync<List<DemoDto>>("/api/demos", TestJson.Options);

        Assert.Equal(
            [(DemoKind.Chat, true), (DemoKind.TextToSpeech, false), (DemoKind.Vision, false)],
            demos!.Select(d => (d.Kind, d.IsAvailable)));
    }

    [Fact]
    public async Task Demos_are_unavailable_until_their_backends_are_probed()
    {
        var demos = await WithDemoBackends(TimeSpan.FromHours(1)).CreateClient()
            .GetFromJsonAsync<List<DemoDto>>("/api/demos", TestJson.Options);

        Assert.All(demos!, d => Assert.False(d.IsAvailable));
    }

    private WebApplicationFactory<Program> WithDemoBackends(TimeSpan startupDelay) =>
        factory.WithWebHostBuilder(b =>
        {
            b.ConfigureAppConfiguration((_, c) => c.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Demos:Chat:BaseUrl"] = "http://chat.test",
                ["Demos:TextToSpeech:BaseUrl"] = "http://tts.test",
                ["Demos:Vision:BaseUrl"] = "http://vision.test",
                ["Depz:StartupDelay"] = startupDelay.ToString(),
            }));
            b.ConfigureServices(s => s.AddHttpClient(DependencyProbe.ProbeClientName)
                .ConfigurePrimaryHttpMessageHandler(() => new DemoBackendsStub()));
        });

    private sealed class DemoBackendsStub : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct) =>
            request.RequestUri!.Host switch
            {
                "chat.test" => Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK)),
                "tts.test" => Task.FromResult(new HttpResponseMessage(HttpStatusCode.BadGateway)),
                _ => throw new HttpRequestException("Connection refused"),
            };
    }
}
