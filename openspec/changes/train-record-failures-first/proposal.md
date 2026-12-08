<!-- devkit-stage proposal result=passed attempt=1 commit=3fa3d01638026a1fe94573d0fbf77a9905aa3e5e -->
# Proposal

Change: `train-record-failures-first` · Date: 2026-12-07 · Owner: the repository owner · PRD / tech spec: n/a
(sources: `requirements.md`, attempt 1; the roadmap line in `openspec/roadmaps/train.md`; `release.md`).
Script: `devkit-lite`, flow 3 (the owner approves the plan, ADR 0052). Plan base: `3fa3d016` (on `main`
`9d6ed0cc`, train 88). The `devkit-lite` script has no design stage: the how, the test table and the
grep of the tests that pin today's tail are in `tasks.md`.

## Why

A red train's record keeps the last 80 lines of the suite command's output as each failure section's
tail (ADR 0047 decision 1, `FAILURE_LINES` in `plugins/openspec/hooks/train-loop.mjs`). devkit's runner
ends its output with one summary line per test file, `<status> <seconds>s <file>`, then the `suite:` line
(`scripts/test-suite.mjs`, `summary`), so on a suite of some 200 files the 80 lines are nearly all
`pass` lines: train 67 recorded 79 of them before the `suite:` line, and the tail of train 88
(`openspec/trains/88.md`) holds 78 `pass` lines, one `FAIL` line and the `suite:` line, none of the
output that came before. The roadmap line `train-record-failures-first` asks to drop those lines (A-1).

## What Changes

- `plugins/openspec/hooks/train-loop.mjs`: `tailOf` (`:81`) drops every line of the output that starts
  `pass <seconds>s ` (devkit's runner's summary line of a passing file) and then keeps the last
  `FAILURE_LINES` (80) of the rest, in their order (A-2). The `FAIL` and `LEFT` summary lines, the
  `suite:` line, and any other line, one that holds the word `pass` elsewhere or starts `pass` without
  the seconds included, stay.
- `runSuite` (`:86`) is the only caller of `tailOf`, and every red end reads its tail from there: a
  leaver's `## Failure of` section, the base's (`base-red`), a red `depart --update`'s run section, and
  the `stopped(...)` message of `depart --update` (`:848`, A-3), which prints the same `r.output`. No
  second filter is written: the one helper serves every place.
- Texts: the `delivery-train` requirement "The departure hands each suite run a report folder" (delta:
  its text and its scenario "A suite that writes no report" say the 80 lines are counted once the `pass`
  lines are dropped, and two scenarios are added), and the "The record." paragraph of
  `docs/openspec-flow.md` (`:708`, "holding the last 80 lines of the failing run").
- Not changed (A-5, A-1): the 80-line window, `parseTrainRecord`, `readFailureDetails`, the record's
  layout (the tail stays the section's first fenced block), `renderDetails`, the list budgets of ADR 0047
  decision 5, `boardedSet`, `train-head.mjs`'s own tail (`lastLines`, `TAIL_LINES`) and ADR 0047.

## Acceptance criteria

- AC-1: A red run whose output holds `pass` lines and a `FAIL` line leaves a `## Failure of` tail with no `pass <seconds>s <file>` line, and with the `FAIL` line and the `suite:` line.
- AC-2: A line that only contains the word `pass` elsewhere (not as a summary line start) stays in the tail.
- AC-3: The tail holds the last 80 lines after the `pass` lines are dropped, so lines older than the old window show when `pass` lines took its room.
- AC-4: A run with no `pass` line keeps the tail it has today.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `delivery-train`: the requirement "The departure hands each suite run a report folder" counts its 80
  lines once the lines that start `pass <seconds>s ` are dropped; its four scenarios stay (the first one
  reworded the same way) and two are added (the `pass` lines leave the tail; the window counts the lines
  left).

## Impact

- `devkit-openspec` (`plugins/openspec/hooks/train-loop.mjs`): one filter inside `tailOf`. Patch release
  (`release.md`).
- Tests: six new tests in `plugins/openspec/hooks/delivery-train-depart-failures.test.mjs`, one per
  condition (`tasks.md`, test table). No existing test asserts a tail that holds a `pass <seconds>s `
  line; the tests that pin today's tail and stay green unchanged are listed in `tasks.md` (grep table).
  No test file is added or moved, so `scripts/test-map.json` is not edited: it already maps
  `delivery-train-depart-failures.test.mjs` to `train-loop.mjs` in `files` and `direct`.
- Docs: `docs/openspec-flow.md` (one clause of "The record."); `openspec/specs/delivery-train/spec.md`
  through the delta at the archive.
- Decisions cited: ADR 0047 (decision 1, the 80-line tail of a run with no report; decision 5, the list
  budgets, untouched; its rejected alternative "parse the suite's output in the departure", which this
  change does not take: the filter extracts nothing and only drops lines of one fixed shape, so another
  runner's output that holds no such line keeps today's tail, AC-4); ADR 0022 (decisions 5 and 7, the
  record and the failure attached); ADR 0026 (the runner's summary); ADR 0034 (the release note: no
  version bump here); ADR 0036 and ADR 0037 (the gates); ADR 0052 (the owner's plan approval on flow 3).
- No new ADR, and ADR 0047 is not edited (requirements, triage answer 2 and A-4): the window stays 80
  lines and the record's layout is unchanged.
- Dependencies: `train-record-list-budget` (delivered in train 88; it edited `renderDetails` and
  `writeTrainRecord`, which this change does not touch). No open decision is touched.
