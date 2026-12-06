<!-- devkit-stage proposal result=passed attempt=1 commit=3bb055bbc66ad2c1c59f79882f4eccff58d9c0d7 -->
# Proposal

Change: `board-survives-unreadable-line` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [release.md](release.md); the how is in
[tasks.md](tasks.md), devkit-lite has no design stage). Plan base: the branch at `3bb055bb`, opened on
`origin/main` at `c9d1feb2`; no sibling change has merged since.

## Why

`roadmap-loop.mjs status --board` exits 3 when one open line of a roadmap cannot be read: `collectRoadmap`
(`plugins/openspec/hooks/roadmap-loop.mjs`) reads each open line's next action with `nextAction` and
catches nothing, so one usage error stops the whole read, and the devkit panel draws only its
failed-read line, for every board. The text `status`, the `next` of a run that records no task and that
run's stop lock stop on the same read (the lock then lets every stop through). The loop over the
changes another roadmap lists already survives these errors (AC-18 of coordination-panels); a roadmap's
own lines do not. Found by coordination-panels' plan and retro (the line in
`openspec/roadmaps/panels.md`).

## What Changes

- **The read survives an own line it cannot read.** In `collectRoadmap` the `nextAction` call for an
  open line of the roadmap catches `LoopUsageError` and `FlowUsageError` only, the two errors the
  `heldBy` loop already catches. That line gets no action; the error's message is kept in a new facts
  field `unreadable` (`{ <id>: <message> }`, present only when a line failed). Any other error still
  stops the command with exit 3.
- **The line is shown blocked and keeps its place.** The line stays an open change. It fills its place
  as a blocked change does (spec "A blocked change keeps its place"). Both boards place it as they place
  an unresolved line: the "Blocked" block of the text board and the `stuck` group of the JSON board.
  The reason is the new message `line.unreadable`, which carries the error text, in en and pt-BR. The
  JSON board gains no field: a stuck row stays `{ id, reason }`.
- **A run starts nothing on it.** The `next` of a run that records no task hands that line no stage
  and no start. It says once that the line stopped and why, through the existing `roadmap-blocked` line
  and its existing reason `blocked-why.unreadable`, and goes on with the other lines. That run's stop
  lock now decides over the other lines instead of letting every stop through. The conducted run's
  `run` and `tick` do not read any line's next action through this read (they work from the run file's
  queue, claims and holds), so they do not change, and a test pins it.
- **Tests**, one per guard, in `roadmap-board.test.mjs`, `roadmap-loop.test.mjs` and
  `roadmap-loop-conductor.test.mjs`, with one shared helper in `roadmap-loop-fixtures.mjs`
  ([tasks.md](tasks.md), "Tests").
- **Release note**: a patch of `devkit-openspec` ([release.md](release.md)).

Non-goals (requirements.md, Out of scope): how other roadmaps' lines (the `heldBy` loop, AC-18 of
coordination-panels) and archived lines are read; the state command; the tick's claim rules (a tick
may claim an open change whose files this checkout cannot read, as it can today); a change open in a
worktree whose branch is not its id. That last case never reaches the read: the existing rule shows it
blocked as `wrong-branch` (spec "A roadmap line the loop cannot place is shown blocked"). So AC-2's
fixture is a change whose script this checkout cannot read, which raises `FlowUsageError` in the read.

## Acceptance criteria

<!-- Copied from requirements.md, with their ids. -->
- AC-1: with an open line of a roadmap whose next action throws `LoopUsageError`, `status --board` exits 0 and prints every roadmap's board; that line sits under `stuck` with the reason `line.unreadable` and the error text.
- AC-2: the same for a `FlowUsageError`, raised by a change whose script (`schema`) names no known flow. A change open in a worktree whose branch is not its id is already shown blocked as `wrong-branch` and never reaches this code.
- AC-3: the text `status` exits 0 and lists that line in the blocked block with the same reason, in pt-BR and en.
- AC-4: any other error from the next action still stops the command.
- AC-5: the roadmap decision of a run (`next`) and the stop lock read the line through the same collection, so with an unreadable line they now exit 0 instead of 3: the line keeps its place, is shown blocked and is handed no stage or start, and nothing else on that decision changes. The typed conducted `run` and its tick are not changed: their output is the same whether the line can be read or not (T18). A tick that skips an unreadable line is a follow-up, not part of this change.
- AC-6: every other board is as without the unreadable line.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-coordination`: adds the requirement "A roadmap line whose change cannot be read is shown
  blocked" (the boards, the run, the tick and the stop lock with such a line;
  [specs/roadmap-coordination/spec.md](specs/roadmap-coordination/spec.md)).

Behaviour this change brings: the stop lock reads the roadmap again. In a run that records no task it now refuses a stop while another line is ready; before, the read failed and every stop was let through (tests T16 and T17).

## Impact

- **`devkit-openspec`**: `plugins/openspec/hooks/roadmap-loop.mjs` (`collectRoadmap`, `entriesOf`,
  `boardPlaces`) and the message table of `plugins/openspec/hooks/change-loop.mjs` (one key, two
  languages). The stop hook of a run that records no task (`roadmapStopDecision`, through `guard.mjs`)
  now refuses a stop while another line is ready, where it let the stop through on the error.
- **`devkit-panel`**: no file changes; the roadmap panel receives every board again, with the line under
  Stuck and its reason.
- **Tests**: the three test files above and `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`;
  `scripts/test-map.json` is not edited (no test file is added or moved).
- **Dependencies**: coordination-panels (archived 2026-11-29: the JSON board, the `heldBy` catch of
  AC-18).

## Exit criteria

`node scripts/test-suite.mjs --own-files && python3 scripts/check.py` (the evidence gate, ADR 0036),
each touched test file alone through `node scripts/test-suite.mjs <file>`, and
`openspec validate board-survives-unreadable-line --type change --strict` exit 0, each with its own row
in `evidence.md`. The real run of `node plugins/openspec/hooks/roadmap-loop.mjs status --board` and
`status` on a scratch project with an unreadable own line (exit 0, every board) is in `evidence.md`
before the first review round. No whole-suite run: the train runs it at the merge.

## Decisions cited

ADR 0042 (`docs/adr/0042-coordination-panels.md`), decision 2: one placing feeds both boards, and a stuck
row carries its reason. ADR 0039 (`docs/adr/0039-multi-roadmaps.md`), decision 7: a line the loop
cannot start is blocked with its reason and never started. ADR 0044
(`docs/adr/0044-helper-conductor.md`), decision 3: a tick claims from its run file, unchanged here.
ADR 0034 (the release note), ADR 0036 and ADR 0037 decision 5 (the selective gates). No new ADR. Open
decisions inherited: none (the repository keeps no open-decisions log; requirements.md has no open
question).
