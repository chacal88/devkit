Verdict: approved
Commit: 5b21722c3a729d9c5ce96191b75e5deac044cbcb

## Quality review — citation-scan-oversized-file (round 3)

### Findings

- [important] plugins/openspec/hooks/deliver-check.mjs:2990 — GIT_DIFF_OPTS overrides `-U1` (seen on git 2.50.1: `GIT_DIFF_OPTS=-u0` or `--unified=0` yields a `-U0` hunk), so a wrapped citation with one added line passes unread again, against the new 'counts when the branch adds at least one of its lines' and 'whatever git's diff settings say' - fix: spawn this diff with `env: { ...process.env, GIT_DIFF_OPTS: '' }` (an empty value restored `-U1` in the same probe) and add one test with the variable set · fixed in cb090d3ed4cf694dd13981b75f7b30006cc16b29
- [nit] plugins/openspec/hooks/deliver-check.mjs:3010 — A branch that only deletes the blank line between `Amends ADR` and `[other].` creates a wrapped citation with no added line, so it is not counted; this matches the spec wording and was not read before either, and could be noted in the retro
- [praise] plugins/openspec/hooks/deliver-check.mjs:2999 — An unreadable head file fails closed: only an empty `ls-tree` answer or a gitlink is skipped and anything else throws through the existing ReleaseError path, so the checker, the step and the join refuse alike
- [praise] plugins/openspec/hooks/deliver-check.mjs:2956 — `DIFF_SETTINGS` and `DIFF_PLAIN` are one definition read by both `citationsOf` and `contentTouched`, instead of a second copy of the flags
- [nit] openspec/changes/citation-scan-oversized-file/tasks.md, H-1 — H-1 still says 'Two module constants' and 'These two constants are the one definition' after `diffEnv()` was inserted into that list; name the three items
- [nit] plugins/openspec/hooks/release-merge.mjs:224 — `show` here also judges `git show` by status alone (status 0 with ENOBUFS would pass as file text); the proposal's Non-goals cover the rewrite and give-back, but H-1's 'Checked for the same hole' list does not name it, so add it there or leave it for a follow-up
- [praise] plugins/openspec/hooks/release-note.test.mjs:1668 — T22 injects the runner through the existing `useGit` seam and asserts both sides (status 0 with ENOBUFS is null, status 0 without error is the text), so a platform-dependent race has a deterministic test

### What was checked (round 3)
- Commit `2859db66`: `repoReader.file` returns text only for status 0 with no `error`. An over-buffer result that git ends before the kill now reaches the same `null` path as the killed one, so `citationsOf` asks `ls-tree` and throws the `ReleaseError` that names the file. `citationsOf`'s own reads already test `r.error`, and `textAt` reads through `execGit`.
- T22 uses the exported `repoReader` that production calls and restores the runner in `finally`. It is recorded red with the status-only line (the line put back by an edit, as the proof file says) and under M11 (`proof/reader-red-before.txt`, `proof/reader-mutation.txt`).
- Records against the code: the sha256 of `deliver-check.mjs` at `2859db66` matches `proof/reader-mutation.txt`; the later difference in that file comes from the merge `ba9d64b1`. No path outside `openspec/` changed after `ba9d64b1`.
- The plan states the fix, the narrowed non-goal (`repoReader.dir`), the corrected assumption about the status, T22 and M11, and `approval.md` records the new approval.
- The merge of `origin/main` at `9a7d7a6d` is not this change's work and was not reviewed.
- No test or suite was run, as the round asked; the results are read from `evidence.md` and `proof/`.

### Acceptance
AC-1 and AC-3 have T22 for the reader, and T1, T2, T11 and T22 are recorded green on real git at `ba9d64b1`. No Linux run exists since the fix (`evidence.md` limit (f)); the pull request's CI shows it after the push.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 3 praise; open: F2, F5, F6; fixed: F1; refuted: none
