# Initial architecture

## Current implementation

ReconcileLab has a React + TypeScript browser client and an ASP.NET Core REST API.

- **Frontend:** a Vite-powered React application lives in `src/frontend/`. Its first screen is a workspace shell with Overview and Activity views, accessible navigation, and empty states. It does not upload files or call the API yet.
- **API:** the .NET 10 project lives in `src/backend/ReconcileLab.Api/` and currently exposes `GET /health`, which returns HTTP 200 with `{"status":"healthy"}`.
- **Persistence:** no database is connected yet. The health endpoint is intentionally independent of a database.

## Target shape

- **Frontend:** React + TypeScript + Vite.
- **API:** ASP.NET Core on .NET 10.
- **Persistence:** PostgreSQL and Entity Framework Core when saved projects are introduced.
- **Quality:** Vitest and React Testing Library for frontend behavior; focused .NET unit/integration tests and end-to-end tests for critical workflows.

## Frontend organization

- `src/main.tsx` mounts the React application and imports global styles.
- `src/App.tsx` contains the workspace layout and its small navigation state.
- `src/App.test.tsx` verifies the first-run screen and navigation behavior.
- `vite.config.ts` configures Vite and Vitest, including the browser-like test environment.

Keep future UI components focused. Move domain logic into separately testable modules rather than putting data reconciliation rules inside React components.

## First data-profiling vertical slice

1. Browser sends a CSV file to an API upload endpoint.
2. API validates file size and parses the CSV without silently dropping malformed rows.
3. A profiling service computes row and column statistics.
4. API returns a structured profile response.
5. UI renders summary metrics and column details.

Keep parsing/profiling independent of HTTP concerns so it can be tested with in-memory inputs.

## Data handling principles

- Treat uploaded files as untrusted input.
- Enforce configurable upload and row limits.
- Do not log raw cell values or file contents.
- Preserve source row numbers for diagnostics.
- Make type inference and null-token rules explicit in results.
- Do not mutate the uploaded source data during profiling.

## Automated checks

- The frontend workflow installs dependencies, runs Vitest/React Testing Library tests, and builds the production bundle.
- The backend workflow builds the API and runs `tests/api-health-smoke.sh`.
- The documentation workflow checks local Markdown links.

The backend health smoke test verifies that the app can start and serve its basic HTTP contract; it does not yet test reconciliation business logic or database connectivity.
