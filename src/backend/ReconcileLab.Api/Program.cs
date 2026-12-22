using Microsoft.AspNetCore.Mvc;
using ReconcileLab.Api;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<CsvProfiler>();

var app = builder.Build();

app.MapGet("/health", () => Results.Ok(new { status = "healthy" }))
    .WithName("GetHealth");

app.MapPost("/api/datasets/profile", async (IFormFile? file, CsvProfiler profiler, CancellationToken cancellationToken) =>
{
    if (file is null || file.Length == 0)
    {
        return Results.BadRequest(new { error = "Select a non-empty CSV file." });
    }

    if (file.Length > CsvProfiler.MaxFileBytes)
    {
        return Results.BadRequest(new { error = $"CSV files must be {CsvProfiler.MaxFileBytes / 1024 / 1024} MB or smaller." });
    }

    try
    {
        await using var stream = file.OpenReadStream();
        var profile = await profiler.ProfileAsync(stream, cancellationToken);
        return Results.Ok(profile);
    }
    catch (CsvProfileException exception)
    {
        return Results.BadRequest(new { error = exception.Message, lineNumber = exception.LineNumber });
    }
})
.DisableAntiforgery()
.WithMetadata(new RequestSizeLimitAttribute(CsvProfiler.MaxFileBytes + 64 * 1024))
.WithName("ProfileCsvDataset");

app.Run();
