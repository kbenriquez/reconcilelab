# Initial architecture

## Current implementation

ReconcileLab is a browser client backed by an ASP.NET Core REST API. The API project currently targets .NET 10 and exposes a minimal health endpoint:

- `GET /health` returns HTTP 200 with `{"status":"healthy"}`.
- The endpoint is intentionally independent of a database because persistence is not part of the first vertical slice.
- The application entry point is `src/backend/ReconcileLab.Api/Program.cs`.

## Target shape

- **Frontend:** React + TypeScript + Vite.
- **API:** ASP.NET Core on .NET 10.
- **Persistence:** PostgreSQL and Entity Framework Core when saved projects are introduced.
- **Quality:** focused backend/frontend tests, followed by end-to-end tests for critical workflows.

## First data-profiling vertical slice

1. Browser sends a CSV file to an API upload endpoint.
2. API validates file size and parses the CSV without silently dropping malformed rows.
3. A profiling service computes row and column statistics.
4. API returns a structured profile response.
5. UI renders summary metrics and column details.

Keep parsing/profiling independent of HTTP concerns so it can be tested with in-memory inputs.

## Data handling principles

- Treat uploaded files as untrusted input.
- Enforce configurable upload and row limits.
- Do not log raw cell values or file contents.
- Preserve source row numbers for diagnostics.
- Make type inference and null-token rules explicit in results.
- Do not mutate the uploaded source data during profiling.

## Health endpoint smoke test

The application CI workflow builds the API and runs `tests/api-health-smoke.sh`. The script starts the compiled application on a loopback address, calls `/health`, verifies the exact JSON response, and shuts down the process. This verifies that the app can start and serve its basic HTTP contract; it does not yet test business logic or database connectivity.
