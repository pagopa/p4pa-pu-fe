# T06 · Remaining layering violations

Decisions: layering in [AGENTS.md](../../AGENTS.md), [ADR-0003](../adr/0003-extra-boundary-and-core-surface.md). Review follow-up of candidate 9. Strength: Worth exploring. Depends on [T05](05-page-routes-extraction.md), which removes the `PageRoutes` imports first.

## Why

After T05, the layering baseline still holds lower layers that import from higher ones and routes that import other routes.

## Scope

Baseline rule `p4pa/architecture`, what remains after T05:

- `api → routes` (type imports): `api/debtPositionsTypes/{index,mappings}.ts` import `Step2Data` from `routes/DebtTypeCreate/components/Step2Settings`; `api/getPagoPaRegistries/{index,mapping}.ts` and `api/getSilRegistries/{index,mapping}.ts` import `NodoFilterValues` / `SilFilterValues` from `routes/Events/configs`.
- `utils → api` (`auth.ts`, `setup.tsx`), `utils → components` (`dialog.ts`), `utils → routes` (`userPreferences.ts` imports `USER_PROFILES` from `routes/Home/models`; `interceptors.ts` imports the `router` instance from the registry).
- `hooks → routes`: only `useStep3FormHandlers` (a type import from the wizard) is left here; it belongs to [T08](08-debt-position-wizard.md).
- Route-to-route imports: `DebtTypeCatalogEdit` reuses `DebtTypeCreate` step components; `Home/components/HomeDrawerFC` and `HomeDrawerIUV` use `TelematicReceiptDetail/useReceiptDownload`; `RegistryDetailPage` imports `RegistryType` from `Events/configs`.

## Approach

1. For `api → routes` type imports, move the types down to the api module that owns them (or a models file) and let the route import them from there.
2. For `utils`, decide per file: move the code up to the layer it really belongs to, or move the dependency down.
3. For route-to-route imports, move the shared step components and `useReceiptDownload` to `components/` or `hooks/`.
4. `useReceiptDownload` is imported by `src/extra` (`@core/routes/TelematicReceiptDetail/useReceiptDownload`): leave a re-export at the old path with a removal ticket.

## Done when

- The listed files are out of the `p4pa/architecture` baseline (the wizard hook is covered by T08).
- `utils/setup.tsx` and `utils/interceptors.ts`, which wire the app and the 401 redirect, keep working: smoke-test login, logout and an expired token.

## Constraints

- Moves only; no behaviour change. One PR per group (api types, utils, shared route components).
