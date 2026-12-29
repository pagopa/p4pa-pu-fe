# T09 · Shared flow for integration sections and dialogs

Decision: [ADR-0002](../adr/0002-colocate-domain-logic-by-feature.md) (extract at the second consumer with matching behaviour). Review candidate 6. Strength: Worth exploring. Depends on [T02](02-integrations-adapter.md).

## Why

The API keys, clients and services sections each re-implement fetch → table → dialog → delete → snackbar, and recent commits (delete, edit, notifications) changed them together.

## Scope

`src/routes/Organizations/OrganizationIntegrations/components/`:

- `Sections/ApiKeysSection.tsx` (124), `ClientsSection.tsx` (109), `ServiceSection.tsx` (109), `SubUnitIntegrations.tsx` (360)
- `Dialogs/ApiKeyDialog.tsx` (140), `ClientDialog.tsx` (131), `ServiceDialog.tsx` (66)

## Approach

1. Compare the three sections line by line and write down what is identical behaviour (list, delete confirmation, snackbar) and what differs (fields, the client delete 409, edit rules).
2. Only if at least two resources share a behaviour, extract that behaviour; keep fields and resource-specific rules local.
3. If the comparison shows only similar-looking layouts, stop and record the finding as an ADR instead of extracting.

## Done when

- Either the shared flow exists with a test that covers it once, or an ADR records why not.
- No behaviour change in any dialog.

## Constraints

- New UI uses `MI*` components ([ADR-0005](../adr/0005-new-ui-uses-mui-italia.md)); do not extend `BaseDialog`, `GenericDialog` or `DialogLayout`.
