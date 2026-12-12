<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] request-file-test-barrier-bound (after: request-file-write-race) — review nit of request-file-write-race (2026-12-06): the race tests' barrier child spins on `existsSync(theirs)` with no ceiling; add a 10 second bound so a sibling that dies before writing its ready file fails the test at once, and assert both exit codes.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
