<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> roadmap-named-nits (after: multi-roadmaps) — review nits of multi-roadmaps (2026-11-29), none blocking: `parseRoadmap` drops a malformed `after:` token (`Alpha/x`) without a problem line, so the line loses its dependency silently; `runFileOfChange` re-reads every run file once per id (`stateEntries` calls it per id); the D-13/D-14 text pins in `guard.test.mjs` pin long literal sentences, so a reword turns them red; `DEFAULT_RUN_FILE` in `roadmap-named.test.mjs` is a hand-written copy of what `emptyRun()` returns and can drift. The train's tick of a change from a named roadmap file (design R-4, a non-goal of the change) is the roadmap item that follows.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
