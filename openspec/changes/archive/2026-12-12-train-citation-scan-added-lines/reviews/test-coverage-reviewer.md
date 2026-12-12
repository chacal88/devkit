Verdict: approved
Commit: 4976e7e0c84dce3e0774eb0c5ff04385b6c2d3a0

## Coverage analysis — 2265d4dd..HEAD (train-citation-scan-added-lines, round 2)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:2949 — [7] diff -> parse seam failed open under diff.external, GIT_EXTERNAL_DIFF or a textconv driver with no test going red; now `--no-ext-diff --no-textconv`, pinned by three real-git tests in release-note.test.mjs (M5 and M6 red in proof/mutation-phase-2.txt). · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [important] plugins/openspec/hooks/deliver-check.mjs:2949 — [5] `-c color.diff=false` was pinned by no test; now the `color.ui always` test in release-note.test.mjs:323 goes red without it (M7). · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [nit] plugins/openspec/hooks/deliver-check.mjs:2954 — [4] the merge-base argument of the -U0 call was not guarded against a base that advanced; now `AC-1 state` (release-note.test.mjs:362) removes and rewords base lines after the branch point and goes red with `tip` (M11). · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [nit] plugins/openspec/hooks/deliver-check.mjs:2953 — [4] a `-diff` text file was skipped by the numstat filter; the filter is gone, `--text` reads it, and the `-diff attribute` test (release-note.test.mjs:331) goes red without `--text` (M8). · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [nit] plugins/openspec/hooks/deliver-check.mjs:2955 — [3] the NUL filter was not reached by the binary-blob cases; it is now the head-text filter and the only guard, so removing it turns `release-note AC-7 citation` red (M9). · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [nit] plugins/openspec/hooks/release-merge.test.mjs:1093 — [2] weak guard: the AC-4 landed-citation case asserts the `ADR 0002` text that the fixture's main commit wrote and git's merge brought, so of the product only the exit code is checked.
- [praise] plugins/openspec/hooks/deliver-check-own-files.test.mjs:542 — The phase-1 cases pin the checker, step and join seams in both directions (base example ignored, added line refused), the removed line and the `++` line.
- [nit] plugins/openspec/hooks/deliver-check.mjs:2960 — [3] the `text !== null` guard has no test I found: no noted-release case deletes a base file that holds citations, so rewriting the filter as `!reader.file(head, path).includes('\0')` would throw on any branch with a deletion and stay green; write in release-note.test.mjs, a noteRepo branch that removes docs/spec.md, then releaseState.
- [nit] plugins/openspec/hooks/deliver-check.mjs:2954 — [2] the spawn-failure arm (`r.error`, e.g. ENOBUFS past the 64 MiB maxBuffer), which the proposal states blocks, has no test; dropping `!r.error &&` alone would not be shown by any case (a null status still throws, so this is not a fail-open today); write in release-note.test.mjs beside the AC-6 state case, or leave as a stated limit.

In-scope surfaces: `plugins/openspec/hooks` (`deliver-check.mjs` `citationsOf` and its call in `releaseStateAt`, four test files and `git-fake.test.mjs`) and `scripts/git-fake.mjs`.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; this review ran no test and no mutation, mutation runs: 0):

- external diff, environment, textconv and colour settings -> caught by the four `AC-2 settings` tests (real git)
- `-diff` attribute and binary-on-base file -> caught by `AC-2 settings: ... -diff attribute` and `AC-2 state: ... binary on the base`
- path starting with `:` -> caught by `AC-2 state: ... starts with a colon`
- failing `git diff` -> release state -> caught by `AC-6 state`
- error state -> checker, with and without a train -> caught by `AC-6 row N4` (deliver-check-own-files.test.mjs)
- error state -> step and join (`numberRelease`) -> caught by `AC-6 step and join`
- merge base of the `-U0` call -> caught by `AC-1 state`
- fake git answers the new flags -> caught by `F-1 reads: diff -U0 ...` in git-fake.test.mjs
- deleted file in the changed list, spawn failure of `git diff` -> no case found (nits above)

The pass, red and mutation counts come from the change's own records: `proof/red-phase-2.txt` (9 expected failures on phase 1), `proof/mutation-phase-2.txt` (M5 to M12 red), `proof/green-five-files.txt` and `proof/green-five-files-real.txt` (451 of 451), `proof/gate-own-files-phase-2.txt` (83 files, 5591 of 5591).

### Well covered

- Each guard the phase-2 fix added against a hidden added line has a test that a single removal turns red (M5 to M9, M12).
- AC-6 is pinned at the three consumers: the state, the checker and the step and join, the last also asserting that nothing is committed.

### Summary
- 8 findings (0 blocking, 2 important, 6 nit) + 1 praise; open: F6, F8, F9; fixed: F1, F2, F3, F4, F5; refuted: none
