Verdict: rejected
Commit: 2265d4ddd12f404a9bb48c9b4ae2c5d9d13a3a82

## Coverage analysis — origin/main...HEAD (train-citation-scan-added-lines)

### Findings

- [important] plugins/openspec/hooks/deliver-check.mjs:2949 — [7] diff -> parse seam fails open and no test goes red: with diff.external (repo or user-global, e.g. difftastic), GIT_EXTERNAL_DIFF or a textconv driver, `git diff -U0` yields no patch hunks (reproduced on git 2.53.0 with diff.external=true and a textconv of head -n1: empty output; GIT_EXTERNAL_DIFF: helper output only), so a branch adding `Amends ADR [other]` passes the checker, step and join unlanded (AC-2), where the base read the file itself; tasks.md H-1 declares the limit for a repository setting but not the silent pass, the user-global or the env form (without that declaration I would score it 8) - write in: deliver-check-own-files.test.mjs, the AC-2 row N4 case under realGit(t) with `git config diff.external true`; the fix (--no-ext-diff --no-textconv) also needs those flags in scripts/git-fake.mjs, which refuses unknown ones
- [important] plugins/openspec/hooks/deliver-check.mjs:2949 — [5] `-c color.diff=false` is pinned by no test: drop it and, with color.ui=always or color.diff=always, every patch line starts with an escape code (confirmed on git 2.53.0), no added line is read, an unlanded citation passes and the suite stays green (no *.test.mjs sets a color config and the tests of this scan's configuration run on defaults) - write in: deliver-check-own-files.test.mjs, the AC-2 row N4 case under realGit(t) with `git config color.ui always`
- [nit] plugins/openspec/hooks/deliver-check.mjs:2954 — [4] the merge-base argument of the new -U0 call: with `tip` there instead, a base that advanced and removed or reworded an example line in a file the branch also edits makes that line read as added (a false refusal, AC-1); none of the new AC-1 cases advances the base past the branch point - write in: release-merge.test.mjs, notedRepo with a main commit that removes an unlanded example line after the branch forked
- [nit] plugins/openspec/hooks/deliver-check.mjs:2953 — [4] a text file marked `-diff` or `binary` in .gitattributes gives a `-\t-` numstat row and is now skipped, although the base read its text (it has no NUL), so a citation added to it passes unlanded; no test names this case and the plan speaks only of binary files - write in: release-note.test.mjs beside the binary-blob case, or state the limit
- [nit] plugins/openspec/hooks/deliver-check.mjs:2955 — [3] the NUL filter on the added text is reached only by a file git calls text (NUL past the first 8000 bytes) with a NUL on an added line; the existing binary-blob cases are already stopped by the numstat row or by the patch having no hunk, so removing the filter leaves them green
- [nit] plugins/openspec/hooks/release-merge.test.mjs:1093 — [2] weak guard: the AC-4 landed-citation case asserts the `ADR 0002` text that the fixture's main commit wrote and git's merge brought, so of the product only the exit code is checked; it was green on the base and no line of this diff can change the asserted text
- [praise] plugins/openspec/hooks/deliver-check-own-files.test.mjs:542 — the new cases pin the three seams that matter (checker, step, join), both directions (base example ignored, added line refused), the removed line and the `++` line; the recorded red run and mutations M1 to M3 show them failing for the right behaviour

In-scope surfaces: `plugins/openspec/hooks` (`deliver-check.mjs` `citationsOf` and `addedLinesOf`, and its four test files), `docs/openspec-flow.md` (one sentence).

Blocking gaps (8-10 without a plan): 0

Seams checked (read, not run; mutation runs by this review: 0):

- checker (`releaseState` -> `nextStep`) with a base example -> caught by `AC-1 row N4`
- `--assign` step with a base example -> caught by `AC-1 assign`
- `--merge` join with a base example -> caught by `AC-1 join`
- added line in a file the base holds -> caught by `AC-2 row N4`, `AC-2 join`
- removed line not read -> caught by `AC-3 row N4`
- hunk tracking versus the `+++` header -> caught by `AC-2 row N4: ... starts with ++`
- note changelog text still read whole -> caught by the existing `release-note AC-7 citation: a changelog body ...` refusal
- whole-file readers unchanged (`citedAt`, rewrite) -> `AC-4 state`, `AC-4 assign: the change's own ADR ...`
- git diff output under user or repository configuration (external diff, textconv, color) -> gap (F1, F2)
- merge base passed to the new `-U0` call -> gap (F3)

The only behaviour checks run here were `git diff` calls in a throwaway repository under the scratchpad, to confirm F1, F2 and F4. No test file was run; the pass counts quoted come from the change's `evidence.md` and `proof/`.

### Well covered

- AC-1 on all three entry points, each red on the base and red again under mutation M3 (`proof/mutation.txt`).
- AC-3 and the `++` line, each with its own recorded mutation (M1, M2).

### Summary
- 6 findings (0 blocking, 2 important, 4 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
