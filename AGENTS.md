# AGENTS.md

Brownfield codebase: apply these rules to new and touched code, and leave unrelated legacy as it is. ESLint tolerates legacy through per-folder baselines, so a `warn` on a file you did not write needs no fix. Decisions and their reasons live in [docs/adr/](docs/adr/); domain vocabulary lives in [GLOSSARY.md](GLOSSARY.md), so name modules with its terms.

## Perimeter

- `generated/` is the source of truth for the backend contract. It is git-ignored and rebuilt by `yarn generate`; change it only through `scripts/` ([ADR-0004](docs/adr/0004-generated-contract-is-source-of-truth.md)).
- `src/extra/**` is produced by other teams and loaded when needed, but it is part of the app: build, typecheck, lint, tests, coverage and every rule below apply to it like to the core. Changes to a package go through its owning team. The core touches `extra` only through `@extra/index` (and works when it is absent), and extra consumes core modules as a public surface ([ADR-0003](docs/adr/0003-extra-boundary-and-core-surface.md)).

## Layering

`routes → components / hooks → api → utils → generated`. Each layer imports only from layers to its right; `components/` and `hooks/` never import `routes/`, and routes never import other routes. Cross-route sharing goes through `components/` or `hooks/`. An extra package follows the same layout inside its own `src/` (with `pages/` in the role of `routes/`) and may import the core freely.

## Data access ([ADR-0001](docs/adr/0001-single-api-seam.md))

- Only `src/api/**` imports `apiClient` or `@generated/*/client`. Everything else calls the exported functions and React Query hooks of the domain module.
- One module per domain. It owns query keys, `parseAndLog` validation, error mapping and contract workarounds.
- A workaround for a wrong spec carries a one-line comment plus a backend ticket, and stays inside the adapter. A CI break from spec drift is fixed in the adapter.
- Generated types are imported freely with `import type`; derive variants with `Pick`/`Omit`/`Partial`/`z.infer`.
- `as any` stays out of new code; `as unknown as` and `eslint-disable` each carry a one-line reason.

## Where code lives ([ADR-0002](docs/adr/0002-colocate-domain-logic-by-feature.md))

- A flow's rules, zod schema, state and validation sit in its `routes/<Feature>/` folder beside the view.
- `utils/`, `models/` and `hooks/` hold code with two or more consumers in different features; a new helper starts in its feature and is promoted at the second consumer.
- Extract a shared flow or component when two consumers share behaviour, not just looks. A module that only forwards a call is merged into its domain.
- Files stay under 400 lines (tests excluded); split by domain rule, not by size.
- Route folders are PascalCase per feature, hooks are `useXxx`, and each concept has one canonical path.

## UI ([ADR-0005](docs/adr/0005-new-ui-uses-mui-italia.md))

- Build new screens with `MI*` components from `@pagopa/mui-italia`. `BaseDialog`, `GenericDialog`, `DialogLayout` and `CustomDataGrid` are maintenance-only.
- Forms use React Hook Form + zod; user-facing text uses `react-i18next` keys, with translations kept sorted by `yarn sort-translations`.

## Tests

- Colocate `*.test.ts(x)` with the source; assert behaviour through the module's public interface.
- Mock at the `api/` adapter only.
- Write characterization tests before refactoring a shared module that has none.

## Hygiene

`console.log` stays out of committed code; `TODO(P4ADEV-1234): ...` names its ticket; a `@deprecated` symbol names the ticket that removes it.

## Moving or renaming core modules

Extra's imports define the surface; list them before the change:

```sh
grep -rhoE "from '@core/[^']*'" src/extra | sort -u
```

If the module appears, leave a re-export at the old path and open a ticket to remove it ([ADR-0003](docs/adr/0003-extra-boundary-and-core-surface.md)).
