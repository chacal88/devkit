<!-- devkit-stage evidence result=passed attempt=1 commit=abb6a4e5ed04930fafc728ec137d97b18e085625 -->
Commit: abb6a4e5ed04930fafc728ec137d97b18e085625

# Evidence: own-files-deleted-path

## Verification

All proofs below were produced earlier in this change and are kept under
`openspec/changes/own-files-deleted-path/proof/`; this verification ran no suite file, no
`--own-files` run and no train head again (the lean-gate rule and the suite lock), only greps and
reads of those files. The two `--own-files` rows are selective gate parts, never a whole-suite pass.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase 1 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: selective gate part, not a whole-suite pass; `proof/gate-direct.txt` holds its 11 `selected` lines (deliver-check-archive-review-fix, delivery-train-after, -archives, -boarding, -depart, -next, git-fake, git-seam, guard, test-suite and test-tmp test files) and `suite: 11 files, 918 tests, 918 pass, 0 fail, 320.6s, concurrency 10` |
| phase 1 gate | `python3 scripts/check.py` | train: proven by the train record (the part is the train's second `&&` piece in `devkit.delivery.train`; `proof/gate-direct.txt` also ends with `check.py: all checks passed`, and a re-read of the tree at this commit prints `all checks passed`) |
| evidence gate | `node scripts/test-suite.mjs --own-files` | pass: selective gate part, not a whole-suite pass; `proof/gate-own-files-full.txt` holds its 11 `selected` lines (the same 11 test files; guard and test-suite are also selected by `CONTRIBUTING.md`) and `suite: 11 files, 928 tests, 928 pass, 0 fail, 341.4s, concurrency 10` |
| evidence gate | `python3 scripts/check.py` | train: proven by the train record (same part as above) |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `proof/train-head-run.txt` JSON `result` passed, `exit` 0, `head` 9de90297b1cfe913cc25fa8cbe796951a42f7232, `numbered` `docs/adr/0050-own-files-deleted-path.md` to `docs/adr/0050-own-files-deleted-path.md`, no conflicts; `proof/train-head.txt` holds the 11 `selected` lines and `suite: 11 files, 928 tests, 928 pass, 0 fail, 436.0s, concurrency 10` (base 0c9f6b5, branch 36c87b8) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `deleted-takes-base-entry`: a deleted file the current map does not cover takes the tests of its entry at `origin/<base>` and prints the base-map line; in `--direct`, the exact key's base `direct` entry | `proof/deleted-runs.txt` P-1, P-2 (exact-key entry line `deleted plugins/openspec/hooks/mod.mjs: the entry plugins/openspec/hooks/mod.mjs of scripts/test-map.json at origin/main`), P-3 (a folder key: `the entry plugins/openspec/hooks/sub/ of scripts/test-map.json at origin/main`), P-12; each case ends `PASS: the run printed the expected lines and started the expected files`, with no `selected the whole suite` line. `proof/own-map-run.txt` P-13 on the repository's own map: `deleted plugins/openspec/hooks/standing-answers.mjs: the entry ... at origin/main`, `test-suite.test.mjs` selected by `scripts/test-map.json`, five test files selected, no whole-suite line, PASS. The unit rows of `plugins/openspec/hooks/test-suite.test.mjs` ran inside both gate parts (918 and 928 pass, 0 fail) | pass |
| AC-2 | `deleted-takes-name-search`: with no usable base entry, the tests that still exist and name the path at `origin/<base>`, with the named-by-tests line | `proof/deleted-runs.txt` P-4, P-5, P-6, P-7 each print `deleted <path>: named by tests at origin/main` (`scripts/gone.py`, `plugins/openspec/hooks/gone.mjs`) and end PASS | pass |
| AC-3 | `whole-only-when-both-empty`: the whole suite only when both rules find nothing or git fails, naming only the unresolved paths and why | `proof/deleted-runs.txt` P-8 (`selected the whole suite: no entry of scripts/test-map.json covers scripts/gone.py (deleted, and no entry or test at origin/main names: scripts/gone.py)`), P-9 (git failure: `(deleted, and git failed searching origin/main for scripts/gone.py: error: ...`), P-10 (a resolved `mod.mjs` line beside an unresolved `scripts/gone.py`; the reason names only `scripts/gone.py`); each PASS | pass |
| AC-4 | `others-unchanged`: no behaviour changes for on-disk paths, covered deleted paths, deleted suite tests, deleted `openspec/` paths, deleted markdown outside `plugins/`, or a train branch | `proof/deleted-runs.txt` P-11a to P-11e each end PASS; P-11e prints `selected the whole suite: train/7 is a train branch`; the existing `selectTests` rows of `test-suite.test.mjs` stayed green in both gate parts | pass |
| AC-5 | `documented`: the test-suite capability, `CONTRIBUTING.md` and the runner's header describe the rule; the new ADR records it | `grep -c "deleted <path>: named by tests at origin/<base>" CONTRIBUTING.md` prints 1; `grep -c "Amended by ADR \[own-files-deleted-path\]" docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md` prints 1; `grep -n "own-files-deleted-path" scripts/test-suite.mjs` shows the header (line 14) and the comments at lines 134 and 281; the capability delta is `specs/test-suite/spec.md`; the simulated train head numbered the record `docs/adr/0050-own-files-deleted-path.md` with no conflict | pass |
