<!-- devkit-stage evidence result=passed attempt=1 commit=1f09a5c2e35849a28dd5b2141342cd2fee58b906 -->
Commit: 1f09a5c2e35849a28dd5b2141342cd2fee58b906

# Evidence

Change `plan-proof-files-extracted-lines` (devkit-lite). The test runs below were made by the conducting
session under the machine slot (this verification ran no test); each proof file under `proof/` holds
extracted lines only. `origin/main` is merged into the branch; the work tree was clean at the verified commit.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.3 red | `node scripts/test-suite.mjs --test-name-pattern="^plan-proof-files-extracted-lines" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: red before the sentence as the plan expects (scratch-edit red: the sentence was applied first, reverted in the three copies for the run, then restored; T1 the only failing test, `suite: 1 files, 1 tests, 0 pass, 1 fail`, exit 1; `proof/1.3-red.txt`) |
| 1.5 green | `node scripts/test-suite.mjs --test-name-pattern="^plan-proof-files-extracted-lines" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: T1 passes after the sentence (`ℹ pass 1`, `ℹ fail 0`, `suite: 1 files, 1 tests, 1 pass, 0 fail`, exit 0; `proof/1.5-green.txt`) |
| 1.8 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/devkit-suite` after the merge of `origin/main`; 35 `selected` lines; `suite: 35 files, 2194 tests, 2190 pass, 0 fail, 182.6s, concurrency 10`; exit 0 (`proof/gate-evidence.txt`) |
| 1.9 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 |
| 1.9 agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: 21 CompozyOS agents up to date; 28 `.compozy/` files match `kit-manifest.json`; exit 0 |
| 1.9 catalog | `python3 scripts/gen-catalog.py --check` | pass: no output, exit 0 |
| 1.9 validate | `openspec validate plan-proof-files-extracted-lines --type change --strict` | pass: `Change 'plan-proof-files-extracted-lines' is valid`, exit 0 |

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | The change-planner's tasks guidance says that a task saving a gate's output under `proof/` keeps the extracted lines only (the `selected` lines, the `suite:` line, the exit line), never the raw log, since a raw log carries paths and names the repository should not publish. | Test T1 (`plan-proof-files-extracted-lines AC-1 T1`, in `plugins/openspec/hooks/deliver-check-records.test.mjs`) checks that the agent and its two generated copies carry the sentence. Red run before the sentence: T1 failed alone (`proof/1.3-red.txt`, `ℹ fail 1`, exit 1). Green run after it: T1 passed (`proof/1.5-green.txt`, `ℹ pass 1`, exit 0). The generated copies match their templates (`gen-agents.mjs --check`, exit 0), and the evidence gate passed with `suite: 35 files, 2194 tests, 2190 pass, 0 fail`. The variants (the agent, the template copy, the installed `.compozy` copy) are the three copies T1 reads. | pass |
| AC-2 | A planner run on a sample change whose plan has a gate task saving output under `proof/` writes that wording in its `tasks.md`. | R1: a real `claude -p` planner run on the sample change `label-table`, after a probe that listed the devkit-core agent from the worktree's `plugins/core` (`proof/real-run-probe.txt`: agent listed True, probe result ok, `is_error=False`). `proof/real-run-reply.txt` reads `Outcome: planned`. `proof/real-run-proof-lines.txt` is not empty: task 1.4 of the written plan says to run `node --test` and write to `openspec/changes/label-table/proof/check.txt` only the extracted lines, the `tests`, `pass` and `fail` summary lines and an `exit: <code>` line, never the raw log (it carries local paths). `proof/real-run-checks.txt` records five true conditions: probe passed; reply starts `Outcome: planned`; proof lines not empty; a `proof/` mention has `extract` and `raw` within 300 characters each side; status lists only paths under `openspec/changes/label-table/`. `proof/real-run-status.txt` lists `.openspec.yaml`, `proposal.md` and `tasks.md` under that folder only. Note from the checks file: the fixture is a no-behaviour refactor so that `skip_specs` applies; the planner ran in the background and its reply is the last result event; no permission denial, no `bypassPermissions`. The proof files hold no home path and no raw stream. | pass |
| AC-3 | No behaviour changes: the loop, the hooks and `deliver-check` behave as before. | Scope (`proof/1.7-scope.txt`, from `git diff --name-only origin/main`): `.compozy/agents/change-planner/AGENT.md`, `.compozy/kit-manifest.json`, `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, `plugins/core/agents/change-planner.md`, `plugins/openspec/hooks/deliver-check-records.test.mjs` and two files under the change folder; no hook, loop, schema or `deliver-check` file changed. The evidence gate selected the tests mapped to those files and all passed (`proof/gate-evidence.txt`, 2190 pass, 0 fail). `check.py`, `gen-agents.mjs --check`, `gen-catalog.py --check` and `openspec validate --strict` each exited 0. | pass |

Outcome: verified. No defect found.
