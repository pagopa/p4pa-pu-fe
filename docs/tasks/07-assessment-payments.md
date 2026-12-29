# T07 · Assessment creation: one owner for payments selection

Decisions: [ADR-0002](../adr/0002-colocate-domain-logic-by-feature.md), [ADR-0001](../adr/0001-single-api-seam.md). Review candidate 4. Strength: Strong. Depends on [T01](01-api-seam-bypass.md) (the two page modules still call `apiClient`).

## Why

Selection, transformation and orchestration of payments have no single owner. `AssessmentCreate.tsx` (723 lines) and `components/Step2Payments.tsx` (924 lines) are large, `utils/paymentUtility.ts` (783 lines) is a grab-bag, and six hooks share the selection state: `useGlobalPaymentSelection`, `usePaymentSelection`, `usePaymentsManager`, `usePaymentManagement`, `useStep2Form`, `useStep2PaymentsState`.

## Scope

- `src/routes/AssessmentCreate/AssessmentCreate.tsx`, `components/Step2Payments.tsx`
- `src/utils/paymentUtility.ts`
- the six hooks above (check each one's importers before moving)
- also in `max-lines` baseline: `src/routes/AssessmentDetail/AssessmentDetail.tsx` (only if it shares the payment logic; otherwise leave it)

## Approach

1. Write characterization tests of payment selection and transformation through the page or the hook that exposes them (the existing tests are a starting point).
2. Define the Payments selection module's responsibilities (selection state, transformations, totals) and place it in `routes/AssessmentCreate/`.
3. Move the functions of `paymentUtility.ts` that only assessments use into that module; keep in `utils/` only what a second feature uses ([ADR-0002](../adr/0002-colocate-domain-logic-by-feature.md)).
4. Reduce the page and the Step2 view to rendering and wiring.

## Done when

- `AssessmentCreate.tsx`, `Step2Payments.tsx` and `paymentUtility.ts` are out of the `max-lines` baseline.
- Tests cross the module interface, not several hooks.

## Constraints

- No new `*Utility.ts` file. Check `src/extra` imports before moving `utils/*` ([ADR-0003](../adr/0003-extra-boundary-and-core-surface.md)).
