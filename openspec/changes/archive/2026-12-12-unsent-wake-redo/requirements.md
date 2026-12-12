<!-- devkit-stage requirements result=passed attempt=1 commit=8c351e8491742c36d2bf72b7fa6c07bfdd660f20 -->
# Requirements

## Request

> - [ ] unsent-wake-redo (after: roadmap-run-preopens-sessions) — found by roadmap-run-preopens-sessions' retro (2026-12-06): a wake that `conduct` recorded in `wakes` but the run's session did not send is not redone until its key changes; give the wake a sent mark or let `conduct` print it again after a bound.

Classification: domain=process type=bug flags=[] (confirmed)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Only wake messages are redone. An `orders.<id>` entry recorded and never sent stays as it is; it becomes a roadmap line at the retro.
- There is no sent mark, no new verb and no new skill step. The fix is in `plugins/openspec/hooks/run-file.mjs#wakeDue`, on the existing `wakes.<id>.at`.
- The bound is 30 minutes. It takes effect on the run session's next `conduct`; nothing runs on a timer.
- The wake repeats every 30 minutes while it is still due with the same key, with no count field.
- A `wakes.<id>.at` that does not parse as a time counts as past the bound.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `wake-printed-again-at-the-bound` — a `conduct` run 30 minutes or more after the recorded wake, with the item still due and the same key, prints the `wake` action again and rewrites `wakes.<id>.at`.
- AC-2 `nothing-before-the-bound` — a `conduct` run less than 30 minutes after the recorded wake, with the same key, prints no wake for that item and leaves `wakes.<id>` unchanged.
- AC-3 `changed-key-wakes-at-once` — a due item whose key differs from the recorded one is woken at once, whatever the age of the record.
- AC-4 `no-repeat-when-no-longer-due` — an item with a live claim, a hold that is not ready, no order, no open session, or already archived gets no wake, however old its record.

## Out of scope

- An order recorded and never sent.
- A sent mark, a count of repeats, a timer or a scheduled task.
- A send that errs, which `lost` already handles.

## Questions asked

Answered by the coordinator (2026-12-12).

1. [scope] Only wakes, or also an unsent order? → wakes only; the order is a roadmap line in the retro.
2. [scope] A sent mark, or a bound? → the bound.
3. [end effect] Bound and done state? → 30 minutes, on the next `conduct`.
4. [edges] Repeated or once? → every 30 minutes while still due with the same key, no count field, with a spec delta.
