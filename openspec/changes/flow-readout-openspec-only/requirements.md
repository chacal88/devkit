<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] flow-readout-openspec-only (after: train-draft-boarding) — found by the reviews of train-draft-boarding (2026-12-05): `flow-check.mjs` reads a conducted run's openspec/-only pull request as `draft-pr` or `boarded` although it boards no train, and no flow-check test pins that a draft with auto-merge on reads `disable-auto-merge` first. The readout follows the checker, with a test for each. Tests: the openspec/-only readout and the draft with auto-merge in `plugins/openspec/hooks/flow-check.test.mjs`, beside `flow-check delivery train: a draft change waits for the owner`.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
