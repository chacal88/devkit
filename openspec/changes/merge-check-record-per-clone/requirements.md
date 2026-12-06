<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> merge-check-record-per-clone (after: helper-conductor) — found by helper-conductor's retro (2026-11-30): the `merge-check` record lives at `<git common dir>/devkit/merge-check/<id>.json` (`plugins/openspec/hooks/change-loop.mjs` near line 1801), so it exists per clone and per machine: a fresh clone of a change's branch (the dispatcher's scratch) stopped at `merge-check` while this clone was at `edit-pr-body` on the same head. Key the record so every clone reads it at the same head (in the change folder, or derived from the pushed head and the base it merged), with a `change-loop-post-merge.test.mjs` test that a second clone at the same head does not ask the step again and one at a new head does.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
