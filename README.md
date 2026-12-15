# ReconcileLab

**Understand your data. Find what does not match. Fix it with confidence.**

ReconcileLab is a portfolio-grade data quality and reconciliation platform. It helps teams profile datasets, define validation rules, compare records across systems, investigate discrepancies, and communicate results.

> Project status: foundation scaffold. Dataset ingestion, profiling, and reconciliation are planned features, not implemented capabilities yet.

## Product goals

- Make data quality measurable and explainable.
- Help users compare two datasets without writing SQL.
- Show exactly which records and fields differ.
- Keep analysis reproducible with saved projects and audit history.
- Demonstrate sound full-stack engineering, testing, and delivery practices.

## Technology

| Area | Choice |
| --- | --- |
| Web client | React 19 + TypeScript + Vite 8 |
| API | ASP.NET Core on .NET 10 LTS |
| Persistence | PostgreSQL (planned) |
| Data access | Entity Framework Core (planned) |
| Tests | xUnit, Vitest, and Playwright (introduced as features need them) |
| Local infrastructure | Docker Compose (planned) |
| CI | GitHub Actions |

## Repository layout

```text
.
├── .github/workflows/       # Continuous integration
├── docs/                    # Product, architecture, roadmap, decisions
├── sample-data/             # Small, synthetic datasets for demos and tests
└── src/
    ├── backend/             # ASP.NET Core API
    └── frontend/            # React + TypeScript application
```

## Run locally

Prerequisites: Node.js 22.12+ and the .NET 10 SDK.

### 1. Start the API

```bash
cd src/backend/ReconcileLab.Api
dotnet run --launch-profile http
```

The API listens at `http://localhost:5100`. Verify it at `http://localhost:5100/api/health`.

### 2. Start the frontend

In a second terminal:

```bash
cd src/frontend
npm install
npm run dev
```

Open the local URL printed by Vite. The Vite development server proxies `/api` requests to the API.

## Engineering standards

- Work in focused feature branches and open pull requests into `main`.
- Never merge unreviewed AI-generated changes automatically.
- Every feature should include appropriate tests and documentation.
- Do not commit secrets, real customer data, or personally identifiable information.
- Keep sample datasets synthetic and small.
- Update `docs/development-log.md` when a feature is completed.

## Roadmap

See [docs/roadmap.md](docs/roadmap.md) for the staged product plan and [docs/architecture.md](docs/architecture.md) for the initial architecture.
