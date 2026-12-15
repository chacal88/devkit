<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> `show` in `plugins/openspec/hooks/release-merge.mjs` judges `git show` by its status alone, so a result of status 0 that carries `error` (ENOBUFS over the 64 MiB buffer) passes as file text; treat a result with `error` as no file, with a test. No other behaviour changes.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
