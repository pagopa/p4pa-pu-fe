# ADR-0003: Boundary with `src/extra` and the core surface

Status: accepted

## Context

`src/extra/` holds extension modules developed by other teams (today `p4pa-send-fe`, 75 files, a yarn workspace). `src/extra/index.ts` discovers `routes.tsx` and `sidebar.ts` through Vite glob imports. The core imports only `@extra/index` (`Sidebar.tsx`, `routes/index.tsx`). Extra uses its own `@generated/send` client, but imports a wide slice of the core through `@core/*`: `utils` (including `download`, `formatters`, `interceptors`, `config`), `routes` (including `PageRoutes` and `TelematicReceiptDetail/useReceiptDownload`), the stores (`GlobalStore`, `AppStateStore`, `OrganizationIdStore`), `FilterContainer`, `CustomDataGrid`, `useSearch`, `usePagination`, `FormComponent`, `Drawer`, `TitleComponent`, `models/*`, `translations/i18n`, `api/debtPositions` and the test helpers in `__tests__`.

## Decision

- `src/extra/**` is produced by other teams and loaded when needed, but it is part of the app. Build, typecheck, lint, tests, coverage and the architecture rules of `AGENTS.md` apply to it like to the core, with its existing violations in the ESLint baseline. Changes to a package go through its owning team; the core does not depend on its presence (it typechecks without it).
- Inside a package, `src/api`, `hooks`, `utils` and `pages` follow the core layering (`pages` plays the role of `routes`).
- The core imports from `extra` only through `@extra/index`; ESLint enforces this.
- The core modules that extra imports are a stable contract. A move or rename leaves a re-export at the old path, with a ticket to remove it once the other team migrates.
- The current surface is read from `grep -rhoE "from '@core/[^']*'" src/extra | sort -u`, not copied into a list that goes stale.
- The safety net is `typecheck.yml` plus extra's tests, both already in CI. A core change that breaks extra breaks the installed app, so it is fixed in the same PR.
- Extra's imports into the core follow the same surface; this direction is a convention agreed with the other team, not a lint rule.

## Consequences

- Refactors of shared grid and filter modules (candidate 5) and of the stores keep their interfaces compatible, or ship with a re-export.
- `CustomDataGrid` is frozen for new features until it is replaced in agreement with the other team (see ADR-0005).
