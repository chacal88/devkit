<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] suite-lock-in-runner (after: suite-slot-outside-a-run) — found by suite-tmpdir-symlink (2026-12-05): the whole-suite lock of a shared machine is a convention outside the repository, and three runs of one change overlapped it; make `scripts/test-suite.mjs` take and respect a machine lock itself, so a whole run and a selective run never overlap; its test: a `test-suite.test.mjs` case where a selective run started under a held whole-suite lock waits or refuses and names the holder

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
