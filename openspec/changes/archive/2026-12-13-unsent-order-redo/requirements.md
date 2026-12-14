<!-- devkit-stage requirements result=passed attempt=1 commit=b2483400ba677eb8d80f29c59cb2712f7cd07ffd -->
# Requirements

## Request

> unsent-order-redo (after: unsent-wake-redo) — left out by unsent-wake-redo (2026-12-12): an `orders` entry that `conduct` recorded and the run's session did not send is never ordered again, and `wakeDue` gives it no wake while `claimedAt` is null and its session is the current one; give the order again after `WAKE_REDO_MS`, with a test for each side of the bound.

Classification: domain=process type=bug flags=[]

## Assumptions

- The coordinator widened the scope, by the owner's decision of 2026-12-13 to group small lines by area, with two more lines of `openspec/roadmaps/coordinator.md`: `item-claim-skips-unreadable-line` and `dispute-end-review-round-delegation`. The third is left out (next assumption).
- An order given again is the same `order` action to the same session with the same message; the run file records the new time, and an `at` that does not parse counts as past the bound, as a wake's does.
- Only an order with `claimedAt` null whose session is the item's current session is given again. An order to a replaced session keeps the wake-up it gets today.
- An order given again meets the conditions of a first order (a free place, the load or start-anyway, no hold that is not ready, `after:` archived, no train ready, not stopping), and its own unclaimed entry does not take a place from it.
- A line is unreadable when `readAction` returns an error for it. `conduct` gives it no order and no wake-up and prints why; `item-turn` answers a wait that says why and writes nothing. A change not open yet is unaffected.
- `dispute-end-review-round-delegation` is left out of this change (coordinator, after review round 1): a delegated dispute that writes no request file would reverse ADR 0044 decision 7, which only the owner can do. Its roadmap line stays open and says so.
- `openspec/standing-answers.md` is not edited.

## Acceptance criteria

- AC-1 `unsent-order-given-again` — a `conduct` 30 minutes or more after an order no session claimed gives the same order again and records its time; a `conduct` under 30 minutes gives none.
- AC-2 `unreadable-line-not-ordered` — `conduct` gives an open line whose next step this checkout cannot read no order and no wake-up, prints why, and orders the next ready line.
- AC-3 `unreadable-line-not-claimed` — `item-turn` of such a line answers that it waits and why, and writes no claim.

## Out of scope

- A `review-round` delegation at `stop-review-deadlock` (ADR 0044 decision 7, the owner's).
- The `tick` verb and its tests (`tick-leftover-code-removal` deletes them).
- Any edit of `openspec/standing-answers.md`.
