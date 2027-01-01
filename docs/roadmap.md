# Product and engineering roadmap

This roadmap is intentionally ordered as vertical slices: each milestone should leave the repository in a runnable, demonstrable state. Product functionality remains the primary priority; infrastructure work supports repeatable delivery and interview-ready engineering skills.

## Current repository state

The default branch contains a React + TypeScript workspace with browser-based CSV profiling and two-dataset reconciliation, a .NET 10 API with health, profiling, and reconciliation endpoints, Docker Compose, and local Kubernetes manifests. An optional Terraform module manages the same Docker images and containers locally; it does not provision cloud resources. Reconciliation results can be exported as a CSV discrepancy report. Persistence is not implemented.

## Milestone 0 — Establish a runnable foundation

**Priority: P0 · In progress**

- [x] Add a React + TypeScript + Vite frontend that installs and builds.
- [x] Add a minimal ASP.NET Core API and health endpoint.
- [ ] Add a documented environment-variable example if application configuration requires one; no secrets belong in the example.
- [x] Add CI that builds and tests the backend and frontend.
- [x] Add automated tests proving the application pipelines execute.
- [x] Document API, frontend, Docker Compose, and local Kubernetes development workflows.

**Not complete** until both application pipelines and the documented local workflow have been verified end to end on a developer machine.

## Milestone 1 — Dataset intake and profiling

**Priority: P0 · In progress**

- [x] Accept CSV uploads with explicit file-size and row-count limits in the API.
- [x] Parse headers and rows safely and reject malformed input.
- [x] Profile row count, inferred column types, nulls, distinct values, and duplicate rows.
- [x] Connect browser file upload to the API.
- [x] Show a profile summary and column-level details in the UI.
- [x] Add browser component tests for successful profile rendering and API validation errors.
- [x] Exercise quoted delimiters, embedded newlines, nulls, duplicate rows, and duplicate-header rejection in the API smoke test.
- [ ] Expand API tests for empty and header-only files, malformed quoting/rows, file-size boundaries, and row-count boundaries.

## Milestone 2 — Two-dataset reconciliation

**Priority: P1 · Core workflow implemented; comparison policies in progress**

- [x] Accept source and target CSV files through `POST /api/reconciliations` with explicit file and row limits.
- [x] Match records by a selected, unique, non-empty key and reject duplicate or blank keys.
- [x] Classify records as matched, source-only, target-only, or mismatched with field-level differences.
- [x] Return deterministic key ordering and exact ordinal field comparisons.
- [x] Add a browser form for two files and a matching key, with summary counts and discrepancy details.
- [x] Add frontend tests for successful submission, API validation errors, and disabled submission until required inputs exist.
- [x] Export mismatched and missing records to a spreadsheet-safe CSV discrepancy report.
- [ ] Add opt-in case-insensitive and leading/trailing whitespace-insensitive field comparisons (proposed in PR #14).
- [ ] Add configurable field mapping.
- [ ] Add configurable numeric tolerances (proposed in the follow-up PR targeting PR #14).
- [ ] Add result filtering, pagination, and large-report handling.
- [ ] Add API boundary tests for empty/header-only files, malformed quoting, file-size and row-count limits.

## Milestone 3 — Rules and explainability

**Priority: P1 · Not started**

- [ ] Support reusable required, uniqueness, format, and allowed-value rules.
- [ ] Explain each failed rule with a record/column reference.
- [ ] Calculate transparent dataset quality metrics from rule outcomes.
- [ ] Test rule boundaries and ensure scores are reproducible.

## Milestone 4 — Saved work and reporting

**Priority: P2 · Not started**

- [ ] Persist projects, dataset metadata, mappings, rules, and run summaries.
- [ ] Preserve run history and timestamps.
- [x] Export reconciliation discrepancy results to a spreadsheet-safe CSV report.
- [ ] Export profiling results to CSV.
- [ ] Document retention, privacy, and deletion behavior.

## Infrastructure track — Local containers, Kubernetes, and Terraform

**Priority: P1 · Local foundation implemented; local execution still needs verification**

- [x] Build separate multi-stage Docker images for the API and frontend.
- [x] Define a Docker Compose stack for local development.
- [x] Add local kind manifests using Kubernetes Deployments, Services, probes, and resource requests/limits.
- [x] Validate container builds and Compose configuration in GitHub Actions.
- [ ] Run the Compose stack and deploy both services to kind locally; verify routing, probes, scaling, and recovery.
- [x] Add an optional Terraform module using the local Docker provider to manage the local network, images, and containers.
- [ ] Apply and destroy the Terraform-managed stack on a developer machine; verify that cleanup removes the managed containers and network.
- [ ] Practice Kubernetes rolling updates, rollback, and resource tuning in the local cluster.
- [ ] Consider OCI Always Free only as a separately reviewed future exercise; no cloud provisioning is part of this project.

AWS ECR, EKS, OCI resources, cloud credentials, and billable cloud deployment are out of scope unless separately approved after a cost and teardown review. No cloud resources are created by the local infrastructure workflows.

## Delivery rules

- Ship one small, reviewable vertical slice per pull request.
- Keep uploaded data out of logs and never commit customer datasets.
- Prefer deterministic behavior and explicit limits over silent data coercion.
- Every feature pull request includes appropriate tests and documentation.
- Do not mark a milestone complete until its exit criteria are verified.
- Never provision cloud resources or run cloud apply/deploy commands without explicit approval and a verified cost boundary.
