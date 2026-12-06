<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> train-leave-argument-checks (after: train-draft-boarding) — found by the code-quality review of train-draft-boarding (2026-12-05): `depart --leave 12 --why --update` reads `--update` as the reason and departs a new train instead of refusing the forgotten reason, and the exported `depart` accepts a number given twice that the command line refuses. Both are refused, with a test each. Tests: both refusals in `plugins/openspec/hooks/delivery-train-after.test.mjs`, beside T22.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
