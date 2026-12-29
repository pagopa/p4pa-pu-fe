# T03 · Behaviour tests for grid and filters

Decision: [ADR-0002](../adr/0002-colocate-domain-logic-by-feature.md) (tests before refactor), constraints from [ADR-0003](../adr/0003-extra-boundary-and-core-surface.md). Review candidate 5, phase 1. Strength: Strong.

## Why

`components/DataGrid/CustomDataGrid.tsx` (404 lines) and `hooks/useFullListMultifilters.tsx` (551 lines) are shared by many screens and by `src/extra`, and have no test next to them. Refactoring them blind is the risk this task removes.

## Scope

- `src/components/DataGrid/CustomDataGrid.tsx`
- `src/hooks/useFullListMultifilters.tsx`
- `src/hooks/useMultiFilters.tsx` and the `use*Filters` hooks, only as far as needed to describe shared behaviour

## Approach

1. Write characterization tests through the public interface: pagination, sorting, URL/hash sync, filter apply and reset, empty-state rendering for the grid.
2. Capture today's behaviour, including quirks; do not fix bugs here. Note any bug found as a separate ticket.
3. Add the tests colocated with the sources (`*.test.tsx`).

## Done when

- Both modules have tests that fail when pagination, sorting, URL sync or reset behaviour changes.
- No source file changes in this task.

## Constraints

- Test through the public interface; mock only at the `api/` adapter.
- `CustomDataGrid`, `useSearch`, `FilterContainer` and `models/Filters` are used by `src/extra`: the tests protect that surface.
