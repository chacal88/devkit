<!-- devkit-stage evidence result=passed attempt=1 commit=f3fbbd49d8b979c69aa0f18b76f4e6da2424d714 -->
Commit: f3fbbd49d8b979c69aa0f18b76f4e6da2424d714

# Evidence

Change `planner-grep-checks-and-gate-rows` (devkit-lite). The test runs below were made by the conducting
session under the machine slot (`env TMPDIR=/var/tmp/devkit-suite`); each proof file under `proof/` holds
extracted lines only. `origin/main` is merged into the branch (task 1.1, after PR 496 and PR 511 landed).
The cheap checks (rows 1.9) were re-run by the verifier at this commit; no test suite was run by the verifier.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.3 red | `node scripts/test-suite.mjs --test-name-pattern="^planner-grep-checks-and-gate-rows" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: red before the sentences as the plan expects (T1 and T2 the only failing tests, `suite: 1 files, 2 tests, 0 pass, 2 fail`, exit 1; `proof/1.3-red.txt`) |
| 1.5 red, rule two | `node scripts/test-suite.mjs --test-name-pattern="^planner-grep-checks-and-gate-rows" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: T2 red with rule one alone as the plan expects (T1 passes, T2 the only failing test, `suite: 1 files, 2 tests, 1 pass, 1 fail`, exit 1; `proof/1.5-red-rule-two.txt`) |
| 1.7 green | `node scripts/test-suite.mjs --test-name-pattern="^planner-grep-checks-and-gate-rows" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: both tests pass (`ℹ pass 2`, `ℹ fail 0`, `suite: 1 files, 2 tests, 2 pass, 0 fail`, exit 0; `proof/1.7-green.txt`) |
| 1.10 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: 35 `selected` lines and `suite: 35 files, 2223 tests, 2219 pass, 0 fail, 196.8s, concurrency 10`, exit 0 (`proof/gate-evidence.txt`) |
| 1.9 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 |
| 1.9 agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: 21 CompozyOS agents up to date; 28 `.compozy/` files match `kit-manifest.json`; exit 0 |
| 1.9 catalog | `python3 scripts/gen-catalog.py --check` | pass: no output, exit 0 |
| 1.9 validate | `openspec validate planner-grep-checks-and-gate-rows --type change --strict` | pass: `Change 'planner-grep-checks-and-gate-rows' is valid`, exit 0 |

### Acceptance criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | The change-planner's tasks guidance says that a check which greps for a text names, or excludes, the change's own new test names among the expected hits, since they may match the same text. | Test T1 (`planner-grep-checks-and-gate-rows AC-1 T1`, in `plugins/openspec/hooks/deliver-check-records.test.mjs`) checks that the agent and its two generated copies carry rule one and that it follows the proof-file sentence. Red before the sentence: T1 failed (`proof/1.3-red.txt`); green after rule one: T1 passed (`proof/1.5-red-rule-two.txt`, `proof/1.7-green.txt`). The generated copies match their templates (`gen-agents.mjs --check`, exit 0). | pass |
| AC-2 | The change-planner's tasks guidance says that a gate row names each `&&` part as its own literal command line, so that `deliver-check` finds a row for each literal part. | Test T2 (`planner-grep-checks-and-gate-rows AC-2 T2`) checks the three copies and that rule two follows rule one. Red with rule one alone: T2 failed and T1 passed (`proof/1.5-red-rule-two.txt`); green after rule two: both pass (`proof/1.7-green.txt`). | pass |
| AC-3 | No behaviour changes: the loop, the hooks and `deliver-check` behave as before. | Scope (`proof/1.8-scope.txt`, from `git diff --name-only origin/main` before the commit): the agent, its template and installed copies, the manifest, the test file and files under the change folder; no hook, loop, schema or `deliver-check` file changed. The evidence gate passed (2219 pass, 0 fail) and `check.py`, `gen-agents.mjs --check`, `gen-catalog.py --check` and `openspec validate --strict` each exited 0. | pass |

Outcome: verified. No defect found. No real `claude -p` run was made (H-4: no AC names an agent's output).
