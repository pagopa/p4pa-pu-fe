# T01 · Route every server call through `src/api`

Decision: [ADR-0001](../adr/0001-single-api-seam.md). Review candidate 2. Strength: Strong.

## Why

Six non-test modules outside `src/api` call `utils.apiClient` directly, so query keys, `parseAndLog` validation and retry policy are decided per call site. `api/brokers.ts` is a 26-line module that only forwards one call.

## Scope

Baseline rule `no-restricted-syntax`:

- `src/routes/AssessmentCreate/AssessmentCreate.tsx`
- `src/routes/AssessmentCreate/components/Step2Payments.tsx`
- `src/routes/AssessmentDetail/AssessmentDetail.tsx`
- `src/routes/DebtTypeDetailView/DebtTypeDetailView.tsx`
- `src/components/Header/index.tsx`
- `src/hooks/useChapters.tsx`

Plus `src/api/brokers.ts` (and its call sites in `utils/setup.tsx` and `Header`).

## Approach

1. For each file, find the call(s) it makes and the domain they belong to (assessments, debt types, chapters, brokers).
2. Add or extend the function in that domain's `src/api/<domain>` module, with its query key and `parseAndLog` validation, and test it there.
3. Replace the call in the consumer with the api function or hook.
4. Merge `brokers.ts` into the module that owns broker configuration; keep one exported name per behaviour (the plain function and the hook variant only if both have callers).

One PR per domain keeps each review short.

## Done when

- The six files are out of the `no-restricted-syntax` baseline (`yarn lint:baseline` shows the rule at 0 files).
- Tests of the touched consumers mock the `api/` module, not `utils`.
- No behaviour change: existing tests of the six files still pass.

## Constraints

- Keep exported names of `api/*` modules that `src/extra` imports (`api/debtPositions`); see [ADR-0003](../adr/0003-extra-boundary-and-core-surface.md).
