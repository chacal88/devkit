<!-- devkit-stage requirements result=passed attempt=1 commit=8e03e54c4c2f84e3121171995fedc90e5b3eba99 -->
# Requirements

## Request

> check-py-anchor-blank-tail-test (after: check-py-anchor-last-line) — review nit of check-py-anchor-last-line (2026-12-07): add a third edit to the loop of the anchor test in plugins/openspec/hooks/guard.test.mjs, the cut text plus two line breaks, to pin the named problem for an anchor followed only by blank lines.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The only test file edited is `plugins/openspec/hooks/guard.test.mjs`: the loop of the test `check.py panel parity: a deliver-check.mjs that ends at the locateChange anchor is a NOT_IDS problem, named` gains a third edit, `(t) => cut(t) + '\n\n'`, and the comment above it names that variant (V3).
- `scripts/check.py` does not change: its `not any(line.strip() for line in after)` condition already names this case, so the new variant pins behaviour that exists and is green on the current code.
- The third variant expects the same named problem as the other two and no `Traceback` or `IndexError` (the loop's assertions).
- No new or moved test file, so `scripts/test-map.json` needs no edit; no pack changes.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: the anchor test runs three edits, the third being the cut text plus two line breaks, and passes on the current `scripts/check.py`.
- AC-2: with the blank-only condition of `scripts/check.py` temporarily replaced by a line count (`if len(after) <= 1:`), the test goes red on the third edit; the replacement is then removed.
- AC-3: the diff of `plugins/openspec/hooks/guard.test.mjs` against `origin/main` touches only that comment and that loop's list, and the file's tests pass.

## Out of scope

- `scripts/check.py`, every other parity test and the `locateChange` rule.
