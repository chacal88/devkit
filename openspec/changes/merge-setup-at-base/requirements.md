<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> merge-setup-at-base (after: helper-conductor) — found by helper-conductor's real run (2026-11-29): mergeSetup (plugins/openspec/hooks/merge-setup.mjs) checks the reviews workflow at the change branch's HEAD, so a /devkit setup done on main while an item is open blocks that item merge-setup until its branch merges main. Reading the file from the base is not the fix: the strict ruleset merges the item only once its branch holds the base, and the pull_request workflow runs from the merge commit, which a conflicting branch does not get. When the file is missing at HEAD and present on origin/<base>, give update-branch (merge the base, as for a branch behind it) instead of stop-merge-setup; the other three items read the repository's settings and stay blocking. With a deliver-check test.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
