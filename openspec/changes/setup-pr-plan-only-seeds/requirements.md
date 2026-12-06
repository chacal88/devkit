<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> setup-pr-plan-only-seeds (after: helper-conductor) — found by helper-conductor's real run, round 5 (2026-11-30, `openspec/changes/helper-conductor/proof/run-real-6/setup-pr-check-failure.txt`): the setup pull request that adds a run's seed changes fails `devkit-reviews` (`this PR delivers no change: seed-a, seed-b hold only a plan`, the rule `deliver-check-cli.test.mjs` pins at line 1212), so with the ruleset on it cannot merge; the round switched the ruleset off for a minute and the recipe now pushes the setup before applying the ruleset. Decide whether a pull request whose only change folders are plan-only seeds of a roadmap passes `devkit-reviews` with a line that names them (as `train-pr-typed-and-roadmap-line` does for the owner's roadmap-line pull request) or stays refused with a reason that says how to land seeds, with a `deliver-check-cli.test.mjs` row and the sentence in `docs/openspec-flow.md`.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
