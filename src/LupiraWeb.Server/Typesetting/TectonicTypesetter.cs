using System.ComponentModel;
using System.Diagnostics;
using Microsoft.Extensions.Options;

namespace LupiraWeb.Server.Typesetting;

internal sealed class TectonicTypesetter(IOptions<ResumeOptions> options) : ITypesetter
{
    private static readonly string TemplateDirectory = Path.Combine(AppContext.BaseDirectory, "Typesetting", "Template");

    public async Task<byte[]> TypesetAsync(string tex, CancellationToken ct)
    {
        var work = Directory.CreateTempSubdirectory("resume-");
        try
        {
            CopyDirectory(TemplateDirectory, work.FullName);
            await File.WriteAllTextAsync(Path.Combine(work.FullName, "resume.tex"), tex, ct);
            await RunTectonicAsync(work.FullName, ct);
            return await File.ReadAllBytesAsync(Path.Combine(work.FullName, "resume.pdf"), ct);
        }
        finally
        {
            work.Delete(recursive: true);
        }
    }

    private async Task RunTectonicAsync(string workingDirectory, CancellationToken ct)
    {
        var start = new ProcessStartInfo(options.Value.TectonicPath)
        {
            WorkingDirectory = workingDirectory,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
        };
        foreach (var arg in new[] { "--untrusted", "--chatter", "minimal", "resume.tex" })
            start.ArgumentList.Add(arg);

        Process process;
        try
        {
            process = Process.Start(start)!;
        }
        catch (Win32Exception ex)
        {
            throw new TypesettingFailedException($"Could not start '{options.Value.TectonicPath}'.", ex);
        }

        using (process)
        using (var timeout = CancellationTokenSource.CreateLinkedTokenSource(ct))
        {
            timeout.CancelAfter(TimeSpan.FromSeconds(options.Value.TimeoutSeconds));
            var stdout = process.StandardOutput.ReadToEndAsync(CancellationToken.None);
            var stderr = process.StandardError.ReadToEndAsync(CancellationToken.None);
            try
            {
                await process.WaitForExitAsync(timeout.Token);
            }
            catch (OperationCanceledException)
            {
                process.Kill(entireProcessTree: true);
                if (ct.IsCancellationRequested) throw;
                throw new TypesettingFailedException($"Tectonic did not finish within {options.Value.TimeoutSeconds}s.");
            }

            if (process.ExitCode != 0)
                throw new TypesettingFailedException(
                    $"Tectonic exited with {process.ExitCode}: {await stderr}{await stdout}");
        }
    }

    private static void CopyDirectory(string source, string target)
    {
        foreach (var dir in Directory.EnumerateDirectories(source, "*", SearchOption.AllDirectories))
            Directory.CreateDirectory(Path.Combine(target, Path.GetRelativePath(source, dir)));
        foreach (var file in Directory.EnumerateFiles(source, "*", SearchOption.AllDirectories))
            File.Copy(file, Path.Combine(target, Path.GetRelativePath(source, file)));
    }
}
