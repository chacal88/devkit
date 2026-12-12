<!-- devkit-stage requirements result=passed attempt=1 commit=76bd165019e3a2a50d9ddab10752793fd818aa2f -->
# Requirements

## Requirements grill: hold-since-keeps-first-at

Classification: domain=process type=bug flags=[] (confirmed by the coordinator)

No `contract` flag: the change adds only optional keys to the roadmap loop's own run file, read inside the plugin, older files read unchanged, and no output another part reads gains a field.

## Request

`hold-since-keeps-first-at (after: change-state-time) — found by change-state-time's retro (2026-12-06): a hold the roadmap loop regrabs on every tick makes the state's `since` count from the last tick, not from when the hold began (R-1, accepted in the change). Keep the first `at` of a hold when a tick records the same hold again, with a test that the time does not move across two ticks of one hold.`

## Assumptions

- Only holds of kind `place`, `load` and `after` are concerned: they are the only holds `changeState` (`plugins/openspec/hooks/change-loop.mjs`) reads `since` from, and only the `held` branch of `helperEnd` (`plugins/openspec/hooks/roadmap-loop.mjs`) writes them.
- `run.holds.<id>.at` keeps meaning the time of the last record, so `wakeDue` (`plugins/openspec/hooks/run-file.mjs`) and its wake key `<session>|<kind>@<at>` do not change. A new optional key `run.holds.<id>.since` holds the time the hold began, and is written only when it is earlier than `at`.
- A hold with no `since`, which includes every hold of a run file written before this change, reads as beginning at its `at`.
- The claim deletes the hold before the drive records it again, so the claim writes of `tickCmd` and `itemTurnCmd` carry what is needed on `run.claims.<id>.held`.
- "The same hold" is the same kind, and for `after` the same `params.after`, with no work handed to the session between the two records. Anything else starts a new time.
- A claim the sweep drops as stale takes the carried time with it: the next record starts a new time.
- The `change-state` spec gains a delta on the requirement "Each entry carries the time its state began"; no ADR.

## Acceptance criteria

- AC-1 `since-across-two-ticks`: after two ticks record one hold, at two different times, `state --change <id>` gives `since` equal to the first record's time, for a claim taken by `tick` and for one taken by `item-turn`.
- AC-2 `new-hold-new-time`: when the second record is of another kind or another dependency, or follows work handed to the session, `since` is the second record's time.
- AC-3 `old-run-file`: a `place`, `load` or `after` hold with no `since` gives `since` equal to its `at`.
- AC-4 `wake-unchanged`: a hold recorded again still has `at` equal to the last record's time, and `wakeDue` gives the key it gave before this change.

## Out of scope

- The times of owner lines, stages in flight and declared ends, and holds of every other kind.
- Any change to text output, to when a change is woken or claimed, and to the panels.

## Answered by triage

1. [scope] Which records' times must stop moving? → Only the hold's: the roadmap line asks for "the first `at` of a hold". (source: `openspec/changes/archive/2026-12-06-change-state-time/retro.md:6`)
2. [scope] Which hold kinds can be recorded again and feed the state's time? → `place`, `load` and `after`. (source: `plugins/openspec/hooks/change-loop.mjs`)

## Questions asked

3. [edges] When is a hold recorded again the same hold? → Same kind (and same `after`), with no work handed to the session in between (answered by the coordinator).
4. [end effect] Must wake-ups keep today's timing? → Yes: `at` stays the last record and `since` is new (answered by the coordinator).
5. [project rules] Does a spec or ADR need a delta? → A delta on `change-state`; no ADR (answered by the coordinator).
