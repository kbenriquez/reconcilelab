using Microsoft.AspNetCore.Mvc;
using ReconcileLab.Api;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<CsvProfiler>();
builder.Services.AddSingleton<CsvReconciler>();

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

app.MapPost("/api/reconciliations", (
    IFormFile? sourceFile,
    IFormFile? targetFile,
    [FromForm] string? keyColumn,
    [FromForm] bool? ignoreCase,
    [FromForm] bool? trimWhitespace,
    [FromForm] decimal? numericTolerance,
    CsvReconciler reconciler,
    CancellationToken cancellationToken) =>
{
    if (sourceFile is null || targetFile is null || sourceFile.Length == 0 || targetFile.Length == 0)
        return Results.BadRequest(new { error = "Select non-empty source and target CSV files." });

    if (sourceFile.Length > CsvReconciler.MaxFileBytes || targetFile.Length > CsvReconciler.MaxFileBytes)
        return Results.BadRequest(new { error = "Each CSV file must be 5 MB or smaller." });

    try
    {
        using var source = sourceFile.OpenReadStream();
        using var target = targetFile.OpenReadStream();
        var options = new ReconciliationOptions(ignoreCase ?? false, trimWhitespace ?? false, numericTolerance);
        return Results.Ok(reconciler.Reconcile(source, target, keyColumn ?? "", options, cancellationToken));
    }
    catch (CsvReconciliationException exception)
    {
        return Results.BadRequest(new { error = exception.Message, lineNumber = exception.LineNumber });
    }
})
.DisableAntiforgery()
.WithMetadata(new RequestSizeLimitAttribute((int)(CsvReconciler.MaxFileBytes * 2 + 128 * 1024)))
.WithName("ReconcileCsvDatasets");

app.Run();
