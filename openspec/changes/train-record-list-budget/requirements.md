<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> train-record-list-budget (after: train-record-body-bound) — found by train-record-body-bound (2026-12-06): ADR 0047 decision 5 bounds each name list to 4,000 characters per owner, so a record with many leavers still grows without a record-wide limit, and only the body handed to `gh` is cut; if a single budget for all the lists is wanted, it amends decision 5 and the delivery-train spec; its test: a record of ten leavers stays under one stated number of characters with every owner still named

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
