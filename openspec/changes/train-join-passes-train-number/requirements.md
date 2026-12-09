<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> found by train-join-number-item (2026-12-08): the `(train <n>)` suffix of the item the join writes never appears on a real departure, because the departure joins in a detached-HEAD temp worktree, so the join reads no `train/<n>` branch. The departure (`train-loop.mjs` and `train-head.mjs`, through `joinHead`) passes `--train <n>` to the join; the join writes ` (train <n>)` from it; `trainOwnAccepts` reads the same number. Its test: a real departure gives the item the suffix of its train number, red when the flag is dropped.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
