# Development log

## 2026-12-16 — Establish the first actionable delivery plan

- Inspected the default branch: it contains only the initial README.
- Confirmed there are no open issues, pull requests, additional branches, or reported commit status checks.
- Added an ordered milestone plan with verifiable exit criteria, clarified the target architecture, and documented the actual repository state.
- Added a dependency-free documentation-link test.
- Application code and CI are still pending; no application build can be run yet.

## 2026-12-17 — Add an initial documentation CI guardrail

- Added a GitHub Actions workflow that runs the existing standard-library link test on relevant pull requests and pushes to `main`.
- Expanded link-test discovery to include the README and every Markdown file under `docs/`, so new documentation is covered automatically.
- Documented the local command and clarified that this is documentation CI only; frontend/backend build and test jobs remain part of the application milestone.

## 2026-12-19 — Add an initial runnable API slice

- Added a minimal .NET 10 ASP.NET Core project and a `GET /health` endpoint that returns a stable JSON health response.
- Added a shell smoke test that starts the compiled API, checks the response, and reliably stops the server.
- Added an application workflow that builds the API and runs the smoke test on backend changes.
- Updated the README and architecture notes with the implemented endpoint and local commands.
- The frontend, CSV ingestion/profiling, persistence, and full application test coverage remain outstanding.

## 2026-12-20 — Synchronize roadmap and local build instructions

- Updated the roadmap to reflect the backend API, health smoke test, and existing CI workflows on `main`, while keeping unfinished frontend and full-stack exit criteria open.
- Corrected the README build command to use Release configuration, matching the smoke test's compiled assembly path and the CI workflow.
- No application behavior changed; the existing documentation-link test remains the appropriate automated check for this documentation-only update.

## 2026-12-21 — Add the first React workspace interface

- Added a Vite + React + TypeScript frontend under `src/frontend/`.
- Added an Overview screen and a working Activity navigation view. Empty states clearly communicate that uploads, comparisons, and activity history are not implemented yet; no placeholder metrics are presented as real data.
- Added Vitest and React Testing Library tests for the initial screen and navigation behavior.
- Added a GitHub Actions workflow to install frontend dependencies, run the component tests, and build the production bundle for relevant pull requests and pushes to `main`.
- Updated setup instructions, architecture notes, and the roadmap.
- Verified PR #6 in GitHub Actions: dependency installation succeeded, all three frontend component tests passed, the production bundle built successfully, and documentation-link checks passed.

## 2026-12-22 — Add the first CSV profiling API slice

- Added `POST /api/datasets/profile`, accepting multipart CSV uploads with 5 MiB and 10,000-row limits.
- Added a focused profiling service using the .NET runtime CSV parser to handle quoted delimiters and embedded newlines; it reports row count, duplicate rows, inferred column types, nulls, and distinct values.
- Rejects malformed quoting, inconsistent row widths, blank headers, and duplicate headers rather than silently dropping or reshaping data.
- Extended the API smoke test to exercise a quoted comma, embedded newline, null values, duplicate rows, type inference, and duplicate-header rejection.
- Added API usage and data-handling notes. The UI integration, richer parse diagnostics, and automated edge-case coverage remain future work.
- CI has not yet run for this branch; the pull request checks must verify the implementation before merge.
