<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> lite-plan-approval-loose-ends-nits (after: lite-plan-approval-loose-ends) — found by the reviews of lite-plan-approval-loose-ends (2026-12-07), three nits: `readsByPlan` of `deliver-check.mjs` tells a by-plan answer by the presence of its `plan` key, so a `plan` field added later to the readiness answer flips every caller of `changeApproval`; no test pins `changeApproval` on a flow that declares both a readiness and the short script's approval (the by-plan reading runs first); and the refusal of `recordApproval` in `change-loop.mjs` for a readiness approval with no `readiness.md` has no test; give the by-plan answer an explicit field (or have `changeApproval` return the kind), and add the two tests. Tests: `plugins/openspec/hooks/deliver-check-records.test.mjs` and `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
