<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] push-after-refused-commit (after: commit-trailer-block) — accepted gap of commit-trailer-block (2026-12-05): when devkit-core:commit-and-pr answers `refused` because git reads no trailer after its own commit, the loop's next `push` reads git and not the Outcome line, and would push the refused commit; the loop holds the push while that commit lacks a line the call asked for.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
