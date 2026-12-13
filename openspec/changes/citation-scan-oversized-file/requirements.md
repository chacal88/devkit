<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> citation-scan-oversized-file (after: train-citation-scan-added-lines) — left open by train-citation-scan-added-lines (2026-12-12): `citationsOf` in `plugins/openspec/hooks/deliver-check.mjs` skips without a word a head file that `git show` cannot read (over the 64 MiB buffer), so an added citation in it is never checked; make that read block with an error, with a test.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
