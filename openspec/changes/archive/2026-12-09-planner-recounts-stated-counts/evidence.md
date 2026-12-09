<!-- devkit-stage evidence result=passed attempt=1 commit=8024f0009f02f44447c31a39e52037c234a043f3 -->
Commit: 8024f0009f02f44447c31a39e52037c234a043f3

# Evidence

Change `planner-recounts-stated-counts` (devkit-lite). The test runs below were made by the conducting
session under the machine slot (`env TMPDIR=/var/tmp/devkit-suite`); each proof file under `proof/` holds
extracted lines only. `origin/main` is merged into the branch (task 1.1, after PR 496, PR 511 and PR 523 landed).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.3 red | `node scripts/test-suite.mjs --test-name-pattern="^planner-recounts-stated-counts" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: red before the sentence as the plan expects (T1 the only failing test, `suite: 1 files, 1 tests, 0 pass, 1 fail`, exit 1; `proof/1.3-red.txt`) |
| 1.5 green | `node scripts/test-suite.mjs --test-name-pattern="^planner-recounts-stated-counts" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: T1 passes after the sentence (`ℹ pass 1`, `ℹ fail 0`, `suite: 1 files, 1 tests, 1 pass, 0 fail`, exit 0; `proof/1.5-green.txt`) |
| 1.8 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: 35 `selected` lines and `suite: 35 files, 2229 tests, 2225 pass, 0 fail, 177.3s, concurrency 10`, exit 0 (`proof/gate-evidence.txt`) |
| 1.7 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 |
| 1.7 agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: 21 CompozyOS agents up to date; 28 `.compozy/` files match `kit-manifest.json`; exit 0 |
| 1.7 catalog | `python3 scripts/gen-catalog.py --check` | pass: no output, exit 0 |
| 1.7 validate | `openspec validate planner-recounts-stated-counts --type change --strict` | pass: `Change 'planner-recounts-stated-counts' is valid`, exit 0 |

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | The change-planner's tasks guidance says that before the plan goes to readiness the planner recomputes from the planned diff every count the plan states about a file's lines or entries (lines added, links, keys, entries) and writes the recomputed figure. | Test T1 (`planner-recounts-stated-counts AC-1 T1`, in `plugins/openspec/hooks/deliver-check-records.test.mjs`) checks that the agent and its two generated copies carry the three parts and that the sentence follows the gate-part sentence on the tasks.md bullet. Red before the sentence: T1 failed alone (`proof/1.3-red.txt`); green after it (`proof/1.5-green.txt`). The generated copies match their templates (`gen-agents.mjs --check`, exit 0). | pass |
| AC-2 | No behaviour changes: the loop, the hooks and `deliver-check` behave as before. | Scope (`proof/1.6-scope.txt`, from `git diff --name-only origin/main` before the commit): the agent, its template and installed copies, the manifest, the test file and files under the change folder; no hook, loop, schema or `deliver-check` file changed. The evidence gate passed (2225 pass, 0 fail) and the four cheap checks each exited 0. | pass |

Outcome: verified. No defect found. No real `claude -p` run was made (H-4: the requirements ask for a prose pin and name no planner run).
