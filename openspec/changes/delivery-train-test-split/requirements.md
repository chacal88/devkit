<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> delivery-train-test-split (after: train-failure-record) — found by train-failure-record's gate (2026-12-05): `delivery-train-after.test.mjs` and `delivery-train-depart.test.mjs` take 272 s and 190 s inside a concurrency-6 run (150 s and 110 s alone), past the about 180 s of `CONTRIBUTING.md`; split each at a section heading, keeping every test name, with `scripts/test-map.json` edited in the same commit; its test: the same test names pass, and no file passes 180 s in a recorded concurrency-6 run

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
