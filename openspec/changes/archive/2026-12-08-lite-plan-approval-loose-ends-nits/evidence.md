<!-- devkit-stage evidence result=passed attempt=1 commit=4705ab2055c7bfb6e159228269bb08455dfeb8c9 -->
Commit: 4705ab2055c7bfb6e159228269bb08455dfeb8c9

# Evidence: lite-plan-approval-loose-ends-nits

## Verification

The suite runs are the implementer's, saved under `proof/` and read here file by file. The commands run here are cheap ones: `git diff`, `grep`, `git rev-parse`. No test file was started in this stage. The code under test is the merge `97140c7e` (the base joined); the commits after it (`b01e804c`, `de64038d`, `4705ab20`) touch only files under `openspec/changes/lite-plan-approval-loose-ends-nits/` (`git diff --name-only 97140c7e HEAD` lists no other path). `merge-check.json` records `result: green` for merge `97140c7e4f7a4a37c8ededc61fa1f0d7b2dc8547`. No agent-written output changes, so no real run applies.

### Gates

| Gate | Command | Result |
|---|---|---|
| phase 1 gate (1.5, the evidence gate) | `node scripts/test-suite.mjs --own-files` | pass: `suite: 66 files, 4565 tests, 4565 pass, 0 fail, 1417.5s, concurrency 3`, `# exit 0`; the 66 `selected` lines are in `proof/gate-phase-1.txt`, taken from a second start of the same command on the same head (`97140c7e`) stopped after the listing, because the first lines of the full run were cut by a tail (`proof/gate-phase-1.txt`) |
| phase 1 gate (1.5) | `python3 scripts/check.py` | pass: `all checks passed`, `# exit 0` (`proof/gate-phase-1.txt`) |
| merge check | `merge-check.json` | pass: `result: green`, merge `97140c7e4f7a4a37c8ededc61fa1f0d7b2dc8547` |

### Scope

`git diff --name-only origin/main -- . ':(exclude)openspec/changes'` at this head lists exactly:

- `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`
- `plugins/openspec/hooks/deliver-check-records.test.mjs`
- `plugins/openspec/hooks/deliver-check.mjs`

`change-loop.mjs`, `deliver-check-items.test.mjs` and `scripts/test-map.json` show no diff against `origin/main` (`git diff --name-only` over the three prints nothing; `proof/greps.txt`: "change-loop.mjs and deliver-check-items.test.mjs untouched"; `proof/base.txt`: "test-map unchanged"). `deliver-check-records.test.mjs` removes five lines against `origin/main`, the five assertions that gain `kind` (task 1.2).

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `changeApproval` returns `kind: 'plan'` for a by-plan reading and `kind: 'readiness'` otherwise; `readsByPlan` reads the kind, so a readiness answer with a `plan` field reads as readiness | `deliver-check.mjs` line 3258 returns `{ ...approvalState(dir, { release, byPlan: asksPlan }), kind: asksPlan ? 'plan' : 'readiness' }` and line 3263 is `readsByPlan = (answer) => answer?.kind === 'plan'`. Test `lite-plan-approval-loose-ends-nits AC-1 AC-2 changeApproval: ... a readiness answer with a plan field still reads as readiness` (`deliver-check-records.test.mjs` line 1081). Red before the code: `proof/red-records.txt`, 2 fail, the AC-3 test of the older change fails with `kind: 'plan'` missing and the new test fails at the by-plan assertion, `# exit 1`. Green after: `proof/green.txt`, `suite: 3 files, 306 tests, 306 pass, 0 fail`. Scratch 1 (`proof/scratch-reds.txt`): `readsByPlan` put back to key presence makes that test fail (`suite: 1 files, 3 tests, 2 pass, 1 fail`) | pass |
| AC-2 | A test pins `changeApproval` on a flow that declares both a readiness and the short script's approval: the answer is the by-plan one | The same test, assertion "by plan wins over the readiness stage". Red first in `proof/red-records.txt` (fails with `by plan wins over the readiness stage` before the kind existed), passes in `proof/green.txt` and in the evidence gate (`deliver-check-records.test.mjs` is selected in `proof/gate-phase-1.txt`, run passes) | pass |
| AC-3 | A test pins `recordApproval` refusing a readiness approval with no `readiness.md` and writing no `approval.md` | Test `lite-plan-approval-loose-ends-nits AC-3 record-approval: a full-script approval asked with no readiness.md is refused and writes no approval.md` (`change-loop-compozy-record.test.mjs` line 79). Red first: `proof/red-record-approval.txt`, the test fails (`actual: undefined, expected: 'readiness'`, `suite: 1 files, 1 tests, 0 pass, 1 fail`, `# exit 1`), failing at the kind assertion of its first step. Green: `proof/green.txt`, `change-loop-compozy-record.test.mjs` passes (`pass 115.1s`, `suite: 3 files, 306 tests, 306 pass, 0 fail`, `# exit 0`) | pass |
| AC-4 | The report's `approval` keys of `deliver-check` are unchanged and the key-pinning tests pass without edit | `deliver-check-items.test.mjs` (pins `Object.keys(report.approval)`) has no diff against `origin/main` and `pass 17.7s` in `proof/green.txt`; the `PLAN_KEYS` tests of `deliver-check-records.test.mjs` (`approvalState`, `state().approval`) also pass there. Scratch 2 (`proof/scratch-reds.txt`): leaving `kind` in `collectState`'s `state.approval` fails 3 tests in 2 files (`release-note AC-12 row A1`, `stop-plan-approval` readiness AC-5, `lite-plan-approval T5 stop-plan-approval`; `suite: 2 files, 271 tests, 268 pass, 3 fail`), so the pins do catch a leak and the code drops `kind` before storing | pass |

No defect found.

Outcome: verified — AC-1 to AC-4 pass, the evidence gate (`--own-files`, 66 files, 4565 pass) and `python3 scripts/check.py` pass, the scope is the three declared files, and the merge check is green.
