<!-- devkit-stage requirements result=passed attempt=1 commit=a000586a83deb1da5ddf494ad0a0e08fabd04d67 -->
# Requirements

## Request

> declared by the retro of grill-answer-closes-requirements-header (2026-12-08): `recordAnswer --close` writes `requirements.md` before `updateRunRecord`, so a failing record write leaves the header `passed` with no answer recorded; write the record first or roll the header back, with a test for the failing write (nit of both reviewers of the change)

## Assumptions

- A1: The fix is in `recordAnswer` of `plugins/openspec/hooks/change-loop.mjs` only; `updateRunRecord` and `closeRequirementsHeader` do not change.
- A2: The header is written first and rolled back when `updateRunRecord` throws: the original `requirements.md` text is written back and the error is rethrown. The record is not written first because `applyAnswer` appends to `answers.grill`, so after a failing header write a retry would record the answer twice.
- A3: Without a failure, `--close` behaves as before (header `passed`, answer recorded, `closed: true`); the other gates and `tasks.md` ticks are untouched.

## Acceptance criteria

- AC-1: When the run record cannot be written, `record-answer --gate grill --close` exits non-zero, `requirements.md` is byte for byte what it was (header still `result=pending`) and no answer is recorded.
- AC-2: When the run record is written, `--close` still turns the pending header to `passed` and records the answer (the success path).
- AC-3: A test for AC-1 makes the run record folder unwritable and guards itself as root (early return with a `t.diagnostic` line, no `skip`), as `docs/conventions.md` states.

## Out of scope

- Other gates, `tasks.md` ticks, `updateRunRecord`.
