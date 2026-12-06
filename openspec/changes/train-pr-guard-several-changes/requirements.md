<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> train-pr-guard-several-changes (after: push-after-refused-commit) — found by the coordinator while delivering push-after-refused-commit (2026-12-06): with no live train claim and two active changes on main, both waiting for their archive, guard.mjs refuses the loop's own open-train-pr command run at the root checkout (several active OpenSpec changes), while the same command passes in the train's worktree; the verdict does not depend on the folder.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
