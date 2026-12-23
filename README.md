# ReconcileLab

**Understand your data. Find what does not match. Fix it with confidence.**

ReconcileLab is a data quality and reconciliation platform intended to help teams profile datasets, define validation rules, compare records across systems, investigate discrepancies, and communicate results.

> **Current status (December 23, 2026):** the repository contains a React + TypeScript workspace, an ASP.NET Core .NET 10 API with health and CSV profiling endpoints, and GitHub Actions checks for backend, frontend, documentation, and container builds. Dockerfiles, a Compose stack, and local Kubernetes manifests are now included in a pull request; they are not merged or verified yet. The browser UI does not yet upload files or display profiles. The reconciliation engine and persistence are not implemented.

## Product goals

- Make data quality measurable and explainable.
- Help users compare two datasets without writing SQL.
- Show exactly which records and fields differ.
- Keep analysis reproducible with saved projects and audit history.
- Demonstrate sound full-stack engineering, testing, cloud, and delivery practices.

## Technology

| Area | Current implementation / target |
| --- | --- |
| Web client | React + TypeScript + Vite |
| API | ASP.NET Core on .NET 10 |
| Data profiling | Bounded CSV upload and profile API |
| Containers | Docker images and Compose stack proposed in PR #8 |
| Orchestration | Local Kubernetes manifests using Kustomize proposed in PR #8 |
| Cloud | AWS ECR and EKS planned; no cloud resources provisioned |
| Persistence | PostgreSQL + Entity Framework Core planned |
| Tests | Vitest + React Testing Library; API smoke test; container image build workflow proposed |

## Repository layout

    .
    ├── .github/workflows/       # Backend, frontend, docs, and container CI
    ├── deploy/kubernetes/       # Kubernetes manifests (PR #8)
    ├── docs/                    # Product, architecture, roadmap, decisions
    ├── src/
    │   ├── backend/             # ASP.NET Core API
    │   └── frontend/            # React + TypeScript browser app
    └── tests/                   # API smoke and documentation tests

## Run the API locally

Install the .NET 10 SDK, then run:

    dotnet run --project src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj

The API exposes GET /health and POST /api/datasets/profile. The latter accepts a bounded multipart CSV upload and returns dataset and column statistics.

## Run the frontend locally

Install Node.js 22 or later and npm, then run:

    cd src/frontend
    npm install
    npm run dev

Vite prints the local development URL. The current interface is a workspace foundation; browser upload and profile visualization remain outstanding.

## Run with containers and local Kubernetes

See [Local containers and Kubernetes](docs/local-containers-and-kubernetes.md) for the proposed Docker Compose and kind workflow. These instructions do not provision AWS resources.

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
- Update the development log when a feature is completed.

## Roadmap and architecture

- [Product roadmap](docs/roadmap.md)
- [Architecture](docs/architecture.md)
- [Development log](docs/development-log.md)

The next product milestone is connecting the browser UI to the CSV profiling API. The infrastructure track is establishing a reproducible local container and Kubernetes workflow before any AWS deployment.
