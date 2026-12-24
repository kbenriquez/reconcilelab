# Product and engineering roadmap

This roadmap is intentionally ordered as vertical slices: each milestone should leave the repository in a runnable, demonstrable state. Product functionality remains the primary priority; infrastructure work supports repeatable delivery and interview-ready cloud skills.

## Current repository state

The default branch contains a React + TypeScript workspace, a .NET 10 API with health and CSV profiling endpoints, Docker Compose and local Kubernetes manifests, and backend, frontend, documentation, and container GitHub Actions workflows. This branch adds browser CSV upload and profile rendering; it is proposed in an open pull request. Reconciliation and persistence are not implemented.

## Milestone 0 — Establish a runnable foundation

**Priority: P0 · In progress**

- [x] Add a minimal React + TypeScript + Vite frontend that installs and builds.
- [x] Add a minimal ASP.NET Core API and health endpoint.
- [ ] Add a documented local development workflow and environment-variable example without secrets.
- [x] Add CI that builds and tests the backend and frontend.
- [x] Add automated tests proving the application pipelines execute.

**Not complete** until local development documentation and both application pipelines are fully verified.

## Milestone 1 — Dataset intake and profiling

**Priority: P0 · In progress**

- [x] Accept CSV uploads with explicit file-size and row-count limits in the API.
- [x] Parse headers and rows safely and reject malformed input.
- [x] Profile row count, inferred column types, nulls, distinct values, and duplicate rows.
- [x] Connect browser file upload to the API (proposed in the current pull request).
- [x] Show a profile summary and column-level details in the UI (proposed in the current pull request).
- [ ] Expand tests for empty files, header-only files, quoted delimiters, embedded newlines, duplicate headers, malformed records, and limits.

## Milestone 2 — Two-dataset reconciliation

**Priority: P1 · Not started**

- [ ] Upload source and target datasets.
- [ ] Let users select a key column and map comparable fields.
- [ ] Classify records as matched, source-only, target-only, or mismatched.
- [ ] Show field-level differences with original values.
- [ ] Test duplicate keys, missing keys, null keys, type differences, and deterministic output ordering.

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
- [ ] Export discrepancy and profiling results to CSV.
- [ ] Document retention, privacy, and deletion behavior.

## Infrastructure track — Containers, Kubernetes, and AWS

**Priority: P1 · Local foundation implemented on main**

- [x] Build separate multi-stage Docker images for the API and frontend.
- [x] Run both applications together with Docker Compose configuration.
- [x] Add local kind manifests using Kubernetes Deployments, Services, probes, and resource requests/limits.
- [x] Validate container builds and Compose configuration in GitHub Actions.
- [ ] Add versioned image publishing to Amazon ECR only after an explicit AWS cost and IAM review.
- [ ] Deploy to Amazon EKS only after local Kubernetes behavior is understood and a cost estimate is approved.
- [ ] Add GitHub Actions OIDC federation, least-privilege IAM, rollout verification, and a documented teardown procedure.
- [ ] Add observability and production hardening appropriate to the actual deployment.

No cloud resources, secrets, or paid services are created by the local infrastructure milestone.

## Delivery rules

- Ship one small, reviewable vertical slice per pull request.
- Keep uploaded data out of logs and never commit customer datasets.
- Prefer deterministic behavior and explicit limits over silent data coercion.
- Every feature pull request includes appropriate tests and documentation.
- Do not mark a milestone complete until its exit criteria are verified.
- Never deploy billable AWS resources without a cost review and explicit approval.
