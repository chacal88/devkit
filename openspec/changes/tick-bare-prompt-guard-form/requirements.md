<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] tick-bare-prompt-guard-form (after: helper-conductor) — found by conductor-real-run-write-refused's real run (2026-12-06, `openspec/changes/conductor-real-run-write-refused/proof/bare-prompt/diagnosis-roadmaprunof.txt`): the tick's prompt hook accepts the bare stored prompt (D-4) but the guard reads a tick only from the scheduler's `<scheduled-task name="devkit-roadmap-tick-...">` envelope, so with the bare prompt the guard did not read the session as a tick and the stage agent's refusal was given but not recorded (no `tick-refusals.jsonl`). That such a session could write the owner's standing answers is an unproved hypothesis. Either the guard reads both forms or the hook refuses the bare one; one real run of the chosen form.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
