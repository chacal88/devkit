Verdict: rejected
Commit: 05dd43faaa4de13db79f5096f1fa80c521587d40

## Quality review — citation-scan-oversized-file (round 1)

### Findings

- [important] plugins/openspec/hooks/deliver-check.mjs:2990 — GIT_DIFF_OPTS overrides `-U1` (seen on git 2.50.1: `GIT_DIFF_OPTS=-u0` or `--unified=0` yields a `-U0` hunk), so a wrapped citation with one added line passes unread again, against the new 'counts when the branch adds at least one of its lines' and 'whatever git's diff settings say' - fix: spawn this diff with `env: { ...process.env, GIT_DIFF_OPTS: '' }` (an empty value restored `-U1` in the same probe) and add one test with the variable set
- [nit] plugins/openspec/hooks/deliver-check.mjs:3010 — A branch that only deletes the blank line between `Amends ADR` and `[other].` creates a wrapped citation with no added line, so it is not counted; this matches the spec wording and was not read before either, and could be noted in the retro
- [praise] plugins/openspec/hooks/deliver-check.mjs:2999 — An unreadable head file fails closed: only an empty `ls-tree` answer or a gitlink is skipped and anything else throws through the existing ReleaseError path, so the checker, the step and the join refuse alike
- [praise] plugins/openspec/hooks/deliver-check.mjs:2955 — `DIFF_SETTINGS` and `DIFF_PLAIN` are one definition read by both `citationsOf` and `contentTouched`, instead of a second copy of the flags

### What was checked
- Correctness of `citationsOf` and `hunksOf`: the skip cases (deleted path, old name of a rename, gitlink, NUL byte under the buffer), the overlap rule, hunk separation, the blank context line.
- `contentTouched`: the added flags; its `catch` still answers touched. A wider context from GIT_DIFF_OPTS only widens its ranges, so it errs toward touched.
- Tasks against the code and records: the gate, red, green, real-git, mutation and command-run records agree with `evidence.md`; the recorded sha256 of `deliver-check.mjs` matches the file at HEAD. The deviation of task 1.9 (mutations run by the session in a scratch copy) is declared in `evidence.md`, limit (c).
- No test or suite was run, as the round asked. The only runs made were `git diff` probes in a scratch repository under the session scratchpad, for F1.

### Acceptance
AC-1 to AC-9 each have a recorded result under `proof/` or a fixed-string count in `evidence.md`; AC-1 and AC-2 also have the real run of `--assign` and `--merge` (exit 2 with the named error, head unchanged, clean status). AC-6 holds in a default environment and not under GIT_DIFF_OPTS (F1).

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
