# Product roadmap

This roadmap is intentionally ordered as vertical slices: each milestone should leave the repository in a runnable, demonstrable state.

## Current repository state

The repository contains a minimal ASP.NET Core .NET 10 API with a `GET /health` endpoint, a React + TypeScript workspace shell, a frontend unit-test/build workflow, a backend build/health smoke-test workflow, a documentation-link workflow, and project documentation. CSV ingestion/profiling, the reconciliation engine, and persistence are not implemented yet.

## Milestone 0 — Establish a runnable foundation

**Priority: P0 · In progress**

- [x] Add a minimal React + TypeScript + Vite frontend that installs and builds. (Verified in PR #6 CI.)
- [x] Add a minimal ASP.NET Core API with a health endpoint.
- [ ] Add a documented local development workflow and environment-variable example without secrets.
- [x] Add CI that restores/builds/tests the backend and installs/builds/tests the frontend. (Backend build/health smoke checks and frontend install/test/build workflows are verified.)
- [x] Add one automated test per application to prove the pipelines execute. (Backend health smoke test and frontend component tests pass in CI.)

**Milestone 0 is not complete** until the frontend, local development documentation, and both application pipelines are implemented and verified.

## Milestone 1 — Dataset intake and profiling

**Priority: P0 · Exit criteria**

- [ ] Accept CSV uploads with explicit file-size and row-count limits.
- [ ] Parse headers and rows safely; report malformed rows with row numbers.
- [ ] Profile row count, column types, nulls, distinct values, duplicate rows, and parse failures.
- [ ] Show a profile summary and column-level details in the UI.
- [ ] Cover empty files, header-only files, quoted delimiters, embedded newlines, duplicate headers, and malformed records with tests.

## Milestone 2 — Two-dataset reconciliation

**Priority: P1 · Exit criteria**

- [ ] Upload a source and target dataset.
- [ ] Let users select a key column and map comparable fields.
- [ ] Classify records as matched, source-only, target-only, or mismatched.
- [ ] Show field-level differences with original values.
- [ ] Test duplicate keys, missing keys, null keys, type differences, and deterministic output ordering.

## Milestone 3 — Rules and explainability

**Priority: P1 · Exit criteria**

- [ ] Support reusable required, uniqueness, format, and allowed-value rules.
- [ ] Explain each failed rule with a record/column reference.
- [ ] Calculate transparent dataset quality metrics from rule outcomes.
- [ ] Test rule boundaries and ensure scores are reproducible.

## Milestone 4 — Saved work and reporting

**Priority: P2 · Exit criteria**

- [ ] Persist projects, dataset metadata, mappings, rules, and run summaries.
- [ ] Preserve run history and timestamps.
- [ ] Export discrepancy and profiling results to CSV.
- [ ] Document retention, privacy, and deletion behavior.

## Delivery rules

- Ship one small, reviewable vertical slice per pull request.
- Keep uploaded data out of logs and never commit customer datasets.
- Prefer deterministic behavior and explicit limits over silent data coercion.
- Every feature pull request includes tests, user-facing documentation, and a development-log entry.
- Do not mark a milestone complete until its exit criteria are verified in CI.
