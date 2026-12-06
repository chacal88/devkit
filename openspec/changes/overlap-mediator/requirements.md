<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> overlap-mediator (after: helper-conductor) — asked by the owner in round 33 (2026-12-04), where three changes of the train roadmap edit the same functions of `train-loop.mjs` and `trainCheck` of `deliver-check.mjs`: when the overlap check of a roadmap run finds two or more changes in flight on the same function, spec requirement or test file, the run starts one read-only mediator on a cheaper model. Each change sends it the functions, requirements, test files and message keys its plan edits; it keeps one overlap map, proposes the order in which the changes land (or which board one train), names the shared helper one change owns and the others reuse, and tells each change what moved when a sibling's plan changes. It edits no file and approves no plan: its proposal goes to the conductor, and plan approval stays where it is. With a test that two overlapping changes get one mediator and a change with no overlap gets none.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
