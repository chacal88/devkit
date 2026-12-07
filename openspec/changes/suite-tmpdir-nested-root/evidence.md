<!-- devkit-stage evidence result=passed attempt=2 commit=94331dbc85abbba1ce675193c760ff59267833a2 -->
Commit: 94331dbc85abbba1ce675193c760ff59267833a2

# Evidence: suite-tmpdir-nested-root

## Verification

Verified at the head above, which is the head after the T-4 fix (`15083fe2`) and the merge of main (`79a427ee`). The rows of the first attempt (the two gates, the real-git single file, the red run, the AC rows) were taken before that merge and before the fix; they stay, and the section "T-4 fix and the merged head" below holds what was taken after. The proof files under `proof/` were recorded by the conductor at code revision `b4af80aa` (their `# rev` line); the diff `HEAD~2..HEAD` is the code and proof of the change. In this verification no test was run and no `test-suite.mjs` (the brief forbade it): the rows below read the saved proof files and cite what each holds. The checks I ran myself at this head are `python3 scripts/check.py` (all checks passed, exit 0) and `openspec validate suite-tmpdir-nested-root --type change --strict` (valid).

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.7 phase gate | `node scripts/test-suite.mjs --own-files --direct` | pass: 16 `selected` lines in `proof/gate-direct.txt` (from `selected plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs by scripts/test-suite.mjs` on, plus the `tier: direct` line); `suite: 16 files, 1022 tests, 1022 pass, 0 fail, 261.4s, concurrency 3`; `# exit 0` (run with `TMPDIR=/var/tmp/ds`, `--concurrency=3`) |
| 1.7 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: 16 `selected` lines in `proof/gate.txt`; `suite: 16 files, 1022 tests, 1022 pass, 0 fail, 263.8s, concurrency 3`; `# exit 0` (run with `TMPDIR=/var/tmp/ds`, `--concurrency=3`) |
| 1.7 evidence gate | `python3 scripts/check.py` | pass: all checks passed, exit 0 (run in this verification at the head above) |
| real-git single file | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` | pass: one file, `proof/file-real.txt` (`start plugins/openspec/hooks/test-suite.test.mjs`); `suite: 1 files, 152 tests, 152 pass, 0 fail, 35.6s, concurrency 3`; `# exit 0` (run with `TMPDIR=/var/tmp/ds`, `--concurrency=3`) |

The fake-git single-file run of the same file is `proof/file-run.txt`: `suite: 1 files, 152 tests, 152 pass, 0 fail, 39.0s, concurrency 3`, `# exit 0`.

Red run: `proof/red.txt` (the five new tests before the code) ends `suite: 1 files, 5 tests, 0 pass, 5 fail, 0.4s, concurrency 3`, `# exit 1`.

### T-4 fix and the merged head

Train 86 refused PR 397 on the Mac: `suite-tmpdir-nested-root AC-2 T-4` failed with `actual: '/tmp'`. Cause: the test took its base from `tmpFolder('devkit-b-')`, which nests under the file's own TMPDIR; on the Mac that base was 51 bytes or more, so the nested run root did not fit and the run root fell back to `/tmp`. Fix (`15083fe2`, `plugins/openspec/hooks/test-suite.test.mjs`): the base is `exactTmp(30)` (a folder of 30 bytes under the real TMPDIR, cleaned in a `finally`), so the base stays in the 12 to 51 byte window whatever the file's own TMPDIR is. The proof files below were read in this verification (the runs were taken by the conductor with `--concurrency=3`, T-4 alone through `--test-name-pattern='^suite-tmpdir-nested-root AC-2 T-4'`).

| Proof | Run | Result |
| --- | --- | --- |
| `proof/t4-deep-before.txt` | the old T-4 (`# test file: old (HEAD)`), `TMPDIR=/var/tmp/ds/aaaaaaaaaaaaaaaaaaaa` (the Mac shape) | fail, as expected: `the run root stays under the base`, `actual: '/tmp'`; `suite: 1 files, 1 tests, 0 pass, 1 fail, 0.2s, concurrency 3`; `# exit 1` |
| `proof/t4-deep-after.txt` | the fixed T-4, same `TMPDIR=/var/tmp/ds/aaaaaaaaaaaaaaaaaaaa` | pass: `suite: 1 files, 1 tests, 1 pass, 0 fail, 0.5s, concurrency 3`; `# exit 0` |
| `proof/t4-symlink-after.txt` | the fixed T-4, `TMPDIR=/var/tmp/ds/link20` (a symlink; the nested line names the real path `/var/tmp/ds/aaaaaaaaaaaaaaaaaaaa`) | pass: `suite: 1 files, 1 tests, 1 pass, 0 fail, 0.6s, concurrency 3`; `# exit 0` |
| `proof/t4-plain-after.txt` | the fixed T-4, `TMPDIR=/var/tmp/ds` | pass: `suite: 1 files, 1 tests, 1 pass, 0 fail, 0.6s, concurrency 3`; `# exit 0` |
| `proof/file-real-fix.txt` | the whole file on `DEVKIT_SUITE_GIT=real`, `TMPDIR=/var/tmp/ds`, after the fix | pass: `suite: 1 files, 152 tests, 152 pass, 0 fail, 35.4s, concurrency 3`; `# exit 0` |

