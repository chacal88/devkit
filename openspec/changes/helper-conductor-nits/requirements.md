<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> helper-conductor-nits (after: helper-conductor) — review nits of helper-conductor (2026-11-30), none blocking: `tryTakeSlot` of `plugins/openspec/hooks/test-slots.mjs` judges a slot alive by `process.kill(pid, 0)` only, so a reused pid keeps a dead run's slot (bound it with the entry's `at`); `readsAsGate` of `plugins/openspec/hooks/change-loop.mjs` neither flags nor reads near-misses such as `gate:` or `Gate :`; the conductor skill tests of `roadmap-loop-conductor.test.mjs` (lines 2050 to 2138) and of `review-round.test.mjs` pin regexes and exact sentences of `SKILL.md` prose; the `DEVKIT_TEST_CONCURRENCY` ceiling test of `plugins/openspec/hooks/test-suite.test.mjs` (lines 229 to 252) tells one file from two through `PROBE_WAIT_MS` sleeps and can flake on a loaded machine (a marks file with start and end order is steadier).

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
