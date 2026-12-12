<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] suite-slot-outside-a-run (after: helper-conductor) — found by helper-conductor's retro (2026-11-30): a whole-suite lock built by hand in a session waited on itself for an hour (its `pgrep -f` pattern matched its own `bash -c` line), the second time this class cost hours (coordinator-loop-fixes, 2026-11-25); `roadmap-loop.mjs test-run` caps tests only in a project whose run file records a task. Let a typed session take the machine's whole-suite or gate slot through `test-run` with no run file (the same ledger, `test-slots.mjs`), so no brief has to build a wait on another process, with a `test-slots.test.mjs` test that two such calls run one after the other and a `CONTRIBUTING.md` sentence naming the command for a whole-suite run.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
