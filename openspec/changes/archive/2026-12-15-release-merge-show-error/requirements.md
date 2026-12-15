<!-- devkit-stage requirements result=passed attempt=1 commit=3c5b1227136277793c328d7922a816b25f0d36bd -->
# Requirements

## Request

> `show` in `plugins/openspec/hooks/release-merge.mjs` judges `git show` by its status alone, so a result of status 0 that carries `error` (ENOBUFS over the 64 MiB buffer) passes as file text; treat a result with `error` as no file, with a test. No other behaviour changes.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- `show` is the helper at `plugins/openspec/hooks/release-merge.mjs` that returns the text of a file at a revision, or null when the file is not there; null is how every caller already reads "no file".
- A `git show` result whose status is 0 but that carries `error` (for example ENOBUFS over the 64 MiB buffer) is not file text; it counts as no file (null).
- A result with status 0 and no `error` is still read as file text, unchanged.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: When the `git show` result has status 0 and an `error`, `show` returns null, so its callers see no file.
- AC-2: When the result has status 0 and no `error`, `show` still returns the text, and a non-zero status still returns null.
- AC-3: No other behaviour of `release-merge.mjs` changes.

## Out of scope

- Other `spawnGit` calls in `release-merge.mjs` (the `merge-file`, `status` and `sh` helpers) and any other hook file.
- Raising or removing the 64 MiB buffer.
