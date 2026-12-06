<!-- devkit-stage proposal result=passed attempt=1 commit=none -->
# Proposal

## Why

`train-failure-record` (ADR 0047) made a red train's record carry the failing tests' names, errors and TAP files. Its plan declared one follow-up: after the first red train that carries a report, check that the record is enough. Train 67 is that train: run 1 was red on `kit-manifest-stale-digest` (#290) and its record and folder hold the report.

## What Changes

Reads `openspec/trains/67.md` and `openspec/trains/67/*.tap` as a reader without the train's head would, and records the verdict, with any gap, in `proof/first-red-reading.md`. Ticks the roadmap line. No product code, spec or test changes.

## Acceptance criteria

- AC-1: `proof/first-red-reading.md` names train 67's four failing tests (file, test name, first error line), each quoted from `openspec/trains/67.md` and matched by a line of the TAP file under `openspec/trains/67/`, and states found or not found for each.
- AC-2: the proof states the verdict on the line's test (the record of that train names the test and its error), and any gap it saw, each with the line of the record it concerns.
- AC-3: the line `train-failure-record-first-red` of `openspec/roadmaps/train.md` is ticked with the verdict, and `python3 scripts/check.py` passes.

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

`openspec/roadmaps/train.md` (one line) and this change's folder. No script, test, plugin or spec.
