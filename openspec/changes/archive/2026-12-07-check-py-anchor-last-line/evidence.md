<!-- devkit-stage evidence result=passed attempt=2 commit=7a54b6702559a681517cf01f67798fd5051c6922 -->
Commit: 7a54b6702559a681517cf01f67798fd5051c6922
# Evidence

Verified without running any test file: a suite slot is held elsewhere, and the gates already ran on this exact code. Their output is under `openspec/changes/check-py-anchor-last-line/proof/`, and the lines below are extracted from those files. The cheap checks (`check.py`, `gen-catalog.py --check`, the diff) were run again at this commit. There is no phase-1 `--direct` gate, by the coordinator's order.

### Gates

| Gate | Command | Result |
|---|---|---|
| 2.2 | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` | pass: run on real git (`DEVKIT_SUITE_GIT=real`, `--concurrency=3`); `proof/real-git.txt` holds `suite: 1 files, 260 tests, 260 pass, 0 fail, 56.4s, concurrency 3` and `exit code: 0` |
| 2.3 | `node scripts/test-suite.mjs --own-files` | pass: `proof/gate-evidence.txt` holds 17 `selected <file> by scripts/check.py ...` lines (the 17 `delivery-train-*`, `deliver-check-*`, `guard`, `release-note`, `test-suite`, `test-tmp`, `validate-type`, `version-pin` and `git-seam` test files), every file `pass`, then `suite: 17 files, 1324 tests, 1324 pass, 0 fail, 364.6s, concurrency 3` and `exit code: 0` |
| 2.3 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (re-run at this commit) |
| 2.3 | `python3 scripts/gen-catalog.py --check` | pass: exit 0 (re-run at this commit) |

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | With `deliver-check.mjs` cut right after the anchor (anchor is the last line, no newline), `python3 scripts/check.py` exits 1 with a problem line naming the missing rule line, and no traceback. | Real run, `proof/ac-1-real-run.txt` (task 2.1): `python3 scripts/check.py --root <tree>` on a fresh tree with `deliver-check.mjs` cut after the anchor. V1 (no line break after the anchor): `v1 exit code: 1`, problem line `plugins/panel/hooks/grammar.ts: no rule line after the `export function locateChange(root, id) {` anchor in plugins/openspec/hooks/deliver-check.mjs to compare NOT_IDS with`. V2 (anchor plus one `\n`): `v2 exit code: 1`, the same line. `grep -c Traceback` on the file gives 0. The same two variants run in the new test, and `proof/real-git.txt` is green on real git. | pass |
| AC-2 | The repository's own files still give no problem, and every existing `check.py panel parity` test passes unchanged. | `python3 scripts/check.py` prints `all checks passed` (exit 0). `git diff origin/main...HEAD -- plugins/openspec/hooks/guard.test.mjs` shows 12 added lines and no removed line: the added `return r;` in `parityProblem` and the added H-2 test (task 1.3). Outside `openspec/changes/check-py-anchor-last-line/`, the branch changes only `guard.test.mjs` and `scripts/check.py`. `proof/real-git.txt`: `suite: 1 files, 260 tests, 260 pass, 0 fail`, which includes the `check.py panel parity` tests. `proof/gate-evidence.txt`: `suite: 17 files, 1323 tests, 1323 pass, 0 fail`. | pass |
| AC-3 | A test in `guard.test.mjs` pins AC-1 and goes red on the unguarded code. | Test `check.py panel parity: a deliver-check.mjs that ends at the locateChange anchor is a NOT_IDS problem, named`, built with `parityProblem`, runs V1 and V2 and asserts the named line, no `Traceback` and no `IndexError`. `proof/red.txt` (unguarded `scripts/check.py` at its HEAD copy): the test shows `✖`, the output holds `IndexError: list index out of range` and a `Traceback (most recent call last)`, `ℹ fail 1`, `exit code: 1`. `proof/green.txt` (guard in place): the test shows `✔`, `ℹ pass 1`, `suite: 1 files, 1 tests, 1 pass, 0 fail`, `exit code: 0`. | pass |

### Notes

- Task 2.2 (real git) ran on the pre-merge head 6ae9b06a; the files under test are unchanged since: `git diff 6ae9b06a HEAD -- scripts/check.py plugins/openspec/hooks/guard.test.mjs` is empty. The 2.3 own-files gate was re-run on this head (two base merges since attempt 1); `check.py` and `gen-catalog.py --check` were re-run at this head.
- The local `origin/main` ref is behind the base, so a plain `git diff origin/main` also lists the removal of another change's files. The merge-base diff `git diff origin/main...HEAD` shows this change only.
