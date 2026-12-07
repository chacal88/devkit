<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> fake-gh-writes-whole (after: train-record-body-bound) — found by train-record-body-bound (2026-12-06): the simulated `gh` of `test-fixtures.mjs` wrote its contents answer with `process.stdout.write` and `process.exit` in one line, which a Mac pipe cut at 64 KiB (train 72); the same pattern stays in the plain fake `gh` (the `pr view`, merged-list and fixture answers) and the fake `claude`, with small answers today; give them one whole-write helper; its test: no fixture script of `test-fixtures.mjs` writes and exits in one line

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
