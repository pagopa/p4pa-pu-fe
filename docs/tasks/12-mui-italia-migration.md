# T12 · Migrate legacy dialogs and grid to `MI*`

Decisions: [ADR-0005](../adr/0005-new-ui-uses-mui-italia.md), [ADR-0003](../adr/0003-extra-boundary-and-core-surface.md). Strength: Worth exploring. Depends on [T04](04-filtering-module.md) for the grid; dialogs can start earlier.

## Why

New screens use `@pagopa/mui-italia` components (`MITable`, `MIDialog`, MI snackbar). Legacy shared UI is still widely used: `CustomDataGrid` in 35 core files and 4 `src/extra` files, `GenericDialog` in 12, `BaseDialog` in 4, `DialogLayout` in 3.

## Scope

- Dialogs: `components/BaseDialog`, `components/GenericDialog`, `components/DialogLayout` and their consumers.
- Grid: `components/DataGrid/CustomDataGrid.tsx` and its consumers, after the Filtering module exists.

## Approach

1. Mark `BaseDialog`, `GenericDialog` and `DialogLayout` `@deprecated` with a pointer to the `MI*` replacement and this ticket (the `todo-ticket` convention applies to removal tickets).
2. Migrate dialog consumers screen by screen, when the screen is touched or in a dedicated PR.
3. For the grid: with T03 tests in place, replace `CustomDataGrid` by `MITable` per screen, after agreeing the plan with the owner of `src/extra` (4 files use it).
4. Remove a legacy component only when it has no importers in core and `src/extra`.

## Done when

- The three dialogs have no importers and are deleted; `CustomDataGrid` has none and is deleted, or is explicitly kept for `src/extra` with a ticket.

## Constraints

- `CustomDataGrid` stays frozen for new features until then.
- Do not change a screen's behaviour while swapping its component.
