# Product and engineering roadmap

This roadmap is ordered as vertical slices. Product functionality is the priority; infrastructure supports repeatable delivery and cost-free engineering practice.

## Current repository state

The default branch contains a React + TypeScript workspace, an ASP.NET Core .NET 10 API with health and CSV profiling endpoints, Docker Compose, local Kubernetes manifests, and backend, frontend, documentation, and container CI. The open PR #11 adds a backend two-dataset reconciliation API; it is not merged. PR #10 proposes a local Terraform-managed Docker stack; it is not merged. Browser reconciliation, persistence, and cloud deployment are not implemented.

## Milestone 0 — Runnable foundation

**Status: Core implemented; local verification remains**
- [x] React + TypeScript + Vite frontend and ASP.NET Core API.
- [x] Backend and frontend CI build/test workflows.
- [x] Automated smoke and component tests.
- [ ] Complete documented local end-to-end setup and runtime verification.

## Milestone 1 — Dataset intake and profiling

**Status: Core implementation on main**
- [x] Bounded CSV upload and parsing in the API.
- [x] Row counts, inferred types, nulls, distinct values, and duplicate-row profiling.
- [x] Browser upload and profile display.
- [ ] Expand boundary tests for empty/header-only files, malformed records, and limits.

## Milestone 2 — Two-dataset reconciliation

**Status: Backend API proposed in open PR #11; browser workflow not started**
- [x] Backend matching engine and POST /api/reconciliations are implemented on PR #11's branch, not main.
- [x] Classify matched, mismatched, source-only, and target-only records on that branch.
- [x] Reject blank/duplicate keys and malformed or incompatible headers on that branch.
- [ ] Merge only after review and successful required checks.
- [ ] Add browser source/target upload and key selection.
- [ ] Show discrepancy summaries and field-level differences in React.
- [ ] Add configurable field mapping and comparison policies.
- [ ] Extend tests for null keys, row/file limits, and additional edge cases.

## Milestone 3 — Rules and explainability

**Status: Not started**
- [ ] Required, uniqueness, format, and allowed-value rules.
- [ ] Explain failures with record and column references.
- [ ] Reproducible quality metrics and boundary tests.

## Milestone 4 — Saved work and reporting

**Status: Not started**
- [ ] PostgreSQL persistence and Entity Framework Core.
- [ ] Projects, mappings, rules, run history, and timestamps.
- [ ] CSV discrepancy/profile exports.
- [ ] Retention, privacy, and deletion behavior.

## Infrastructure — Local containers and Kubernetes

**Status: Local foundation implemented on main; runtime verification incomplete**
- [x] Multi-stage API and frontend Docker images.
- [x] Docker Compose configuration.
- [x] Local Kubernetes Deployments, Services, probes, and resource requests/limits.
- [x] CI validation/build workflows.
- [ ] Run Compose and kind locally; verify routing, probes, scaling, and recovery.
- [ ] Practice rolling updates, rollback, and resource tuning.
- [ ] PR #10 proposes Terraform for local Docker only; its validation does not prove runtime startup.

AWS ECR, EKS, cloud credentials, and billable cloud deployment remain out of scope.

## Delivery rules

- Ship focused, reviewable feature branches and pull requests.
- Keep uploaded cell values out of logs and never commit customer datasets.
- Prefer deterministic behavior and explicit limits over silent coercion.
- Every feature PR includes appropriate tests and documentation.
- Mark milestones complete only after exit criteria are verified.
- Never provision billable cloud resources without a cost review and explicit approval.
