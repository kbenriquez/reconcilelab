# ReconcileLab

**Understand your data. Find what does not match. Fix it with confidence.**

ReconcileLab is a data quality and reconciliation platform intended to help teams profile datasets, define validation rules, compare records across systems, investigate discrepancies, and communicate results.

> **Current status (December 17, 2026):** planning/documentation stage. The repository has product documentation and a lightweight documentation-link CI check, but no application code, API, database, dataset ingestion, profiling, or reconciliation implementation yet. The planned stack and future local commands are not currently runnable application instructions.

## Product goals

- Make data quality measurable and explainable.
- Help users compare two datasets without writing SQL.
- Show exactly which records and fields differ.
- Keep analysis reproducible with saved projects and audit history.
- Demonstrate sound full-stack engineering, testing, and delivery practices.

## Planned technology

| Area | Target |
| --- | --- |
| Web client | React + TypeScript + Vite |
| API | ASP.NET Core on .NET 10 |
| Persistence | PostgreSQL + Entity Framework Core (when persistence is introduced) |
| Tests | xUnit, Vitest, and focused end-to-end tests |
| Local infrastructure | Docker Compose, if needed |
| CI | GitHub Actions |

## Repository layout (target)

```text
.
├── .github/workflows/       # Documentation CI now; app CI planned
├── docs/                    # Product, architecture, roadmap, decisions
├── sample-data/             # Planned synthetic datasets
└── src/
    ├── backend/             # Planned ASP.NET Core API
    └── frontend/            # Planned React + TypeScript application
```

## Engineering standards

- Work in focused feature branches and open pull requests into `main`.
- Never merge unreviewed AI-generated changes automatically.
- Every feature should include appropriate tests and documentation.
- Do not commit secrets, real customer data, or personally identifiable information.
- Keep sample datasets synthetic and small.
- Update [the development log](docs/development-log.md) when a feature is completed.

## Automated checks

The current GitHub Actions workflow runs the standard-library documentation-link tests on relevant pull requests and pushes to `main`. It checks local Markdown links in the README and documentation. This is an initial guardrail, not the full application CI pipeline; frontend and backend build/test jobs will be added with Milestone 0.

Run the same check locally from the repository root:

```bash
python -m unittest discover -s tests -v
```

## Roadmap and architecture

- [Product roadmap](docs/roadmap.md)
- [Initial architecture](docs/architecture.md)

The first implementation milestone is a runnable frontend/API foundation with full application CI. See the roadmap for its exit criteria.
