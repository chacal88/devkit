<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> plan-short-tmpdir (after: guard-adrs-line-pin-order) — found by guard-adrs-line-pin-order (2026-12-06): its tasks.md named `TMPDIR=/var/tmp/devkit-<change>` for every gate run, and that prefix is longer than the run root `test-suite.test.mjs` allows (100 bytes against 71), so 12 tests of that file failed in the first phase gate; make the planner's text (`plugins/core/agents/change-planner.md`) and its kit copy name a short `TMPDIR` such as `/var/tmp/d`, with a test that the agent text holds no `/var/tmp/devkit-` prefix.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
