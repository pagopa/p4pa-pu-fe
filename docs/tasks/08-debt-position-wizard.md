# T08 · Debt-position wizard: installments and beneficiaries

Decision: [ADR-0002](../adr/0002-colocate-domain-logic-by-feature.md). Review candidate 3. Strength: Strong. Depends on [T01](01-api-seam-bypass.md) for the api calls used by `useStep3ApiOperations`.

## Why

One rule change touches 8+ files across `hooks/`, `models/` and `routes/`. Bugs hide in how the pieces are composed, so testing each piece alone does not find them.

## Scope

- `src/models/Step3Schema.ts` (1032 lines)
- `src/routes/DebtPositionCreateWizard/components/Beneficiary/BeneficiaryFieldComponents.tsx` (1041)
- `src/routes/DebtPositionCreateWizard/components/Installment/BeneficiaryControl.tsx` (620)
- `src/routes/DebtPositionCreateWizard/components/Step/Step3.tsx` (617) and `Step2AddDebtor.tsx`, `DebtPositionCreateWizard.tsx`
- hooks: `useStep3ApiOperations`, `useStep3Validation`, `useStep3FormHandlers`, `useInstallmentManagement`, `useInstallmentBeneficiaryManagement`, `useBeneficiaryManagement`
- `src/routes/DebtPositionDetail/DebtPositionDetail.tsx` (688) only if it shares rules with the wizard

## Approach

1. Map which rule lives where today: installment rules, beneficiary rules, validation, API operations.
2. Group by domain rule, not by file size: an Installments and beneficiaries module in `routes/DebtPositionCreateWizard/` owning schema, validation and state; the views only render.
3. Move `Step3Schema.ts` next to the wizard (it is outside `src/extra`'s surface: confirm with `grep` first).
4. Do it as a series of PRs, one rule group each; each PR keeps the wizard working and its tests green.
5. `useStep3ApiOperations` and `useStep3FormHandlers`, which import from `routes` today (the path map and a wizard type), stop doing so once they live in the feature.

## Done when

- The six listed large files leave the `max-lines` baseline and the two wizard hooks leave the layering baseline.
- A change to one rule needs edits in one module; tests cross its interface.

## Constraints

- Large files split along domain rules, not by line count.
- Only move modules that `src/extra` does not import, or leave a re-export ([ADR-0003](../adr/0003-extra-boundary-and-core-surface.md)).
