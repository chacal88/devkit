<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> pr-ready-before-owed-steps (after: request-file-write-race) — found by request-file-write-race's retro (2026-12-06): the session reported PR 274 ready before running `next` to its end, so the owed `edit-pr-body` step (the body lacked AC-1 to AC-6) surfaced afterwards and the train's `depart` saw nothing boarded; make the open-pr step print every step still owed, or have the delivery brief name `next` to the `end` as the only "ready".

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
