<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> train-record-body-bound (after: train-failure-record) — found by the code-quality review of train-failure-record (2026-12-05): the 4,000-character name lists are bounded per owner, so a record with three leavers of some 1,500 failing files each reaches 67,582 characters, past the 65,536 of a pull request body; give the record one budget for the lists, or cut the body handed to `gh`; its test: a three-leaver record stays under 65,536 characters

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
