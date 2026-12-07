<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> lite-plan-approval-loose-ends (after: lite-plan-approval) — found by the reviews of lite-plan-approval (2026-12-06): `plugins/openspec/schemas/devkit-lite/schema.yaml` is still version 2 while its `flow.json` is 3, `byPlan` is threaded by hand at four call sites, no guard test pins an APPROVED approval whose `Plan:` line is stale, and the CompozyOS ask path is proved only by real-run case 8a. Bump the version, pass `byPlan` from one helper, and add both tests. Tests: `plugins/openspec/hooks/guard.test.mjs`.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
