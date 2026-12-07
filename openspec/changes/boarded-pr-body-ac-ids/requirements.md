<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> boarded-pr-body-ac-ids (after: train-head-ci-refused-value) — found by train-head-ci-refused-value (2026-12-06): the loop's `edit-pr-body` step stopped the first boarded pull request of the change (PR 347) for missing AC ids, and train 71 did not take it (the cause was not established, the body gap is the one fault seen); the loop writes the AC ids into the body of a boarded pull request before the train reads it, or names the missing ids in its readout. Test: in `plugins/openspec/hooks/delivery-train-next.test.mjs`, a boarded pull request whose body lacks AC ids reads the declared step.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
