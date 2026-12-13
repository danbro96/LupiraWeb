using LupiraWeb.Server.Data.Repositories;
using LupiraWeb.Server.Typesetting;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.Extensions.Options;

namespace LupiraWeb.Server.Endpoints.Resume;

internal sealed class ResumePdfHandler(
    IMyInfoRepository myInfoRepository,
    IEngagementRepository engagementRepository,
    IProjectRepository projectRepository,
    ISkillRepository skillRepository,
    ResumePdfRenderer renderer,
    IOptions<ResumeOptions> options,
    ILogger<ResumePdfHandler> logger)
{
    public async Task<Results<FileContentHttpResult, NotFound, ProblemHttpResult>> GetPdfAsync(CancellationToken ct)
    {
        var owner = await myInfoRepository.GetAsync(ct);
        if (owner is null)
            return TypedResults.NotFound();

        var source = new ResumeSource(
            owner,
            options.Value.Email,
            options.Value.Phone,
            await engagementRepository.ListAsync(ct),
            await projectRepository.ListAsync(ct),
            await skillRepository.ListAsync(ct));

        try
        {
            var pdf = await renderer.RenderAsync(ResumeTexWriter.Write(source), ct);
            return TypedResults.File(pdf, "application/pdf", $"Resume_{owner.FullName.Replace(' ', '_')}.pdf");
        }
        catch (TypesettingFailedException ex)
        {
            logger.LogError(ex, "Résumé typesetting failed");
            return TypedResults.Problem("The résumé could not be typeset.", statusCode: StatusCodes.Status503ServiceUnavailable);
        }
    }
}
