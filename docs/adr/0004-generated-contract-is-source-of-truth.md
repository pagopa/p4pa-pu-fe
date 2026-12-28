# ADR-0004: The generated contract is the source of truth

Status: accepted

## Context

`generated/` is git-ignored. `yarn generate` downloads the OpenAPI specs of `p4pa-pu-bff` and `p4pa-fileshare` from their `develop` branches (no version pin) and produces types, clients and zod schemas. Scripts already normalise the output (`nullable`, `format: byte`, `datetime`). The core imports `@generated/core/data-contracts` in 45 files, `.../client` in 22 and `.../zod-schema` in 5. CI runs `yarn generate` in `lint.yml`, `typecheck.yml` and `coverage.yml`.

## Decision

- `generated/` is never edited by hand. Transformations go through `scripts/` with a rationale at the top of the script.
- Types from `@generated/*/data-contracts` are imported freely with `import type`. DTOs are not redeclared by hand; variants are derived with `Pick`/`Omit`/`Partial`/`z.infer`.
- Generated runtime (`@generated/*/client`) is confined to `src/api/**` (ADR-0001). Generated zod schemas may also be extended by form schemas inside a feature.
- A wrong or missing spec is handled by a workaround inside the domain's api adapter, with a one-line comment and a ticket to the backend. Casts and `@ts-ignore` / `@ts-expect-error` stay out of the UI.
- Specs stay unpinned on `develop`: a contract break fails CI early and is fixed in the adapter.

## Consequences

- This replaces the earlier idea of mapping every DTO to a domain-owned type, which would duplicate the truth.
- The casts in the integration save flow move into the Integrations adapter (candidate 1).
