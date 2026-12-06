<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> suite-tmpdir-symlink (after: train-head-gate) — found by train-head-gate's merge of trains 42 and 43 (2026-12-05): the case `change-budget AC-1 next at the cap` of `change-loop-remote-state-budget.test.mjs` compares `/var/...` with the resolved `/private/var/...` and fails in a lone run with `TMPDIR=/var/tmp/devkit-suite`; compare resolved paths; its test: `change-budget AC-1 next at the cap` of `change-loop-remote-state-budget.test.mjs`, run alone with the symlinked `TMPDIR`

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
