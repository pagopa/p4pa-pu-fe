# Refactoring tasks from the architecture review

Tasks that came out of the architecture review of December 2026. Each task is small enough for its own ticket and PR series and follows [AGENTS.md](../../AGENTS.md) and the [ADRs](../adr/). Pick one, open its ticket, and work through it step by step.

## How to work a task

1. Read the task file and the ADRs it names.
2. Write characterization tests first when the task file says so (see [ADR-0002](../adr/0002-colocate-domain-logic-by-feature.md)).
3. Land one reviewable step per PR; the app keeps working after every step.
4. Fix the files of the task, then run `yarn lint:baseline`: the fixed files leave `eslint.baseline.mjs` and the diff proves the progress.
5. If a module on the surface used by `src/extra` moves, leave a re-export ([ADR-0003](../adr/0003-extra-boundary-and-core-surface.md)).
6. Set the task's status in the table below.

## Index

Order follows dependencies, then value. Strength comes from the review.

| ID                                        | Task                                                  | Strength        | Depends on | Status |
| ----------------------------------------- | ----------------------------------------------------- | --------------- | ---------- | ------ |
| [T01](01-api-seam-bypass.md)              | Route every server call through `src/api`             | Strong          | none       | todo   |
| [T02](02-integrations-adapter.md)         | Integrations adapter owns the generated contract      | Strong          | T01        | todo   |
| [T03](03-grid-and-filters-tests.md)       | Behaviour tests for grid and filters                  | Strong          | none       | todo   |
| [T04](04-filtering-module.md)             | One Filtering module                                  | Strong          | T03        | todo   |
| [T05](05-page-routes-extraction.md)       | Extract `PageRoutes` from the route registry          | Worth exploring | none       | todo   |
| [T06](06-lower-layers-leftovers.md)       | Remaining layering violations                         | Worth exploring | T05        | todo   |
| [T07](07-assessment-payments.md)          | Assessment creation: one owner for payments selection | Strong          | T01        | todo   |
| [T08](08-debt-position-wizard.md)         | Debt-position wizard: installments and beneficiaries  | Strong          | T01        | todo   |
| [T09](09-integration-sections-dialogs.md) | Shared flow for integration sections and dialogs      | Worth exploring | T02        | todo   |
| [T10](10-assign-flows.md)                 | Colocate the assign-operator / assign-sub-unit flows  | Speculative     | none       | todo   |
| [T11](11-hygiene.md)                      | Hygiene: console, TODO, disable, casts, typo          | Cleanup         | none       | todo   |
| [T12](12-mui-italia-migration.md)         | Migrate legacy dialogs and grid to `MI*`              | Worth exploring | T04        | todo   |
| [T13](13-branch-coverage.md)              | Close the global branch-coverage gap                  | Optional        | none       | todo   |

## Suggested order

`T01 → T02`, with `T03 → T04` in parallel, then `T05 → T06`. `T07` and `T08` can start once `T01` is done. `T11` fits any quiet moment, `T12` waits for `T04`.

## Measuring progress

`eslint.baseline.mjs` lists the files that still violate a rule. A task is done when its files leave the baseline, not when a PR merges. Per-rule counts at the time of the review: `p4pa/architecture` 45 files, `max-lines` 14, `no-restricted-syntax` 6, `p4pa/unknown-cast-reason` 14, `p4pa/disable-description` 8, `p4pa/todo-ticket` 9 (7 core, 2 extra), `no-console` 6.
