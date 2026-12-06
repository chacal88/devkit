<!-- devkit-stage requirements result=passed attempt=1 commit=79ab2044ce18966bffb61267adecb12985e474c7 -->
# Requirements

## Request

> roadmap-named-nits (after: multi-roadmaps) — review nits of multi-roadmaps (2026-11-29), none blocking: `parseRoadmap` drops a malformed `after:` token (`Alpha/x`) without a problem line, so the line loses its dependency silently; `runFileOfChange` re-reads every run file once per id (`stateEntries` calls it per id); the D-13/D-14 text pins in `guard.test.mjs` pin long literal sentences, so a reword turns them red; `DEFAULT_RUN_FILE` in `roadmap-named.test.mjs` is a hand-written copy of what `emptyRun()` returns and can drift. The train's tick of a change from a named roadmap file (design R-4, a non-goal of the change) is the roadmap item that follows.

## Assumptions

- Confirmed by the coordinator under the owner's standing delegation, 2026-12-06: yes to the five proposals below.
- `parseRoadmap` in `plugins/openspec/hooks/guard.mjs` keeps each refused `after:` token on its item; `crossProblems` reports it as a new problem key `after-malformed`, with a message `line.after-malformed` in both languages of `change-loop.mjs`. A line with that problem is unresolved and stays blocked, like the other cross problems.
- `runFileOfChange` in `plugins/openspec/hooks/run-file.mjs` can take an index of the run files built once; `stateEntries` in `change-loop.mjs` builds it once per call. Without an index the function behaves as today.
- The D-13 and D-14 pins in `plugins/openspec/hooks/guard.test.mjs` assert the stable elements (file names, flags, keys), not whole sentences.
- `DEFAULT_RUN_FILE` in `plugins/openspec/hooks/roadmap-named.test.mjs` is built from `emptyRun()` plus the fields the test fixes.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: A line whose `after:` list holds a malformed token (`Alpha/x`) is reported with the problem key `after-malformed` and stays blocked; a line with only well-formed tokens never gets that key.
- AC-2: `stateEntries` reads each run file once per call whatever the number of ids; the entries it returns are the same as before.
- AC-3: The reworded D-13 and D-14 pins pass on today's text, name their invariant in `tasks.md`, and each group goes red under one mutation of its invariant (shown in `evidence.md`).
- AC-4: `DEFAULT_RUN_FILE` is derived from `emptyRun()`; the default-run AC-14 assertion still holds.
- AC-5: No other behaviour changes.

## Out of scope

- The train's tick of a change from a named roadmap file (design R-4): the roadmap item that follows.
