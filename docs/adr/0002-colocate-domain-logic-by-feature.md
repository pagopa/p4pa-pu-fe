# ADR-0002: Colocate domain logic by feature

Status: accepted

## Context

A single rule change in the debt-position wizard touches 8+ files across `hooks/`, `models/` and `routes/`: `Step3Schema.ts` (1032 lines), `BeneficiaryFieldComponents.tsx` (1041), `useStep3*`, `useInstallment*`, `useBeneficiaryManagement`. Assessment creation has the same shape around `paymentUtility.ts` (783 lines) and six selection hooks. Bugs hide in how these pieces are composed, so testing each piece alone does not find them.

## Decision

- A flow's rules, zod schema, state and validation live in its `routes/<Feature>/` folder beside the view; the view only renders.
- `utils/`, `models/` and `hooks/` hold code with two or more consumers in different features. A new helper starts in its feature and is promoted at the second consumer.
- Shared flows or components are extracted only when two consumers share behaviour, not just appearance. Similar-looking layouts stay duplicated.
- Files stay under 400 lines (tests excluded) and split along domain rules.
- No new `*Utility.ts` grab-bag files.
- Adoption is incremental: rules apply to new and touched code, ESLint warns on legacy through per-folder baselines, and each refactor is its own small ticket.

## Consequences

- `Step3Schema.ts` and `paymentUtility.ts` move into their features when next touched.
- Tests cross one module interface instead of several hooks.
