Verdict: approved
Commit: a86ce84547fd6047d8997522c140b045ec35086b

## Quality review — citation-scan-oversized-file (round 2)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:2990 — GIT_DIFF_OPTS overrides `-U1` (seen on git 2.50.1: `GIT_DIFF_OPTS=-u0` or `--unified=0` yields a `-U0` hunk), so a wrapped citation with one added line passes unread again, against the new 'counts when the branch adds at least one of its lines' and 'whatever git's diff settings say' - fix: spawn this diff with `env: { ...process.env, GIT_DIFF_OPTS: '' }` (an empty value restored `-U1` in the same probe) and add one test with the variable set · fixed in cb090d3ed4cf694dd13981b75f7b30006cc16b29
- [nit] plugins/openspec/hooks/deliver-check.mjs:3010 — A branch that only deletes the blank line between `Amends ADR` and `[other].` creates a wrapped citation with no added line, so it is not counted; this matches the spec wording and was not read before either, and could be noted in the retro
- [praise] plugins/openspec/hooks/deliver-check.mjs:2999 — An unreadable head file fails closed: only an empty `ls-tree` answer or a gitlink is skipped and anything else throws through the existing ReleaseError path, so the checker, the step and the join refuse alike
- [praise] plugins/openspec/hooks/deliver-check.mjs:2956 — `DIFF_SETTINGS` and `DIFF_PLAIN` are one definition read by both `citationsOf` and `contentTouched`, instead of a second copy of the flags
- [nit] openspec/changes/citation-scan-oversized-file/tasks.md, H-1 — H-1 still says 'Two module constants' and 'These two constants are the one definition' after `diffEnv()` was inserted into that list; name the three items

### What was checked (round 2)
- The fix `cb090d3e`: `diffEnv()` removes `GIT_DIFF_OPTS` and is passed to the `git diff` runs of `citationsOf` and to the two `-U0` reads of `contentTouched`. The other callers of `git()` pass `env: undefined`, which keeps the inherited environment under `execFileSync` and under the fake (`options.env ?? process.env`). The `--numstat` and `--name-status` reads keep the variable; a context width does not change their output, and `evidence.md` limit (e) declares it.
- The fix removes the variable instead of emptying it as round 1 suggested; both leave `-U<n>` in force.
- Tests T18 to T21: each asserts an outcome that its recorded mutation changes (M8 to M10, `proof/mutations.txt`); T18 and T19 run on real git and restore the variable.
- Records against the code: the sha256 of `deliver-check.mjs` at HEAD matches the one in `proof/mutations.txt` and `evidence.md`; `proof/gate-own-files.txt` holds 72 `selected` lines and `suite: 72 files, 5003 tests, 5003 pass`; the change's tests per file are 12, 2, 5, 1 and 1, as `evidence.md` states; after the merge commit `73a4794c` only files in the change folder changed; `tasks.md` has no unticked task.
- The merge of `origin/main` at `31b0f12a` is not this change's work and was not reviewed; `deliver-check.mjs` differs from round 1 only by the fix.
- No test or suite was run, as the round asked; the results are read from `evidence.md` and `proof/`.

### Acceptance
AC-6, which did not hold under `GIT_DIFF_OPTS` in round 1, now has T18 (real git) green on the fixed code and red under M8; AC-5 has T19 for the same variable. The other criteria keep their recorded results.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 2 praise; open: F2, F5; fixed: F1; refuted: none
