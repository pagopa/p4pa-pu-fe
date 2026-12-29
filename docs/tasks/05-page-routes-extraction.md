# T05 · Extract `PageRoutes` from the route registry

Decisions: [ADR-0003](../adr/0003-extra-boundary-and-core-surface.md) (surface), layering in [AGENTS.md](../../AGENTS.md). Review candidate 9. Strength: Worth exploring.

## Why

`PageRoutes` (the path map) is exported from `src/routes/index.tsx` (line 151), the module that imports every page. About 110 core files and 10 `src/extra` files import it, and 25 of them sit in lower layers: `components` (19), `hooks` (3), `utils` (3). Lower layers therefore depend on the highest layer.

## Scope

Baseline rule `p4pa/architecture`, only for the `PageRoutes` import from `src/routes/index.tsx`:

- `components → routes`: 19 files (Assessment, ClassificationDetail, Classifications, ClassificationsExportFlowOverview, ClassificationsSearchResults ×2, DebtPositionsInstallmentDetail, DebtPositionsPage, ExportFlowOverview, ExportFlowPage, Header, ImportFlowOverview, ImportFlowPage, RouteGuard, Sidebar, TelematicReceipt, Treasury, TreasurySearchResults, layout/Layout).
- `hooks → routes`: `useFooterData`, `useOrganizationSubmit`, `useStep3ApiOperations`.
- `utils → routes`: `receiptNavigation`, `setup`, `interceptors` (which also imports the `router` instance: that part goes to [T06](06-lower-layers-leftovers.md)).

## Approach

1. Move the path map and the code that builds it (`extractPathsWithIds` and its input) into a module that does not import pages.
2. Re-export `PageRoutes` from `src/routes/index.tsx` so the old import path keeps working, with a ticket to remove the re-export once `src/extra` migrates.
3. Switch the 25 lower-layer imports to the new module.

## Done when

- No file in `components/`, `hooks/` or `utils/` imports `PageRoutes` from the route registry; `PageRoutes` still resolves from `@core/routes`.
- `npx tsc -p tsconfig.json --noEmit` passes with `src/extra` present and with it absent.
- Files whose only layering violation was `PageRoutes` leave the `p4pa/architecture` baseline.

## Constraints

- `PageRoutes` is on the surface used by `src/extra`: leave the re-export.
- Route handles and ids must not change; this is a move, not a redesign.
