# ReconcileLab architecture

## Current application implementation

ReconcileLab has a React + TypeScript browser client and an ASP.NET Core REST API.

- **Frontend:** a Vite-powered React application lives in `src/frontend/`. It provides the workspace and a CSV upload/profile view.
- **API:** the .NET 10 project lives in `src/backend/ReconcileLab.Api/`. It exposes `GET /health` and `POST /api/datasets/profile`.
- **CSV profiling:** the API validates bounded multipart uploads and computes row and column statistics. The profiling service is separate from HTTP endpoint handling.
- **Persistence:** no database is connected yet; uploaded data is processed in the request and is not saved as a project.

## CSV profiling request flow

1. A user selects a CSV file in the React interface.
2. The browser sends it as multipart form data to `POST /api/datasets/profile`.
3. In the container setup, Nginx forwards `/api/` requests to the API service over the internal Docker/Kubernetes network.
4. ASP.NET Core validates the file size and delegates CSV parsing/profile work to `CsvProfiler`.
5. The API returns JSON containing row count, duplicate-row count, and column statistics.
6. React renders the summary and column profile, or an error message if the request fails.

## Reconciliation request and export flow

1. A user selects source and target CSV files and enters the shared record key column in the reconciliation workbench.
2. The browser sends both files and the key as multipart form data to `POST /api/reconciliations`.
3. `CsvReconciler` validates headers and unique, non-empty keys, indexes both datasets, and returns matched, mismatched, source-only, and target-only records with field-level differences. Optional form flags allow case-insensitive and leading/trailing whitespace-insensitive comparisons of non-key values; defaults preserve exact ordinal comparison.
4. React renders the returned counts and discrepancy details.
5. When discrepancies exist, the user can export a CSV report containing each differing field and each missing record. Exported values are quoted and formula-like cell values are prefixed to reduce spreadsheet formula-injection risk.
6. The export helper quotes CSV cells and prefixes potentially executable spreadsheet formulas with an apostrophe. This reduces formula-injection risk when reports are opened in spreadsheet software.

The report is generated in the browser from the current response; it is not persisted or stored on the server.

Keep parsing and profiling independent of HTTP concerns so the core behavior can be tested with in-memory streams. Uploaded files and cell contents must not be written to logs.

## Local container and Kubernetes architecture

The repository includes:

- A multi-stage .NET Dockerfile that publishes the API with the SDK image and runs it in the smaller ASP.NET runtime image.
- A multi-stage frontend Dockerfile that builds Vite assets with Node.js and serves them with Nginx.
- An Nginx reverse proxy for `/api/` requests to the API service.
- A Docker Compose file for running the frontend and API together.
- Kubernetes Deployments and ClusterIP Services, grouped with Kustomize.
- Readiness and liveness HTTP probes and CPU/memory requests and limits.
- A GitHub Actions workflow to validate Compose configuration and build both images.

These resources are a local learning baseline. The Kubernetes configuration has not yet been independently verified in a local kind cluster.

## Infrastructure as Code (local only)

The repository includes `infra/terraform/local-docker/`, which uses the open-source Docker provider to declare a local bridge network, build the existing API/frontend Dockerfiles, and manage two local containers. Outputs expose the frontend and API health URLs. The module binds published ports to loopback.

Docker Compose remains the simplest local launcher. Terraform is an alternate, declarative lifecycle manager; do not run both launchers simultaneously because they use the same default host ports. The Terraform validation workflow runs formatting, provider initialization with no remote backend, and static configuration validation only. It does not run `plan`, `apply`, connect to Docker, or create infrastructure.

## Cloud deployment boundary

No AWS or Oracle Cloud resources, credentials, registries, managed Kubernetes clusters, or billable services are configured. OCI service names may be used for future learning comparisons, but this repository does not claim an OCI deployment. A future cloud exercise requires an explicit cost/eligibility review and a documented teardown procedure before any provisioning.

A local kind cluster provides genuine Kubernetes API and controller behavior, but it does not simulate cloud-provider networking, managed control planes, or multi-machine production operations.

## Data handling principles

- Treat uploaded files as untrusted input.
- Enforce configurable upload and row limits.
- Do not log raw cell values or file contents.
- Preserve source row numbers for diagnostics.
- Make type inference and null-token rules explicit in results.
- Do not mutate uploaded source data during profiling.

## Automated checks

- Frontend workflow installs dependencies, runs Vitest/React Testing Library tests, and builds the production bundle.
- Backend workflow builds the API and runs `tests/api-health-smoke.sh`.
- Documentation workflow checks local Markdown links.
- Container workflow validates Compose configuration and builds both images; it does not push images or deploy to a cloud.
- Terraform workflow checks formatting, initializes the local Docker provider without a remote backend, and validates the configuration; it does not plan or apply resources.

## Production gaps

Before a public deployment, add authentication and authorization, TLS/ingress, a reviewed secret-management approach, resource and autoscaling policies, network controls, vulnerability scanning, data-retention/deletion behavior, persistence, and operational monitoring. Revisit the API health contract so liveness and readiness reflect the intended dependency model.
