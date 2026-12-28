# ADR-0005: New UI uses mui-italia components

Status: accepted

## Context

Recent work migrates to `@pagopa/mui-italia` (`MITable`, `MIDialog`, MI snackbar). Legacy shared UI is still widely used: `CustomDataGrid` in 35 core files and 4 extra files, `GenericDialog` in 12, `BaseDialog` in 4, `DialogLayout` in 3. `CustomDataGrid` is on the surface consumed by extra (ADR-0003).

## Decision

- New screens use the `MI*` components from `@pagopa/mui-italia`.
- `BaseDialog`, `GenericDialog` and `DialogLayout` are maintenance-only and marked `@deprecated` with a removal ticket.
- `CustomDataGrid` is frozen: used for existing lists, extended only in agreement with the other team. Its replacement by `MITable` is a dedicated ticket after the grid and filter behaviour tests exist (candidate 5).
- Forms use React Hook Form + zod; user-facing strings come from `react-i18next` keys, with translations sorted by `yarn sort-translations`.

## Consequences

- Legacy components shrink as screens are touched; no big-bang replacement.
