<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> unsent-order-redo (after: unsent-wake-redo) — left out by unsent-wake-redo (2026-12-12): an `orders` entry that `conduct` recorded and the run's session did not send is never ordered again, and `wakeDue` gives it no wake while `claimedAt` is null and its session is the current one; give the order again after `WAKE_REDO_MS`, with a test for each side of the bound.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
