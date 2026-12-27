# ReconcileLab

**Understand your data. Find what does not match. Fix it with confidence.**

ReconcileLab is a data-quality and reconciliation platform intended to help teams profile datasets, define validation rules, compare records across systems, investigate discrepancies, and communicate results.

> **Current status (December 27, 2026):** the default branch contains a React + TypeScript workspace, an ASP.NET Core .NET 10 API with health and CSV profiling endpoints, Docker Compose, local Kubernetes manifests, and GitHub Actions checks. PR #11 proposes a backend two-dataset reconciliation API; it is not merged. PR #10 proposes a local Terraform-managed Docker stack; it is not merged. Browser-based reconciliation, persistence, and cloud deployment are not implemented.

## Product goals

- Make data quality measurable and explainable.
- Help users compare two datasets without writing SQL.
- Show exactly which records and fields differ.
- Make analysis reproducible with saved projects and audit history.
- Demonstrate sound full-stack engineering, testing, and delivery practices.

## Technology

| Area | Current implementation / target |
| --- | --- |
| Web client | React + TypeScript + Vite |
| API | ASP.NET Core on .NET 10 |
| Profiling | Bounded CSV upload and profile API, with browser UI |
| Reconciliation | Backend API proposed in open PR #11; browser workflow not implemented |
| Containers | Docker images and Compose configuration |
| Orchestration | Local Kubernetes manifests using Kustomize |
| Cloud | No cloud deployment; local-only learning |
| Persistence | PostgreSQL + Entity Framework Core planned |
| Tests | Vitest + React Testing Library; API smoke tests; container build workflow |

## Repository layout

    .
    ├── .github/workflows/       # Backend, frontend, docs, and container CI
    ├── deploy/kubernetes/       # Local Kubernetes manifests
    ├── docs/                    # Product, architecture, roadmap, decisions
    ├── src/
    │   ├── backend/             # ASP.NET Core API and profiling/reconciliation services
    │   └── frontend/            # React + TypeScript browser app
    └── tests/                   # API smoke and documentation tests

## Run the API locally

Install the .NET 10 SDK, then run:

    dotnet run --project src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj

The API exposes GET /health and POST /api/datasets/profile. The reconciliation endpoint is currently proposed on PR #11 and is not part of main until merged.

## Run the frontend locally

Install Node.js 22 or later and npm, then run:

    cd src/frontend
    npm install
    npm run dev

The browser currently supports CSV upload and profiling. Two-dataset reconciliation UI is planned.

## Run with containers and local Kubernetes

See [Local containers and Kubernetes](docs/local-containers-and-kubernetes.md) for Docker Compose and kind instructions. These workflows do not provision AWS resources.

## Automated checks

Run documentation-link tests:

    python -m unittest discover -s tests -v

Build and smoke-test the API:

    dotnet build src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj --configuration Release
    bash tests/api-health-smoke.sh

Run frontend tests and build:

    cd src/frontend
    npm install
    npm test
    npm run build

## Engineering standards

- Work in focused feature branches and open pull requests into main.
- Never merge unreviewed AI-generated changes automatically.
- Every feature should include appropriate tests and documentation.
- Do not commit secrets, real customer data, or personally identifiable information.
- Keep sample datasets synthetic and small.
- Update the roadmap and development log when capabilities change.
- Keep cloud work local and cost-free unless separately approved.

## Roadmap and architecture

- [Product roadmap](docs/roadmap.md)
- [Architecture](docs/architecture.md)
- [Development log](docs/development-log.md)

The next product step is completing review and CI for PR #11, then connecting its reconciliation API to the React interface.
