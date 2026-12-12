<!-- devkit-stage proposal result=passed attempt=2 commit=76bd165019e3a2a50d9ddab10752793fd818aa2f -->
# Proposal

Change: `hold-since-keeps-first-at` · Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`,
H-1 to H-6) · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a (`requirements.md`,
`release.md`). Plan base: `76bd1650` on `main` `fdc8897b`.

## Why

In a conducted roadmap run every tick claims a held change, which deletes its hold, and the drive
records the same hold again at the tick's own time. `state --change <id>` reads a held change's `since`
from that hold's `at`, so the time its state began moves forward on every tick instead of staying at
the first record (R-1 of change-state-time, accepted there; line `hold-since-keeps-first-at` of the
roadmap, found by `openspec/changes/archive/2026-12-06-change-state-time/retro.md`).

## What Changes

- `plugins/openspec/hooks/roadmap-loop.mjs`:
  - two new exported pure helpers before `helperEnd`: `heldMarkOf(hold)`, the mark a claim keeps of
    the `place`, `load` or `after` hold it deletes (`{ kind, since, after }`, `since` the hold's own
    `since` or else its `at`), and `keptSinceOf(mark, held, now)`, the time a new record of a held
    action keeps (the mark's `since` when the kind, and for `after` the dependency, are the same and
    the time is earlier than `now`; else `null`);
  - `tickCmd` and `itemTurnCmd`: the claim they write carries `held` from the hold it deletes
    (`itemTurnCmd` also keeps the mark of this session's own live claim when no hold is there);
  - `helperEnd`: the `held` branch writes the hold's `since` from the claim's mark when `keptSinceOf`
    gives one; every action that is neither held nor an end (work handed to the session) drops the mark;
  - `helperNext`: one inserted line passes the `start` that `openingOf` gives through `helperEnd`, so
    the change's opening, which is work handed, drops the mark too; what `helper-next` prints is
    unchanged.
- `plugins/openspec/hooks/run-file.mjs`: `claimOf` keeps a whole `held` mark and `readConductor` keeps a
  hold's string `since`; an entry without them reads exactly as today (no key added).
- `plugins/openspec/hooks/change-loop.mjs`: `changeState`'s S13 branch reads `since` from the hold's
  `since`, else from its `at`, so a run file written before this change reads as today.
- `docs/openspec-flow.md`: the paragraphs on the state's `since` and on the run file say what a hold
  recorded again keeps.
- New tests in three existing files; no new test file, so `scripts/test-map.json` is not edited.
- The `change-state` spec delta on "Each entry carries the time its state began".

`run.holds.<id>.at` keeps meaning the time of the last record, so `wakeDue` and its wake key
`<session>|<kind>@<at>` are not edited. No new message key, no new field in the state's output, the
board or anything a panel reads, and no ADR.

Non-goals: the times of owner lines, stages in flight, declared ends and every other hold kind; the
`state` that `helper-next` prints inside a held action (built by `sessionDecide` before the run file is
read, and edited by session-titles-show-stage), which keeps the time of the record it makes; any change
to text output, to when a change is woken or claimed, and to the panels.

## Acceptance criteria

- AC-1 `since-across-two-ticks`: after two ticks record one hold, at two different times, `state --change <id>` gives `since` equal to the first record's time, for a claim taken by `tick` and for one taken by `item-turn`.
- AC-2 `new-hold-new-time`: when the second record is of another kind or another dependency, or follows work handed to the session, `since` is the second record's time.
- AC-3 `old-run-file`: a `place`, `load` or `after` hold with no `since` gives `since` equal to its `at`.
- AC-4 `wake-unchanged`: a hold recorded again still has `at` equal to the last record's time, and `wakeDue` gives the key it gave before this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-state`: the requirement "Each entry carries the time its state began" says that a hold for a
  place, the load or a dependency keeps the time it began while the same hold is recorded again.

## Impact

- devkit-openspec (hooks): `roadmap-loop.mjs` (`heldMarkOf`, `keptSinceOf`, `tickCmd` limited to the
  claim's lines, `itemTurnCmd`, `helperEnd`, one inserted line of `helperNext`, one import line), `run-file.mjs` (`claimOf`, `readConductor`), `change-loop.mjs`
  (`changeState`).
- devkit-openspec (tests): `change-state-since.test.mjs`, `roadmap-loop-conductor.test.mjs`,
  `roadmap-loop-sessions.test.mjs`.
- Docs: `docs/openspec-flow.md`, two sentences.
- Run file: two optional keys (`holds.<id>.since`, `claims.<id>.held`), read only inside the plugin;
  older files read unchanged, and a file this change writes read by an older plugin drops both keys and
  reads as today.
- Dependencies: change-state-time (archived 2026-12-06), which added `since`. Overlap: session-titles-show-stage
  edits `sessionDecide`, `helperNext` and `conductCmd` of `roadmap-loop.mjs` and `emptyRun` and
  `readSessions` of `run-file.mjs`; the only function both edit is `helperNext`, where this change's
  inserted line has unchanged lines between it and the sibling's edits, so the two merge either way.
  tick-skips-unreadable-line edits `tickCmd` and `collectRoadmap`, adds `readAction` and adds
  conductor tests; it lands first, and this branch merges `main` after it has landed and before its
  evidence gate (tasks.md preamble and H-6).
- Exit criteria: `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py` and
  `openspec validate hold-since-keeps-first-at --type change --strict` pass.
- Decisions cited: ADR 0017 (the state is derived in one place, from records), ADR 0044 decision 3 (a
  tick's claim in the run file), ADR 0054 decisions 4 and 5 (the wake-ups, and an ordered item session
  that drives its own change). None is superseded.
  Open decisions inherited: none.
