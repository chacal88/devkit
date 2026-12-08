<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> found by the code-quality and test-coverage reviews of train-head-orphan-registration (2026-12-07), a nit: H25 of `train-head.test.mjs` relies on `chmod 500` blocking deletion, which does not hold for root; its test: H25 skips itself when `process.getuid() === 0`, and still passes as a normal user

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The edit is in `plugins/openspec/hooks/train-head.test.mjs` only: test H25 gets an early return on
  `process.getuid() === 0`, printing a diagnostic line. A `node:test` `skip` option cannot land:
  `check_no_skipped_tests` of `scripts/check.py` (the suite runs every test, ADR 0026) refuses a skipped
  test under `plugins/` outside `plugins/compozy`. The owner's delegate chose the early-return shape
  (2026-12-08), so the request's `skips itself` is delivered as an early return.
- H25 relies on `chmod 500` blocking deletion of a folder; that does not hold for root.
- No production file changes.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: As root, H25 does not run its body: it prints a diagnostic line and is reported as pass (not
  skipped, not failed); ADR 0026 forbids a skipped test, so the roadmap line's `skips itself` is delivered
  as an early return.
- AC-2: As a normal user, H25 still runs and passes, unchanged in what it asserts.
- AC-3: No behaviour of any other test or of production code changes.

## Out of scope

- Any other test of the file, and any production file.
- A real run as root (not possible on the Mac; evidence gives a reasoned note).
