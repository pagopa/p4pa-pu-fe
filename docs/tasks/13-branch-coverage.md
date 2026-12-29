# T13 · Close the global branch-coverage gap

Decision: tests in [AGENTS.md](../../AGENTS.md) (coverage threshold stays at 80%). Strength: Optional. Independent.

## Why

At the time of the review, global coverage was 85.6% lines and 77.2% branches (76.9% for the core alone), below the 80% branch threshold in `vitest.config.mts`. CI runs `yarn coverage --changed origin/<base>`, so the threshold applies only to the files a PR touches and the global gap is not visible there.

## Scope

All files under `src/`, `src/extra` included.

## Approach

1. Run `yarn coverage` (about 5 minutes) and list the files with the lowest branch coverage and the most branches.
2. Pick files with real logic; skip generated-shaped or trivial modules.
3. Add behaviour tests through the public interface. Files that other tasks refactor (grid, filters, wizard, payments) get their tests inside those tasks.

## Done when

- Global branch coverage reaches 80%, or the team decides in an ADR how the global threshold is meant to apply.

## Constraints

- Do not lower the threshold and do not add files to the coverage exclusions to reach the number.
