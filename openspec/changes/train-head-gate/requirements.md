<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] train-head-gate (after: git-seam-tests) — found by git-seam-tests' delivery (2026-11-29): `git-seam.test.mjs` pinned the ADR placeholder that the join rewrites to the number and failed only on train 32's head. A change with an ADR runs its own files' tests on a simulated train head (a worktree at `origin/<base>` with the branch joined by `release-merge.mjs --merge`, as the train's `build()` does) as a gate step before its pull request, and the evidence records it.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
