<!-- devkit-stage evidence result=passed attempt=1 commit=3fba865f58ff5d1fccb6681b579bb6000ff83f38 -->
Commit: 3fba865f58ff5d1fccb6681b579bb6000ff83f38
# Evidence

Verified by reading the edited files and the saved runs under `proof/`; no suite was re-run by the verifier. The change alters no agent output, so there is no real run (requirements.md, out of scope). At verification the working tree held no product-file change beyond the commit, only this change's `openspec/` files.

### Gates

| Gate | Command | Result |
|---|---|---|
| phase 1 gate (direct tier) | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-1.txt`, exit 0; `tier: direct`; 6 `selected` lines (flow-check, forced-failure-recipe, git-seam, guard, test-suite, test-tmp test files); `suite: 6 files, 587 tests, 587 pass, 0 fail, 195.9s, concurrency 3`; every file `pass` |
| phase 1 gate | `python3 scripts/check.py` | train: proven by the train record |
| evidence gate | `node scripts/test-suite.mjs --own-files` | pass: `proof/gate-evidence.txt`, exit 0; the same 6 `selected` lines (flow-check, forced-failure-recipe, git-seam, guard, test-suite, test-tmp); `suite: 6 files, 587 tests, 587 pass, 0 fail, 302.4s, concurrency 3`; every file `pass` (none `FAIL` or `LEFT`) |
| evidence gate | `python3 scripts/check.py` | train: proven by the train record |
| validation | `openspec validate real-run-forced-failure-recipe --type change --strict` | pass: `proof/validate.txt`: "Change 'real-run-forced-failure-recipe' is valid", exit 0 |
| validation | `claude plugin validate .` | pass: `proof/validate.txt`: "Validation passed", exit 0 |
| test-first | `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/forced-failure-recipe.test.mjs` | pass: `proof/red.txt` is the red half as planned: the AC-1 and AC-2 tests failed, the AC-3 test passed, before the edits |
| green | `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/forced-failure-recipe.test.mjs plugins/openspec/hooks/flow-check.test.mjs` | pass: `proof/green.txt`, exit 0; `suite: 2 files, 226 tests, 226 pass, 0 fail, 196.1s, concurrency 3` |

`python3 scripts/check.py` is also recorded as run: `proof/check.txt` and `proof/check-evidence.txt` both read "all checks passed" (the second with `exit 0`). Its rows say `train:` because it equals a part of `devkit.delivery.train` on `origin/main` (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`), and this change does not edit that key.

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | `CONTRIBUTING.md` states the forced-failure recipe and that `chmod`/`chflags` blocks do not force a failure | Read `CONTRIBUTING.md` line 27, a paragraph between line 25 ("Each case of an agent's real run") and line 29 ("An acceptance criterion states only"). It states: append a second top-level `context:` key to the scratch project's `openspec/config.yaml` so `openspec validate <id> --type change --strict` fails with `Map keys must be unique`; arm it only when the run's view shows an agent stage; save the original outside the repository first; restore after the case, checked by `cmp` and an empty `git diff -- openspec/config.yaml`; and that `chmod a-w` and `chflags uchg` do not work because a same-user agent with `Bash` undoes them with `chmod u+w` and `chflags nouchg`. `grep -c "second top-level .context:. key" CONTRIBUTING.md` prints 1. `proof/red.txt` shows the AC-1 test failing before the edit, `proof/green.txt` passing after | pass |
| AC-2 | The `tasks.md` template of `devkit` and `devkit-lite` carries one comment line pointing a real-run task to that recipe | Line 4 of `plugins/openspec/schemas/devkit/templates/tasks.md` and of `plugins/openspec/schemas/devkit-lite/templates/tasks.md` is the same single comment line (second `context:` key, agent stage only, original saved outside the repository and restored, chmod/chflags do not work, "recipe: devkit's CONTRIBUTING.md"). The installed copies under `openspec/schemas/` carry the same line and `diff -r plugins/openspec/schemas openspec/schemas` prints nothing. Line 1 of both plugin templates is still `<!-- devkit-stage tasks result=pending attempt=1 commit=none -->`. `flow-check.test.mjs` passes in `proof/green.txt` and `proof/gate-evidence.txt` | pass |
| AC-3 | A test fails when any of those three texts loses the recipe's key phrases | `plugins/openspec/hooks/forced-failure-recipe.test.mjs` has three tests and is listed in `scripts/test-map.json`. In `proof/red.txt` (before the edits) the AC-1 test fails (`0 !== 1`) and so does the AC-2 test (it names the template path); the AC-3 test ("a text that loses any key phrase is reported") passes. In `proof/green.txt` all 3 pass | pass |
| AC-4 | `python3 scripts/check.py` and `node scripts/test-suite.mjs --own-files` pass | `node scripts/test-suite.mjs --own-files`: `proof/gate-evidence.txt`, exit 0, 6 files, 587 tests, 587 pass, 0 fail. `python3 scripts/check.py`: `proof/check-evidence.txt` "all checks passed", exit 0 (also `proof/check.txt`). The direct tier passed too (`proof/gate-1.txt`) | pass |

### Notes for the human

- The selective gates ran with `concurrency 3` while the machine's load average was about 15 to 19 (`proof/load.txt`, `proof/validate.txt`), so the durations are no timing measurement.
- No defect found. Task 2.2 in `tasks.md` is not ticked by the verifier: the devkit guard refuses the pr-verifier a write to `tasks.md`.
