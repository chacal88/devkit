<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> hold-since-keeps-first-at (after: change-state-time) — found by change-state-time's retro (2026-12-06): a hold the roadmap loop regrabs on every tick makes the state's `since` count from the last tick, not from when the hold began (R-1, accepted in the change). Keep the first `at` of a hold when a tick records the same hold again, with a test that the time does not move across two ticks of one hold.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
