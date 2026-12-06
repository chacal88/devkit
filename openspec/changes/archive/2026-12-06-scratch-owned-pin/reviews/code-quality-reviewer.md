Verdict: approved
Commit: 7d82f816b296948e41b6f706953a4fbd3078cf1c

## Quality review — scratch-owned-pin (round 1)

### Findings
- [nit] plugins/openspec/hooks/train-head-scratch-fixtures.mjs:9 — The PIN test's comment says it is green while `docs/adr/foo.md` exists, but nothing in S1 runs `node pin.test.mjs`. Today the pin is only checked for being named and tracked. Running it once (exit 0 in the case's worktree) would show the case really is a green pin. · fix: one `spawnNodeSync` of the pin in S1, or drop the "Green while" claim.
- [nit] plugins/openspec/hooks/train-head-scratch-fixtures.mjs:15 — The `gates`, `pr`, `at`, `branch` and `staged` options are passed through to `addChange` and `prove`, but only the default call is tested. This is harmless, and the helper is small. · fix: none needed, or trim the unused options.
- [nit] openspec/changes/scratch-owned-pin/evidence.md — The train-head fake and real runs came before the helper rename. The evidence says so, and `proof/own-files-after-merge.txt` covers the renamed file at HEAD (`suite: 5 files, 427 tests, 427 pass, 0 fail`). The claim stands. Recorded only because the 4 uncounted tests in the whole-suite-by-rename row are disclosed honestly.
- [praise] plugins/openspec/hooks/train-head-scratch-fixtures.mjs:19-27 — The helper writes the approval through `approvalText`, `planDigest` and `namesReleaseTag`, the same readers `record-approval` uses. S1 then proves that editing `readiness.md` breaks `approvalState`, so the case cannot pass by accident (AC-2).
- [praise] scripts/test-map.json — The helper has a `files` entry in the same commit, and the own-files run selects `train-head.test.mjs` through it (AC-3). `proof/own-files-after-merge.txt` shows the selection and a passing run.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 2 praise
- Justification: The diff has a helper, one test and one map entry, and stays inside the declared scope. It builds on the existing `addChange` and `prove` fixtures and duplicates nothing. AC-1 to AC-3 each have real output in `proof/`: S1 passes on fake and real git, and the post-merge own-files gate passes at HEAD. No locked decision is touched.
