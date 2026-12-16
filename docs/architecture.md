# Initial architecture

## Target shape

ReconcileLab is planned as a browser client backed by a REST API. The first release should avoid premature infrastructure: keep CSV parsing and profiling deterministic, isolate domain logic from HTTP concerns, and add persistence only when saved projects are implemented.

- **Frontend:** React + TypeScript + Vite.
- **API:** ASP.NET Core on .NET 10.
- **Persistence:** PostgreSQL and Entity Framework Core when Milestone 4 data is required.
- **Quality:** frontend and backend unit tests, followed by end-to-end tests for critical workflows.

These are planned choices. The repository does not yet contain application source code.

## First vertical slice

1. Browser sends a CSV file to an API upload endpoint.
2. API validates file size and parses the CSV without silently dropping malformed rows.
3. A profiling service computes row and column statistics.
4. API returns a structured profile response.
5. UI renders summary metrics and column details.

Keep parsing/profiling independent of ASP.NET controllers so it can be tested with in-memory inputs.

## Data handling principles

- Treat uploaded files as untrusted input.
- Enforce configurable upload and row limits.
- Do not log raw cell values or file contents.
- Preserve source row numbers for diagnostics.
- Make type inference and null-token rules explicit in results.
- Do not mutate the uploaded source data during profiling.

## API direction

The first API contract should expose a health endpoint and a CSV profiling endpoint. Exact routes and response schemas should be documented alongside their implementation rather than treated as implemented in advance.
