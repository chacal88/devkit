<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> fake-gh-rethrow-and-partial-write-test (after: fake-gh-merged-list-exit-test) — found by the test-coverage review of whole-write-eagain-test (2026-12-07), two nits: no test pins the rethrow of a non-`EAGAIN` error of the whole-write loop (`ANSWER_SOURCE` of `plugins/openspec/hooks/test-fixtures.mjs`), so a loop that swallowed every error would hang on a real failure such as `EPIPE` unseen, and no test pins the resume offset after a partial write, since the `EAGAIN` of the first test comes before any byte is written; its test: a preload that throws another error code is exited non-zero with that error and no loop, and a preload that returns half the bytes and then throws `EAGAIN` still gets the whole answer, each red when its branch is dropped

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
