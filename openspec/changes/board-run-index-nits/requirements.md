<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] board-run-index-nits (after: board-survives-unreadable-line) — left open by roadmap-named-nits (2026-12-06): `roadmap-loop.mjs#collectRoadmap` re-reads every run file per id and could take the `runIndexOf` index that `stateEntries` now uses; the review's nits: a test of `runFileOfChange` with an index for an id that is on a roadmap line and recorded in no run file, a test with two malformed `after:` tokens on one line (the first is the one named), a one-line comment on the `stateFactsOf` fallback to `readRun`, and a shorter header comment on `readRoadmap` in `guard.mjs`.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
