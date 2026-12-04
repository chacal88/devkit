<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] train-ci-citation-allowlist (after: git-seam-tests) — found by git-seam-tests' delivery (2026-11-29): since train-renumber-links the join rewrites an unnumbered ADR's citations inside the change folder, and the train pull request's `devkit-reviews` (`deliver-check --ci`) refuses a train commit that touches anything but the release files, the CI pin, the roadmap files and `openspec/trains/<n>.md`, so every change with an unnumbered ADR blocks its train (train 32; git-seam-tests numbered its ADR 0041 by hand to pass). Let the allowlist accept the join's own citation rewrites (each rewritten line is the placeholder turned into the number), or have the join number nothing in a change folder, with a test on a train commit that carries such a rewrite.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
