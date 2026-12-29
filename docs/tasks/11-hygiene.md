# T11 · Hygiene: console, TODO, disable, casts, typo

Decision: hygiene rules in [AGENTS.md](../../AGENTS.md) and [ADR-0004](../adr/0004-generated-contract-is-source-of-truth.md) (casts). Strength: Cleanup. Independent; good for a quiet moment, one small PR per group.

## Why

The new lint rules tolerate these in the baseline. Clearing them lets the rules go from "legacy tolerated" to "nothing tolerated".

## Scope

Baseline rules (`eslint.baseline.mjs` lists the files):

- `no-console`: `components/DetailFlowPage`, `components/FlowDataGrid`, `routes/ClientSilPage/components/ClientSilDataGrid`, `routes/DebtTypeOrgCreate/.../CustomFormSelector`, `routes/Organizations/OrganizationEditWizard/.../Step1EntityProfile` and `.../sections/EntityProfileSection`. Remove the placeholder or replace it with real behaviour.
- `p4pa/todo-ticket`: 7 core files; give each `TODO(P4ADEV-n)` a ticket or do the work. The 2 TODOs in `src/extra/p4pa-send-fe` (`Campaigns/.../CampaignStatistics`, `Notifications/NotificationDetail`) belong to that package: ask its owners.
- `p4pa/disable-description`: 8 files; add `-- reason` or remove the disable.
- `p4pa/unknown-cast-reason`: 14 files; add a one-line reason, or remove the cast. Casts in Integrations folders are covered by [T02](02-integrations-adapter.md).
- `src/utils/historyNavigation.ts`: a function marked `@deprecated` ("Use `isPageToSkip` instead"); remove it when no caller is left, otherwise give it a removal ticket.
- `src/hooks/useFormDependecies.tsx`: typo in the name; rename to `useFormDependencies` and update importers.
- Large pages outside T01, T07 and T08 that are in the `max-lines` baseline (`components/ClassificationDetail/index.tsx`, `routes/DebtPositionDetail`, `routes/AssessmentDetail`, `routes/DebtTypeDetailView`): split by section when next touched, not as a separate effort.

## Approach

One PR per group. Run `yarn lint:baseline` after each and commit the shrunken baseline with it.

## Done when

- The rules `no-console`, `p4pa/todo-ticket`, `p4pa/disable-description`, `p4pa/unknown-cast-reason` have no file in the baseline (for `p4pa/todo-ticket`, except the `src/extra` ones owned by the other team).

## Constraints

- A `console.log` is not deleted blindly: check whether it marks unfinished behaviour first.
