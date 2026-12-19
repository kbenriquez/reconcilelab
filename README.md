# ReconcileLab

**Understand your data. Find what does not match. Fix it with confidence.**

ReconcileLab is a data quality and reconciliation platform intended to help teams profile datasets, define validation rules, compare records across systems, investigate discrepancies, and communicate results.

> **Current status (December 19, 2026):** the repository contains an initial ASP.NET Core API with a health endpoint, product documentation, and documentation-link tests. The React frontend, CSV ingestion/profiling, reconciliation engine, and persistence are not implemented yet.

## Product goals

- Make data quality measurable and explainable.
- Help users compare two datasets without writing SQL.
- Show exactly which records and fields differ.
- Keep analysis reproducible with saved projects and audit history.
- Demonstrate sound full-stack engineering, testing, and delivery practices.

## Technology

| Area | Current implementation / target |
| --- | --- |
| Web client | React + TypeScript + Vite (planned) |
| API | ASP.NET Core on .NET 10 (initial health endpoint implemented) |
| Persistence | PostgreSQL + Entity Framework Core (planned for saved projects) |
| Tests | Shell smoke test for API health; xUnit, Vitest, and focused end-to-end tests planned |
| CI | GitHub Actions documentation checks; application checks being introduced |

## Repository layout

```text
.
├── .github/workflows/       # Documentation and application CI
├── docs/                    # Product, architecture, roadmap, decisions
├── src/backend/             # ASP.NET Core API
├── src/frontend/            # Planned React + TypeScript application
└── tests/                   # Repository-level smoke and documentation tests
```

## Run the API locally

Install the .NET 10 SDK, then run:

```bash
dotnet run --project src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj
```

The API exposes `GET /health`. When running locally, open `http://localhost:5000/health` or use the URL printed by ASP.NET Core. The endpoint returns:

```json
{"status":"healthy"}
```

The port may differ when the launch profile or environment configures another URL.

## Automated checks

Run the documentation-link test from the repository root:

```bash
python -m unittest discover -s tests -v
```

Run the API health smoke test after building the API:

```bash
dotnet build src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj
bash tests/api-health-smoke.sh
```

The smoke test starts the compiled API, requests `/health`, verifies the JSON response, and stops the server. GitHub Actions runs the build and smoke test for backend changes.

## Engineering standards

- Work in focused feature branches and open pull requests into `main`.
- Never merge unreviewed AI-generated changes automatically.
- Every feature should include appropriate tests and documentation.
- Do not commit secrets, real customer data, or personally identifiable information.
- Keep sample datasets synthetic and small.
- Update [the development log](docs/development-log.md) when a feature is completed.

## Roadmap and architecture

- [Product roadmap](docs/roadmap.md)
- [Initial architecture](docs/architecture.md)

The next priority is a minimal React frontend and a fuller application CI pipeline, followed by CSV intake and profiling.
