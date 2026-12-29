# T04 · One Filtering module

Decisions: [ADR-0002](../adr/0002-colocate-domain-logic-by-feature.md), [ADR-0003](../adr/0003-extra-boundary-and-core-surface.md). Review candidate 5, phase 2. Strength: Strong. Depends on [T03](03-grid-and-filters-tests.md).

## Why

Two overlapping hooks (`useMultiFilters`, 186 lines; `useFullListMultifilters`, 551 lines) plus seven per-page `use*Filters` hooks (28 to 181 lines) implement parallel filtering logic.

## Scope

- `src/hooks/useMultiFilters.tsx`, `src/hooks/useFullListMultifilters.tsx`
- `src/hooks/use*Filters.tsx` (debt positions, debt types, debt types created, telematic receipts, client SIL, org SIL service, payments table)
- `src/components/MultiFilter/*`, `src/components/SearchCard`, `src/components/Drawer/FilterDrawer.tsx` as consumers
- `src/models/Filters.ts`

## Approach

1. With T03 in place, compare the two hooks and list the behaviours that differ and the ones that are the same.
2. Choose the interface the call sites need; make per-page filter definitions plain data.
3. Migrate call sites one page at a time, running that page's tests after each step.
4. Remove the hook that no call site uses any more; leave a re-export while `src/extra` imports `useSearch` / `models/Filters`.

## Done when

- One Filtering interface serves all call sites; the removed hook has no importers.
- T03 tests pass unchanged, and `useFullListMultifilters` is under 400 lines or gone (out of the `max-lines` baseline).

## Constraints

- Keep `useSearch`, `usePagination` and `models/Filters` compatible for `src/extra`.
- No new feature work on `CustomDataGrid` here ([ADR-0005](../adr/0005-new-ui-uses-mui-italia.md)).
