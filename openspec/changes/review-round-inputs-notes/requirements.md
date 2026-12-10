<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> review-round-inputs-notes (after: review-round-agents-path-input-helper) — declared by the retro of review-round-agents-path-input-helper (2026-12-09): `review-round.mjs inputs` writes `consolidate.json` with an empty `notes` list, so a round's note (`Workflow result invalid: ...`, `Workflow lost: ...`) is added by hand; `inputs` accepts a `notes` list at the `finish` stage and writes it to `consolidate.json`. Test: a `finish` run with notes writes them, one without leaves the list empty.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
