# ReconcileLab

**Understand your data. Find what does not match. Fix it with confidence.**

ReconcileLab is a data quality and reconciliation platform intended to help teams profile datasets, define validation rules, compare records across systems, investigate discrepancies, and communicate results.

> **Current status (December 21, 2026):** the repository contains an initial ASP.NET Core .NET 10 API with a health endpoint and a starter React + TypeScript workspace interface. Backend build/health checks, frontend unit tests/build checks, and documentation-link checks are configured in GitHub Actions. CSV ingestion/profiling, the reconciliation engine, and persistence are not implemented yet.

## Product goals

- Make data quality measurable and explainable.
- Help users compare two datasets without writing SQL.
- Show exactly which records and fields differ.
- Keep analysis reproducible with saved projects and audit history.
- Demonstrate sound full-stack engineering, testing, and delivery practices.

## Technology

| Area | Current implementation / target |
| --- | --- |
| Web client | React + TypeScript + Vite (starter workspace interface implemented) |
| API | ASP.NET Core on .NET 10 (initial health endpoint implemented) |
| Persistence | PostgreSQL + Entity Framework Core (planned for saved projects) |
| Tests | Vitest + React Testing Library for the frontend; API health smoke test; xUnit planned |
| CI | GitHub Actions frontend test/build, backend build/smoke, and documentation checks |

## Repository layout

```text
.
├── .github/workflows/       # Documentation, backend, and frontend CI
├── docs/                    # Product, architecture, roadmap, decisions
├── src/
│   ├── backend/             # ASP.NET Core API
│   └── frontend/            # React + TypeScript browser app
└── tests/                   # API smoke and documentation tests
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

## Run the frontend locally

Install Node.js 22 or later and npm, then run:

```bash
cd src/frontend
npm install
npm run dev
```

Vite prints the local development URL. The current interface is a frontend foundation: its Overview and Activity navigation works, but dataset upload, API integration, and saved comparisons are future milestones.

## Automated checks

Run the documentation-link test from the repository root:

```bash
python -m unittest discover -s tests -v
```

Build the API in Release configuration before running its smoke test:

```bash
dotnet build src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj --configuration Release
bash tests/api-health-smoke.sh
```

Run frontend tests and build the production bundle:

```bash
cd src/frontend
npm install
npm test
npm run build
```

GitHub Actions runs the relevant checks when matching files change in a pull request or when changes reach `main`.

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

The next product milestone is safe CSV ingestion and dataset profiling, followed by record matching and discrepancy reporting.
