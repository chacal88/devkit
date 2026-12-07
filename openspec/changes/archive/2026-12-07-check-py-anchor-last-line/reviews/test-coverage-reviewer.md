Verdict: approved
Commit: 7c7736c5fa6daf1b0235e5e8bf35a9e44ff496b1

## Coverage analysis — check-py-anchor-last-line (scripts/check.py, plugins/openspec/hooks/guard.test.mjs)

In-scope surfaces: scripts/check.py (NOT_IDS panel parity), plugins/openspec/hooks/guard.test.mjs
Blocking gaps (8-10 without a plan): 0
Seams checked: guard on the line after the anchor, with the anchor as the last line (AC-1) → caught by `check.py panel parity: a deliver-check.mjs that ends at the locateChange anchor is a NOT_IDS problem, named` (both V1 and V2 asserted on exit code 1, the named message, and no Traceback or IndexError); the rule-present path (AC-2) → caught by the repository's-own-files test and the two `copy of NOT_IDS differs` tests (guard.test.mjs:787 and :792) that still run through the `elif` branch; message wording → pinned by the regex in the new test; red before the fix → proof/red.txt shows the IndexError traceback on the unguarded code (mutation runs: 0, not needed)

### Findings
- [nit] boundary not pinned: scripts/check.py:255 treats an anchor followed only by blank lines (`\n\n\n`) as the named problem through `any(line.strip() ...)`. The test covers only "no line break" and "one final line break". A change to `if not after` would still pass both cases, and a file ending `anchor\n\n` would then report `copy of NOT_IDS differs` instead. That is a wrong message, not a crash. Optional third `cut(t) + '\n\n'` edit in the same loop of guard.test.mjs.
- [nit] a blank line right after the anchor with a rule further down reports `copy of NOT_IDS differs` (after[0] is read, not the first non-blank line). That is the same behaviour as before the change, so it is not a gap of this diff.

### Well covered
- Anchor as the last line, no newline → the new test, V1.
- Anchor followed by a single newline → the new test, V2. This is the case that tells `not after` from `not any(...)`.
- No crash → the explicit `doesNotMatch` assertions on `Traceback` and `IndexError`, which are not implied by the exit code alone, since exit 1 is also the code for any other problem.
- The existing no-anchor message and the parity of the repository's own files are unchanged and covered by the existing tests. The `parityProblem` helper returns `r` without changing what the existing callers assert.
