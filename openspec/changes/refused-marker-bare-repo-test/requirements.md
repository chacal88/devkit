<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> found by the test-coverage review of refused-marker-unwritable (2026-12-07), a nit: `refusedCommits` shares one `git rev-parse` between `--git-common-dir` and `--show-toplevel`, so a failing `--show-toplevel` (a bare repository) also drops the common directory's marker, with no test. Test: in `plugins/openspec/hooks/refused-commit.test.mjs`, a bare repository with a marker in the common directory still holds the push, red when the shared call drops it.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
