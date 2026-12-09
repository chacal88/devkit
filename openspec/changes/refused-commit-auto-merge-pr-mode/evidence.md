<!-- devkit-stage evidence result=passed attempt=1 commit=b864e53ddb9f1328e72847411c3a7303d63d710f -->
Commit: b864e53ddb9f1328e72847411c3a7303d63d710f

# Evidence

Change: `refused-commit-auto-merge-pr-mode`. While a refused commit is held on the branch the checker judges, `collectState` in `plugins/openspec/hooks/deliver-check.mjs` reads the change pull request's auto-merge in `pr` mode too (no train), so R0 of `nextStep` gives `disable-auto-merge` for it; with no held commit, `plan` mode, `merge` mode and train projects read and answer as before. The verifier ran no test suite: every test result is read from `proof/` (extracted lines only), plus the cheap `python3 scripts/check.py` run at this commit.

Honest notes on the proof: `proof/gate-2.txt` is a `--own-files` run (not `--direct`) taken on `fec60eca` plus the uncommitted `deliver-check.mjs` edit, before the merge of the base (`suite: 66 files, 4626 tests`); the evidence gate is the later run on the merged head `e0d0e7db` in `proof/gate-evidence-merged.txt`. The task list names no `--direct` phase gate. `proof/observed-nextstep.txt` is not in the folder, so no one-off observed call is recorded; the criteria rest on the tests, the red run and the mutations. The runs used `--concurrency=3` and `TMPDIR=/var/tmp/ds` (the `tasks.md` command has neither).

### Gates

| Gate | Command | Result |
|---|---|---|
| 2.9 | `node scripts/test-suite.mjs --own-files` | pass: 66 `selected` lines in `proof/gate-evidence-merged.txt` (run on the merged head `e0d0e7db`); `suite: 66 files, 4640 tests, 4640 pass, 0 fail, 1272.5s, concurrency 3`; exit 0 |
| 2.9 | `node scripts/test-suite.mjs --own-files` | pass: earlier run before the merge of the base, 66 `selected` lines and `suite: 66 files, 4626 tests, 4626 pass, 0 fail, 1237.7s, concurrency 3`; exit 0 (`proof/gate-2.txt`) |
| 2.2 | `python3 scripts/check.py` | pass: all checks passed; exit 0 (run at this commit) |
| 2.1 | `openspec validate refused-commit-auto-merge-pr-mode --type change --strict` | pass: change is valid; exit 0 (`proof/validate.txt`) |
| 2.1 | `claude plugin validate .` | pass: validation passed; exit 0 (`proof/validate.txt`) |
| 2.1 | `python3 scripts/gen-catalog.py --check` | pass: no output; exit 0 (`proof/validate.txt`) |
| merge | `node plugins/openspec/hooks/change-loop.mjs merge-check refused-commit-auto-merge-pr-mode --lang en` | pass: the committed record `merge-check.json` reads `result` `green`, merge `e0d0e7db` (the record carries no `reds` field; the rerun at this commit printed `reds` 0 but `cannot-run`, because it could not commit a record that already exists, and changed no file) |

### Acceptance criteria

Red first: `proof/red.txt` (tests before the code of task 1.2) shows P-1, P-2, P-4 and L-4 failing, `suite: 2 files, 158 tests, 154 pass, 4 fail`. Mutations M1 to M8 (`proof/mutations.txt`) each turn the named tests red and were restored byte for byte.

| Id | Slug | What was done and observed | Result |
|---|---|---|---|
| AC-1 | `pr-mode-disabled` | Test P-1 (`pr` mode, held commit, change PR 12 open with auto-merge on): merge fields read, `disable-auto-merge` for PR 12, `why` `refused-commit`, report keys unchanged; P-4 (`two-prs`, commit on the support branch only) gives the same step; L-4 hands it to the session ahead of a unit-tests stage. Red before the code (`proof/red.txt`: P-1, P-4, L-4). Mutations M1 (fetch not widened) turns P-1, P-2, P-4 red; M2 (state not widened) turns P-1, P-2, P-4, L-4 red; M4 (support branch dropped) turns P-4 red. Gate on the merged head green (`proof/gate-evidence-merged.txt`). | pass |
| AC-2 | `pr-mode-off-blocked` | Test P-2: auto-merge off, or the PR closed with an auto-merge request recorded, gives `blocked`, `why` `refused-commit`, no `number`, read with the merge fields; L-4 ends blocked once auto-merge is off. Red before the code (P-2, L-4); M1 and M2 turn P-2 red. | pass |
| AC-3 | `pr-mode-no-refused-same` | Test P-3: no held commit in `pr` mode, the state has no `autoMerge` key and the read asks `PR_FIELDS`; P-5: a `two-prs` support-branch commit after the merge holds nothing and adds no `autoMerge`; P-6: `plan` mode with a held commit asks `PR_FIELDS`, no `autoMerge`, `blocked`. The existing "plan and pr modes" test of `deliver-check-merge-mode.test.mjs` is unchanged and green in the gate. Mutations M3 (widen `plan`) turns P-6 red; M5 (no narrowing after the merge) turns P-5 red; M6 (read always in `pr` mode) turns P-3 and P-5 red. | pass |
| AC-4 | `merge-and-train-same` | Test P-7: `merge` mode with and without a held commit asks the merge fields and keeps the same `state.pr` keys; the train tests of `delivery-train-boarding.test.mjs` and refused-commit-auto-merge-on R-6 are unchanged and green. Mutation M7 (drop `merge` from the condition) turns P-7 and R-6 red; M8 (drop `trainOn`) turns three train tests red (`delivery-train P3 T1`, `delivery-train draft T1`, `delivery-train P3 fields`). | pass |

Spec delta (`specs/change-delivery/spec.md`, requirement "A commit the commit agent refused holds the delivery checker"), scenario by test: "A pr-mode change pull request with auto-merge on" P-1; "A pr-mode change pull request with auto-merge off, or not open" P-2; "A held support-branch commit in pr mode" P-4 (P-5 after the merge); "No refused commit in pr mode, or plan mode" P-3 and P-6; "A delivery train" and the merge-mode scenarios P-7 with the train tests; the amended scenario "A pull request that is not open, or an auto-merge not read" keeps the `plan`-mode case (P-6) and its label change in refused-commit-auto-merge-on R-3.

### Defects and notes

- No defect found.
- No live GitHub run: only `deliver-check.mjs` `collectState` changed, proven on fixtures and the fake `gh`.
- `proof/observed-nextstep.txt` was not present, as noted above.
