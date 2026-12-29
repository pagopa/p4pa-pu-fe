# T02 · Integrations adapter owns the generated contract

Decisions: [ADR-0001](../adr/0001-single-api-seam.md), [ADR-0004](../adr/0004-generated-contract-is-source-of-truth.md). Review candidate 1 (and the revised candidate 7). Strength: Strong. Depends on [T01](01-api-seam-bypass.md) for the shared api conventions.

## Why

`api/integrations/index.ts` already owns validation and endpoint workarounds, but the save flow and several UI files import the generated client and enums directly, and `useIntegrationSave` carries a `KeyTypeEnum` double cast.

## Scope

Baseline rule `p4pa/architecture` (generated client outside `api/`):

- `src/routes/Organizations/AddIntegration/AddIntegrationSchema.ts`
- `src/routes/Organizations/AddIntegration/useIntegrationSave.ts`
- `src/routes/Organizations/OrganizationDetail/index.tsx`
- `src/routes/Organizations/OrganizationIntegrations/components/Dialogs/ApiKeyDialog.tsx`
- `src/routes/Organizations/OrganizationIntegrations/components/Sections/ApiKeysSection.tsx`
- `src/routes/SubUnits/SubUnitsList/hooks/useSubunitsListFilters.tsx`

Also the `p4pa/unknown-cast-reason` entries in the same folders.

## Approach

1. List what each of the six files takes from `@generated/*/client` (runtime values such as enums, or only types).
2. Types stay (`import type` is allowed everywhere). Runtime values move behind an exported constant or function of `api/integrations` (or `api/orgSubUnit` for sub-units).
3. Move the `KeyTypeEnum` double cast into the adapter with a one-line comment and a backend ticket for the spec gap ([ADR-0004](../adr/0004-generated-contract-is-source-of-truth.md)).
4. Check that the existing workarounds (client upsert, sub-unit service update) each have a comment and a backend ticket; add what is missing.

## Done when

- The six files are out of the `p4pa/architecture` generated-client baseline, and the casts in these folders are gone or documented inside the adapter.
- Integration tests of Sections, Dialogs and AddIntegration pass with the adapter mocked, not the generated client.

## Constraints

- Do not edit `generated/`; contract fixes go into the adapter.
