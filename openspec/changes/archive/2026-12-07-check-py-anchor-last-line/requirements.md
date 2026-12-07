<!-- devkit-stage requirements result=passed attempt=1 commit=72b8ea3ca59e29d4368b5b074d7bdd54385bff4c -->
# Requirements

## Request

> check-py-anchor-last-line (after: coordination-cleanup) — review nit of coordination-cleanup (2026-12-06): `scripts/check.py` splits the file at its anchor and reads the next line, which raises an IndexError when the anchor is the last line; guard it and pin the case with a test.

## Assumptions

- The fault is in `scripts/check.py` (the NOT_IDS parity check, `source.split(anchor, 1)[1].split("\n")[1]`): when `export function locateChange(root, id) {` ends `deliver-check.mjs` with no newline after it, the split yields one element and `[1]` raises `IndexError`.
- The guard turns that case into one named problem line in the existing style, `<rel>: no rule line after the `<anchor>` anchor in <where> to compare NOT_IDS with`; the checker never crashes.
- The pin is one test in `plugins/openspec/hooks/guard.test.mjs` next to the other `check.py panel parity` tests, built with the existing `parityProblem` helper. No new test file, so `scripts/test-map.json` needs no edit.
- No behaviour changes for a `deliver-check.mjs` whose anchor has a line after it.

## Acceptance criteria

- AC-1: with `deliver-check.mjs` cut right after the anchor (anchor is the last line, no newline), `python3 scripts/check.py` exits 1 with a problem line naming the missing rule line, and no traceback.
- AC-2: the repository's own files still give no problem, and every existing `check.py panel parity` test passes unchanged.
- AC-3: a test in `guard.test.mjs` pins AC-1 and goes red on the unguarded code.

## Out of scope

- Any other check in `scripts/check.py`; the `locateChange` rule itself; the panel's `grammar.ts`.
