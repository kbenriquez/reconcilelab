# ReconcileLab architecture

## Current application implementation

ReconcileLab has a React + TypeScript browser client and an ASP.NET Core REST API.

- **Frontend:** a Vite-powered React application lives in src/frontend/. The current feature branch adds CSV upload and profile display; this change is not yet merged.
- **API:** the .NET 10 project lives in src/backend/ReconcileLab.Api/. It exposes GET /health and POST /api/datasets/profile.
- **CSV profiling:** the API validates bounded multipart uploads and computes row and column statistics. The service is separate from HTTP endpoint handling.
- **Persistence:** no database is connected yet.

## Local container and Kubernetes architecture (merged PR #8)

The open infrastructure pull request adds:

- A multi-stage .NET Dockerfile that publishes the API with the SDK image and runs it in the smaller ASP.NET runtime image.
- A multi-stage frontend Dockerfile that builds Vite assets with Node.js and serves them with Nginx.
- An Nginx reverse proxy for /api/ requests to the API service.
- A Docker Compose file for running the frontend and API together.
- Kubernetes Deployments and ClusterIP Services, grouped with Kustomize.
- Readiness and liveness HTTP probes and CPU/memory requests and limits.
- A GitHub Actions workflow to validate Compose configuration and build both images.

These resources are merged on the default branch. GitHub Actions successfully built both images and validated Compose configuration on the merge push. The Kubernetes configuration remains a local learning baseline; a local kind deployment has not yet been independently verified.

## Optional cloud architecture (out of current project scope)

- **Registry:** Amazon ECR for versioned container images.
- **Orchestration:** Amazon EKS for managed Kubernetes.
- **Identity:** GitHub Actions OIDC federation and narrowly scoped AWS IAM roles; no long-lived AWS access keys in GitHub secrets.
- **Observability:** CloudWatch logs and metrics, subject to a cost review.
- **Infrastructure as code:** Terraform or OpenTofu after the local manifests and deployment flow are understood.

No AWS resources or cloud credentials are provisioned by this repository workflow.

## First data-profiling vertical slice

1. Browser sends a CSV file to an API upload endpoint (not yet connected in the UI).
2. API validates file size and parses CSV data without silently dropping malformed rows.
3. A profiling service computes row and column statistics.
4. API returns a structured profile response.
5. UI will render summary metrics and column details.

Keep parsing/profiling independent of HTTP concerns so it can be tested with in-memory inputs.

## Data handling principles

- Treat uploaded files as untrusted input.
- Enforce configurable upload and row limits.
- Do not log raw cell values or file contents.
- Preserve source row numbers for diagnostics.
- Make type inference and null-token rules explicit in results.
- Do not mutate uploaded source data during profiling.

## Automated checks

- Frontend workflow installs dependencies, runs Vitest/React Testing Library tests, and builds the production bundle.
- Backend workflow builds the API and runs tests/api-health-smoke.sh.
- Documentation workflow checks local Markdown links.
- Container workflow validates Compose configuration and builds both images; it does not push images or deploy to AWS.

## Production gaps

Before a public deployment, add authentication and authorization, TLS/ingress, a reviewed secret-management approach, resource and autoscaling policies, network controls, vulnerability scanning, data-retention/deletion behavior, persistence, and operational monitoring. Revisit the API health contract so liveness and readiness reflect the intended dependency model.