### Gates on the merged head

| Gate | Command | Result |
| --- | --- | --- |
| 1.7 evidence gate, merged head | `node scripts/test-suite.mjs --own-files` | pass: 16 `selected` lines in `proof/gate-merged.txt` (from `selected plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs by scripts/test-suite.mjs` on, to `selected plugins/openspec/hooks/test-tmp.test.mjs by ...`); `suite: 16 files, 1024 tests, 1024 pass, 0 fail, 255.5s, concurrency 3`; `# exit 0` (header `merged head a3e9df15`, run with `TMPDIR=/var/tmp/ds`, `--concurrency=3`; the head above adds only the docs commit `94331dbc`) |

The earlier gate rows (1022 tests) are from before the fix and the merge; this row is the gate on the merged head.

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `nested-limit`: a function of `scripts/test-suite.mjs` says whether a real TMPDIR leaves room for a nested run root; 12 bytes yes, 13 no | Tests `suite-tmpdir-nested-root AC-1 T-1` (`nestedTmpLimit(1) === 12`, `nestedTmpLimit(100) === 12`, `nestedTmpLimit(101) === 11`, the constant's parts sum to `runRootLimit(1)`) and `AC-1 T-2` (`nestedRunRootFits`: 11 ASCII bytes true, 12 false, a non-ASCII byte counts) are in `plugins/openspec/hooks/test-suite.test.mjs`; red in `proof/red.txt` (5 fail), green in `proof/file-run.txt`, `proof/file-real.txt` and `proof/gate.txt` (the file is among the selected, 1022 pass, 0 fail) | pass |
| AC-2 | `one-line`: a long real TMPDIR plus a selected nesting file prints one line naming the TMPDIR, its bytes and the longest allowed; a short TMPDIR or a selection without the nesting file prints none; exit code and run root unchanged | Tests `AC-2 T-3` (`nestedRunRootLine` text, `null` at 11 and 12 bytes and without the nesting file) and `AC-2 T-4` (end to end: the line printed once, same run root base, a second run silent) pass in the runs above. Real runs: `grep -c "^nested run root: TMPDIR /var/tmp/devkit-suite takes 21 bytes, over 12, "` gives 1 on `proof/long-nesting.txt` (line 3: `... so the run roots plugins/openspec/hooks/test-suite.test.mjs makes inside its TMPDIR would put Unix socket paths over 103 bytes; shorten TMPDIR to 12 bytes or fewer`), 0 on `proof/long-other.txt` (`test-tmp.test.mjs`, `suite: 1 files, 12 tests, 12 pass, 0 fail`, `# exit 0`) and 0 on `proof/short-nesting.txt` (`TMPDIR=/var/tmp/ds`, `suite: 1 files, 152 tests, 152 pass, 0 fail`, `# exit 0`). No `run root:` line starts a line in any of the three (count 0): the run root stayed under the TMPDIR. | pass |
| AC-3 | `docs`: the `CONTRIBUTING.md` paragraph of the suite states the nested limit and the line | `git diff HEAD~2..HEAD -- CONTRIBUTING.md` changes the suite paragraph (one line) to add the file that runs the suite inside its own `TMPDIR`, the nested limit and the line; test `AC-3 T-5` reads that paragraph for the limit in bytes and passes in the runs above; `python3 scripts/check.py` passes | pass |

### Notes and honest findings

- `proof/long-nesting.txt` exits 1: `suite: 1 files, 152 tests, 136 pass, 16 fail, 30.6s, concurrency 6`, `# exit 1`. That is the defect the new line names, not a defect of the change: under `TMPDIR=/var/tmp/devkit-suite` (21 bytes) the file `test-suite.test.mjs` runs the suite again inside its own TMPDIR, the nested run root passes the 71-byte limit and the nested tests see `run root:` lines they do not expect (14 lines containing `run root:` in the file, one reading `run root: /tmp/devkit-suite-... (TMPDIR /var/tmp/devkit-suite/devkit-suite-.../80/devkit-b-...: its run root would take 80 bytes, over ...`). The AC-2 proof is that the new line appears once there and not in the other two runs; the 16 failing tests were not each traced to the nested cause in this verification, I read the failing blocks (fixture files `a.test.mjs`, `good.test.mjs`, `bad.test.mjs` of nested runs) and the 14 `run root:` lines only.
- `proof/gate.txt` holds the `--own-files` run only; the `python3 scripts/check.py` half of task 1.7 is recorded here from a run at the head above, not from the proof file.
- `ls /var/tmp/devkit-suite /var/tmp/ds` at verification shows no `devkit-suite-*` folder left (the first holds only the conductor's `*.txt` outputs, the second `_m` and `_o`).
- `release.md` has `packs: []`: no version, no changelog entry, no ADR.
- No `trainHead` hand-off was named, so no `train head` row.

Outcome: verified
