<!-- devkit-stage evidence result=passed attempt=1 commit=457e0cd62759241801859886574c8b799a6ec04a -->
Commit: 457e0cd62759241801859886574c8b799a6ec04a

# Evidence: merge-setup-at-base

Verified at HEAD `457e0cd6` (the merge of `origin/main` into the branch), working tree clean outside the new
files under `proof/`. Every suite run used `env TMPDIR=/var/tmp/devkit-suite`, as a background command, with
`df -h /` first (274Gi free) and the lock checked in a separate command before each run.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.4 phase 1 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: exit 0; 24 `selected` lines (each file with its mapped cause, among them `merge-setup.test.mjs`, `deliver-check-merge-mode.test.mjs`, `deliver-check-archive-phase.test.mjs`, `delivery-train-archives.test.mjs`) and 24 `pass` file rows, no `FAIL` or `LEFT`; `suite: 24 files, 1897 tests, 1897 pass, 0 fail, 235.1s, concurrency 10`; the output is `proof/gate-direct-final.txt` |
| 1.4 phase 1 gate | `python3 scripts/check.py` | pass: exit 0, `all checks passed`; `proof/check-py-final.txt` |
| 2.9 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: exit 0; 66 `selected` lines and 66 `pass` file rows, no `FAIL` or `LEFT`; `suite: 66 files, 4383 tests, 4383 pass, 0 fail, 1029.7s, concurrency 10`; the output is `proof/gate-own-final.txt` (see the lock note below) |
| 2.9 evidence gate | `python3 scripts/check.py` | pass: same run as above, exit 0, `all checks passed` (the tree did not change between the two runs) |
| change validity | `openspec validate merge-setup-at-base --type change --strict` | pass: exit 0, `Change 'merge-setup-at-base' is valid`; `proof/validate-final.txt` |

Notes on the runs:

- Lock: `/var/tmp/devkit-suite/whole-suite.lock` was absent before both runs. The `--own-files` run took 17
  minutes (about 03:45 to 04:02); `ls -l` on the lock afterwards shows it was created at 03:48:28 by
  `coordinator-train-64`, so the coordinator's whole-suite run overlapped the second half of this run. The run
  is green (0 fail, 0 `LEFT`), but its time (1029.7s) was taken under that load. The scratch run and
  `check.py` below ran while the lock existed; they are not suite files.
- Local `origin/main` is now at `8dd39578`, ahead of the merged HEAD by the landing of `request-file-write-race`
  (PR 275). `git diff origin/main` therefore lists `request-file.mjs` and its test and the plugin version; those
  are the base's later changes, not this branch's. No fetch was done.
- Real git: the four touched test files were run on real git earlier (`proof/real-git.txt`:
  `suite: 4 files, 184 tests, 184 pass, 0 fail, 126.8s`). It was not re-run at this HEAD, so it is cited from an earlier commit, not new proof;
  the two gate runs above ran the same files on the fake git at this HEAD.

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | workflow only at base, open PR: `update-branch` with the PR number | Scratch repo built with the project's own fixtures (`shipRepo`, ship mode `merge`, `origin/main` holding `.github/workflows/devkit-reviews.yml`, the branch commit dropping it, fake `gh` returning open PR 12 with passing checks); `deliver-check.mjs feat --json` printed `next.step` = `update-branch`, `number` 12, reason `.github/workflows/devkit-reviews.yml is on origin/main and not on this branch; update PR #12 from main`, `merge.setup` = `{ok:false, missing:[the workflow line]}` (`proof/scratch-deliver-check.txt`, section 1). Tests T1, T6, T11, T13 in the gates above; red before the edit (`proof/red-1.txt`, `proof/red-2a.txt`). | pass |
| AC-2 | another fact missing keeps `stop-merge-setup` | T2, T3 (`merge-setup.test.mjs`) and T7 to T10 (`deliver-check-merge-mode.test.mjs`) green in the gates; mutation: dropping the has-one-entry `missing` condition fails T2 (`proof/mutation-1.txt`, `suite: 1 files, 30 tests, 29 pass, 1 fail`); further mutations fail T8, T9, T10, T16, T17 and T7/T11 (`proof/mutation-2.txt`). | pass |
| AC-3 | no `origin/<default>` ref, or file absent there: stays `stop-merge-setup` | Scratch repo with the same setup but no `origin/main` ref: `next.step` = `stop-merge-setup`, exit 2, reason without any base-merge words (`proof/scratch-deliver-check.txt`, section 2). Tests T4 and the `none` and `branch` loops of T11 green in the gates. | pass |
| AC-4 | no open PR: `stop-merge-setup` and the text says the branch must merge `origin/<base>` | Scratch repo with the workflow on `origin/main` and no open PR: `next.step` = `stop-merge-setup`, exit 2, reason ends `the branch must merge origin/main, which holds .github/workflows/devkit-reviews.yml` (`proof/scratch-deliver-check.txt`, section 3). Tests T7 to T9, T11, T15, T17 green in the gates. | pass |
| AC-5 | `atBase: true` only in the AC-1 case, `ok` and `missing` unchanged | The scratch run shows `merge.setup` = `{ok:false, missing:[...]}` with no extra key in the CLI JSON in all three cases. Tests T1 to T5 and T12 green in the gates; T1 red before the edit, T2 red under mutation. | pass |
| AC-6 | change phase and archive phase answer the same | T14 to T17 (`deliver-check-archive-phase.test.mjs`, `delivery-train-archives.test.mjs`) beside T6 and T11 green in the gates; red before the edit (`proof/red-2b.txt`: T14, T15, T16, T17 fail); mutation of `a.pr.headRel === 'same'` fails T16 (`proof/mutation-2.txt`). The archive phase was exercised through the suite's fixtures only, not in the scratch run. | pass |
| AC-7 | no import outside the three consumer files | `git diff origin/main -U0 -- plugins/openspec/hooks/deliver-check.mjs plugins/openspec/hooks/merge-setup.mjs` shows one changed import line: `WORKFLOW_PATH` added to the existing `import ... from './merge-setup.mjs'` in `deliver-check.mjs`; no new `import` line and no `fetch` in either file. T12 (`merge-setup.test.mjs`) runs `deliver-check.mjs` from the three downloaded files alone and gives `update-branch`; green in the gates. | pass |

No defect found.
