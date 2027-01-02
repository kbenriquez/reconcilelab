# ReconcileLab

**Understand your data. Find what does not match. Fix it with confidence.**

ReconcileLab is a data quality and reconciliation platform intended to help teams profile datasets, define validation rules, compare records across systems, investigate discrepancies, and communicate results.

> **Current status (December 31, 2026):** the default branch contains a React + TypeScript workspace with browser-based CSV profiling and two-dataset reconciliation, an ASP.NET Core .NET 10 API, Docker Compose, local Kubernetes manifests, and GitHub Actions checks for backend, frontend, documentation, and container builds. The repository also includes optional local-only Terraform configuration for Docker infrastructure; it does not provision cloud resources. Reconciliation results can be exported as a CSV discrepancy report. Opt-in case-insensitive and whitespace-insensitive comparisons are proposed in PR #14; numeric tolerance is proposed in its follow-up PR. Persistence and saved history are not implemented.

## Product goals

- Make data quality measurable and explainable.
- Help users compare two datasets without writing SQL.
- Show exactly which records and fields differ.
- Keep analysis reproducible with saved projects and audit history.
- Demonstrate sound full-stack engineering, testing, infrastructure as code, and delivery practices.

## Technology

| Area | Current implementation / target |
| --- | --- |
| Web client | React + TypeScript + Vite |
| API | ASP.NET Core on .NET 10 |
| Data profiling | Bounded CSV upload and browser profile view |
| Containers | Docker images and Compose stack |
| Orchestration | Local Kubernetes manifests using Kustomize |
| Infrastructure as Code | Terraform with the local Docker provider (local only) |
| Cloud | No cloud deployment; AWS/OCI resources are not provisioned |
| Persistence | PostgreSQL + Entity Framework Core planned |
| Tests | Vitest + React Testing Library; API smoke test; container and Terraform validation workflows |

## Repository layout

    .
    ├── .github/workflows/       # Backend, frontend, docs, container, Terraform CI
    ├── deploy/kubernetes/       # Local Kubernetes manifests
    ├── docs/                    # Product, architecture, roadmap, operations guides
    ├── infra/terraform/         # Local Docker Infrastructure as Code
    ├── src/
    │   ├── backend/             # ASP.NET Core API and CSV profiling
    │   └── frontend/            # React + TypeScript browser app
    └── tests/                   # API smoke and documentation tests

## Run the API locally

Install the .NET 10 SDK, then run:

    dotnet run --project src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj

The API exposes `GET /health` and `POST /api/datasets/profile`. The latter accepts a bounded multipart CSV upload and returns dataset and column statistics.

## Run the frontend locally

Install Node.js 22 or later and npm, then run:

    cd src/frontend
    npm install
    npm run dev

The Vite development server prints its local URL. The Overview screen includes single-file profiling and a two-file reconciliation workbench. The workbench posts both CSV files and a selected key to `/api/reconciliations` and displays the returned comparison; saved history is not available.

## Run with containers and local Kubernetes

See [Local containers and Kubernetes](docs/local-containers-and-kubernetes.md) for the Docker Compose and kind workflow. These instructions do not provision AWS or Oracle Cloud resources.

## Run the optional Terraform-managed local stack

See [Infrastructure as Code without cloud charges](docs/infrastructure-as-code.md). Terraform uses the local Docker Engine to build the existing API/frontend images and manage a local network and containers. It does not create cloud resources. Do not run the Terraform stack and Docker Compose stack simultaneously because they publish the same default host ports.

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

Validate the Terraform configuration:

    terraform fmt -check -recursive infra/terraform
    cd infra/terraform/local-docker
    terraform init -backend=false
    terraform validate

## Engineering standards

- Work in focused feature branches and open pull requests into main.
- Never merge unreviewed AI-generated changes automatically.
- Every feature should include appropriate tests and documentation.
- Do not commit secrets, real customer data, or personally identifiable information.
- Keep sample datasets synthetic and small.
- Update the development log when a feature is completed.
- Do not run cloud provisioning commands or add cloud credentials without explicit approval.

## Roadmap and architecture

- [Product roadmap](docs/roadmap.md)
- [Architecture](docs/architecture.md)
- [Development log](docs/development-log.md)
- [Local container and Kubernetes guide](docs/local-containers-and-kubernetes.md)
- [Infrastructure as Code guide](docs/infrastructure-as-code.md)

The next product milestone is to complete configurable comparison policies, including field mapping and numeric tolerances, then add stronger API boundary tests and persistent reconciliation history. The infrastructure track remains local; no cloud resources or credentials are required.
