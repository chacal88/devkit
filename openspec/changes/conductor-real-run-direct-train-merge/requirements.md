<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> conductor-real-run-direct-train-merge (after: helper-conductor) — found by helper-conductor's real-run summary after round 5 (2026-11-30, `openspec/changes/helper-conductor/proof/real-run-summary.md`): the `merge-train` step (design D-38 (a)1, defect 15) was not exercised: in round 5 both trains' checks were still running at the read, so GitHub's auto-merge merged them. A real run with a train whose check is green before the read (a check that ends at once), reading the merge commit's body on `main`, the three equal SHAs and `train-end merged`.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
