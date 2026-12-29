# T10 · Colocate the assign-operator / assign-sub-unit flows

Decision: naming and canonical paths in [AGENTS.md](../../AGENTS.md); vocabulary in [GLOSSARY.md](../../GLOSSARY.md). Review candidate 8. Strength: Speculative.

## Why

`routes/OperatorSubunitAssign` and `routes/SubUnits/SubunitAssignOperator` implement the two directions of one relation (operator to sub-units, sub-unit to operators) in two folders with near-identical names. They are not copies (about 200 lines differ), but both combine search, grid selection and wizard buttons.

## Scope

- `src/routes/OperatorSubunitAssign/index.tsx` and its test
- `src/routes/SubUnits/SubunitAssignOperator/index.tsx` and its test
- `src/routes/operators.tsx` and `src/routes/organizations.tsx`, which register them

## Approach

1. Decide the one canonical folder name and location for the relation, using the glossary terms (Operator, SubUnit).
2. Move both flows there; update the two registry files and imports.
3. Extract shared selection behaviour only if a third consumer appears.

## Done when

- One folder holds both directions, the names no longer collide, and the route paths are unchanged.

## Constraints

- Route paths and ids stay the same (links, breadcrumbs, `PageRoutes`). Do not start before the team agrees the naming.
