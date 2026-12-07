Verdict: approved
Commit: 7c7736c5fa6daf1b0235e5e8bf35a9e44ff496b1

## Quality review — check-py-anchor-last-line (round 1)

### Findings
- [nit] scripts/check.py:255 — the guard also fires for an anchor followed only by blank or whitespace lines, not only for "anchor is the last line". No test pins that third shape (the H-2 test covers no newline and one final newline). Optional: add a `'\n\n  \n'` variant to the loop in guard.test.mjs:800-809.
- [nit] scripts/check.py:255-258 — an anchor followed by a blank line and then a rule line still reads `after[0]` (blank), so it reports "differs" and not "no rule line". This matches the old behaviour, so it is consistent and needs no change.
- [praise] plugins/openspec/hooks/guard.test.mjs:800-809 — the test loops over both end-of-file variants (V1, V2) through the existing `parityProblem` helper. The helper now returns `r` so the test also asserts no `Traceback` or `IndexError`. No new test file, so `test-map.json` needs no edit.
- [praise] scripts/check.py:253-258 — a minimal guard in the existing problem-line style. It keeps the old `after[0]` comparison, so no behaviour changes where the rule line exists. The result is a named problem and no crash.

### Summary
- 4 findings (0 blocking, 0 important, 2 nit) + 2 praise
- Justification: I read the 2-file product diff against requirements AC-1 to AC-3. The guard replaces `split("\n")[1]` (IndexError when the anchor ends the file) with a slice, and `[1:]` is safe on a one-element list. The scope matches the declared files. `python3 scripts/check.py` on this head prints "all checks passed", so AC-2 holds for the repository's own files. proof/ holds red.txt, green.txt, ac-1-real-run.txt, real-git.txt and gate-evidence.txt. I did not re-run the suite, as instructed, and relied on the caller's reported 1324/1324 and 260/260.
