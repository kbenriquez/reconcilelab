# Development log

## 2026-12-16 — Establish the first actionable delivery plan

- Inspected the default branch: it contains only the initial README.
- Confirmed there are no open issues, pull requests, additional branches, or reported commit status checks.
- Added an ordered milestone plan with verifiable exit criteria, clarified the target architecture, and documented the actual repository state.
- Added a dependency-free documentation-link test.
- Application code and CI are still pending; no application build can be run yet.

## 2026-12-17 — Add an initial documentation CI guardrail

- Added a GitHub Actions workflow that runs the existing standard-library link test on relevant pull requests and pushes to main.
- Expanded link-test discovery to include the README and every Markdown file under docs/.
- Documented the local command and clarified that this is documentation CI only.

## 2026-12-19 — Add an initial runnable API slice

- Added a minimal .NET 10 ASP.NET Core project and a GET /health endpoint.
- Added a shell smoke test that starts the compiled API, checks the response, and reliably stops the server.
- Added an application workflow that builds the API and runs the smoke test on backend changes.

## 2026-12-20 — Synchronize roadmap and local build instructions

- Updated the roadmap to reflect the backend API, health smoke test, and existing CI workflows.
- Corrected the README build command to use Release configuration.

## 2026-12-21 — Add the first React workspace interface

- Added a Vite + React + TypeScript frontend under src/frontend/.
- Added an Overview screen and a working Activity navigation view with honest empty states.
- Added Vitest and React Testing Library tests and a GitHub Actions frontend workflow.
- Verified PR #6 in GitHub Actions: all three frontend component tests passed, the production bundle built successfully, and documentation-link checks passed.

## 2026-12-22 — Add the first CSV profiling API slice

- Added POST /api/datasets/profile, accepting multipart CSV uploads with 5 MiB and 10,000-row limits.
- Added a profiling service reporting row count, duplicate rows, inferred column types, nulls, and distinct values.
- Rejects malformed quoting, inconsistent row widths, blank headers, and duplicate headers.
- Extended the API smoke test to exercise quoted commas, embedded newlines, nulls, duplicate rows, type inference, and duplicate-header rejection.
- PR #7 was merged. Backend build/smoke and documentation checks passed on the main push.

## 2026-12-23 — Add local Docker and Kubernetes development

- Added multi-stage Dockerfiles for the .NET API and React frontend, with Nginx serving the frontend and proxying API requests.
- Added a Docker Compose stack exposing the frontend at localhost:5173 and API health at localhost:5080.
- Added local Kubernetes Deployments and ClusterIP Services for both components, with health probes and resource requests/limits.
- Added a Kustomize base and a guide for building images, loading them into kind, applying manifests, checking rollouts, and cleaning up the local cluster.
- Added a GitHub Actions workflow to validate Compose configuration and build both images; it does not push images or provision cloud resources.
- PR #8 was merged on December 23. The main-branch container workflow subsequently passed Compose validation and built both images. A local kind deployment has not yet been independently executed.

## 2026-12-24 — Connect browser CSV profiling workflow

- Added a React CSV upload form that sends multipart FormData to POST /api/datasets/profile without manually setting the multipart Content-Type header.
- Added loading and API-error states, including the API's optional source line number.
- Rendered returned row count, duplicate count, and column-level type/null/distinct statistics.
- Added component tests for a successful profile response and an API validation error.
- PR #9 was merged on December 24. Frontend, documentation, and container workflows passed on the merge commit; the backend workflow was not triggered by that frontend/documentation-only change.

## 2026-12-24 — Add local Terraform-based Docker infrastructure (proposed)

- Added an optional Terraform module using the local Docker provider to define the application's Docker network, build the existing API and frontend images, and manage both containers.
- Bound published container ports to the host loopback interface and added configurable host ports and outputs.
- Added Terraform CI for formatting, provider initialization without a remote backend, and configuration validation. The workflow does not run plan/apply or connect to Docker.
- Documented the Terraform lifecycle, local state handling, cleanup, and OCI service equivalents as future learning topics only.
- No cloud resources, cloud credentials, paid services, or application dependencies were added. Local Terraform apply has not been run in this session.


## 2026-12-30 — Add downloadable reconciliation discrepancy reports

- Inspected the repository, roadmap, branches, open issues, pull requests, and latest CI before selecting the next product improvement.
- Added a browser-side CSV export for field-level mismatches and source-only/target-only records.
- Quoted every cell and escaped embedded quotes; added spreadsheet formula-prefix protection for untrusted values.
- Added unit tests for CSV shape, quote escaping, formula safety, and clean results, plus a component test for the download action.
- Updated the roadmap, architecture flow, and README to reflect the current merged reconciliation UI and export capability.
- Changes are proposed in a feature branch; CI results are pending until GitHub Actions completes.


## 2026-12-31 — Add configurable text comparison policies (proposed)

- Inspected the current default branch, roadmap, all open issues and pull requests, branches, and the latest main-branch CI runs before selecting the next product improvement.
- Added opt-in case-insensitive and leading/trailing whitespace-insensitive comparison for non-key field values. Exact ordinal comparison remains the default.
- Exposed both options in the reconciliation workbench and sent them as multipart form fields to the API.
- Extended the API smoke test and frontend component tests to cover default-off and enabled policy behavior.
- Updated the roadmap, architecture, and README to distinguish implemented capabilities from the proposed policy changes.
- Opened a focused pull request; merge and CI outcomes remain subject to GitHub review and checks.


## 2027-01-01 — Add configurable numeric reconciliation tolerance (proposed)

- Inspected the repository metadata, roadmap, open issues and pull requests, branches, and latest GitHub Actions runs before selecting the next product improvement.
- Added an optional non-negative decimal tolerance for comparing numeric field values; values are parsed with invariant culture and compared using their absolute difference.
- Preserved existing text comparison policies and exact string comparison when no tolerance is supplied or either value is not a valid decimal.
- Exposed the tolerance as an optional browser input and multipart API field.
- Extended the API smoke test and frontend test to cover tolerance behavior, omitted defaults, and negative-value rejection.
- Changes are proposed in a stacked pull request targeting PR #14; they are not part of main until both pull requests are reviewed and merged.
