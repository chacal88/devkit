<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> train-head-ci-refused-value (after: train-head-gate) — declared by train-head-gate's readiness (2026-12-05): with the train on, CI judges a `devkit.delivery.train_head` value the delivery checker refuses (an unclosed quote, a `|`) as no key, so `devkit-reviews` passes a configuration the local loop reports as an error; its test: a T16 case of `train-head-gate.test.mjs` where a refused value makes `--ci` exit 1 and name the setting

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
