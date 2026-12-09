<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> two nits of the review of train-join-number-item, none blocking: no named test pins the guard `written.id !== id` in `itemBack` of `release-merge.mjs` (a record holding a join item for another change is left as it is; dropping the id check keeps every test green), and `deliver-check.mjs` compares `Number(null)` as train 0 when the record's file name has no digits (harmless, it only refuses; an explicit null check is clearer).

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
