# ADR-0001: Single API seam

Status: accepted

## Context

`src/api` holds 51 modules, 40 of which export React Query hooks, yet 6 non-test modules outside it call `utils.apiClient` directly (`AssessmentCreate`, `Step2Payments`, `AssessmentDetail`, `DebtTypeDetailView`, `Header`, `useChapters`). Query keys, `parseAndLog` validation and retry policy are decided per call site, and contract workarounds (client upsert, sub-unit service update, the `KeyTypeEnum` double cast) leak into the UI and save flows.

## Decision

- `src/api/**` is the only place that imports `apiClient` or `@generated/*/client`.
- One module per domain owns query keys, response validation, error mapping and contract workarounds.
- React Query hooks stay in `api/`; `src/hooks/` holds UI and state hooks only.
- Modules that merely forward a call (such as `api/brokers.ts`) are merged into their domain: deleting them only moves the call, so they add no depth.
- Tests mock the `api/` adapter, never `utils`.

## Consequences

- A contract or caching change touches one module per domain.
- Routes that bypass the seam migrate one at a time (candidates 2 and 4 of the architecture review); ESLint warns with a baseline until they do.
