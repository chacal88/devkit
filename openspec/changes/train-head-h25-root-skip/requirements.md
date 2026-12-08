<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> found by the code-quality and test-coverage reviews of train-head-orphan-registration (2026-12-07), a nit: H25 of `train-head.test.mjs` relies on `chmod 500` blocking deletion, which does not hold for root; its test: H25 skips itself when `process.getuid() === 0`, and still passes as a normal user

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
