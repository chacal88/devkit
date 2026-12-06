<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> train-failure-record-first-red (openspec/roadmaps/train.md): after the first red train that carries a report, read its record and openspec/trains/<n>/ and record whether the failing test and its error were found without rebuilding the train's head; its test: the record of that train names the test and its error. Train 67 is that train (run 1 red on kit-manifest-stale-digest, #290).

## Assumptions

Confirmed by the coordinator's session on the owner's standing delegation (the owner does not answer the grill).

- The only red train that carries a report is train 67: `openspec/trains/67.md` (run 1 failed, `kit-manifest-stale-digest`, #290) and `openspec/trains/67/change-kit-manifest-stale-digest__plugins.compozy.kit.scripts.gen-agents.test.mjs.tap`. Trains 68 and earlier passed or hold no report.
- "Found without rebuilding the head" means: from the record and its folder alone, with no checkout of the head `6e804501932255ca328a37e2908139433190613a` and no rerun, a reader names each failing test and its error.
- The reading is recorded as text under the change's `proof/`; no code, spec or test changes. The roadmap line is ticked in `openspec/roadmaps/train.md`.
- A gap the reading finds becomes a new line of `openspec/roadmaps/train.md`, not a fix in this change.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `proof/first-red-reading.md` names train 67's four failing tests (file, test name, first error line), each quoted from `openspec/trains/67.md` and matched by a line of the TAP file under `openspec/trains/67/`, and states found or not found for each.
- AC-2: the proof states the verdict on the line's test (the record of that train names the test and its error), and any gap it saw, each with the line of the record it concerns.
- AC-3: the line `train-failure-record-first-red` of `openspec/roadmaps/train.md` is ticked with the verdict, and `python3 scripts/check.py` passes.

## Out of scope

- Changing the record's format, the report or the departure; a gap is a roadmap line.
- Trains whose records hold no report.
