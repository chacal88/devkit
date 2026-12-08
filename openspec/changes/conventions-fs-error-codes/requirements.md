<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of train-head-orphan-registration (2026-12-07): H25 asserted `EACCES|EPERM` and failed on macOS with `ENOTEMPTY`, which cost train 88 four whole-suite runs; `docs/conventions.md` states that a test depending on the error code of a failed filesystem call (chmod, delete, rename) accepts the codes of every platform the trains run on (Linux and macOS) or asserts the effect, and that a test relying on file permissions gets a one-file Mac run (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`) before the change boards; its check: `python3 scripts/check.py` passes with the new paragraph

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
