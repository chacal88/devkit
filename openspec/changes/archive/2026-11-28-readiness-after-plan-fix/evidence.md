<!-- devkit-stage evidence result=passed attempt=1 commit=3b31ac77a2a64106063839206ce67e3edd8a796a -->
Commit: 3b31ac77a2a64106063839206ce67e3edd8a796a

# Evidence: readiness-after-plan-fix

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.6 | `node scripts/test-suite.mjs --own-files` | pass: ran as `--own-files --concurrency=2` at this code (the tree is unchanged since; later commits touch only files under proof/ and the plan); 32 selected files, all listed as `selected` lines in `openspec/changes/readiness-after-plan-fix/proof/gate-1.6.txt`; `suite: 32 files, 3656 tests, 3656 pass, 0 fail, 2660.3s, concurrency 2` (load average 2.29 at start) |
| 1.6 | `python3 scripts/check.py` | train: proven by the train record (ran here too, exit 0, printed `all checks passed`) |

Own tests rerun in this verification (`export TMPDIR=/var/tmp`, `openspec` CLI on PATH):
`node scripts/test-suite.mjs --test-name-pattern="^readiness-after-plan-fix " plugins/openspec/hooks/flow-check.test.mjs plugins/openspec/hooks/change-loop-declared.test.mjs`
exited 0: `suite: 2 files, 7 tests, 7 pass, 0 fail, 18.1s, concurrency 8`, both files `pass`. (Without the `openspec` CLI on PATH the loop test fails on the environment, not on the change.)

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | Committed plan fix after a failed readiness after the start: flow-check reports readiness fixed, `next` hands the readiness stage; on main it hands the proposal stage | Rerun of own tests: `AC-1 flow-check: a committed plan fix after a readiness that failed after the start hands the readiness again`, `AC-1 AC-2 loop: ...` and `AC-1 planDigestAt and planRevisedSince read the plan as committed` pass. Red run `proof/red-1.txt` shows the same tests failing before the change (hand-off `proposal`, `DC.planDigestAt is not a function`). Real run `proof/real-run.txt` step (4): after the committed edit of proposal.md `next` returned stage readiness, agent plan-readiness-reviewer (step 2 failure path returned stage proposal, change-planner). | pass |
| AC-2 | Readiness re-run `passed` then next step is the approval stop | Test `AC-1 AC-2 loop` passes. Real run step (5): readiness `result=passed attempt=3` committed, `next` returned kind end, state waiting-for-owner, why `waiting-approval-again`, exit 1. | pass |
| AC-3 | No commit changing the plan digest since the failure (nothing, tick only, uncommitted edit): planner kept | Tests `AC-3 loop: a tick alone ...` and `AC-3 flow-check: no committed plan fix since the failure keeps the planner` pass. Real run step (3), nothing more: still change-planner, stage proposal. | pass |
| AC-4 | Holds with no approval.md, approval with no Plan line, and devkit-lite with readiness stage | Test `AC-4 flow-check: the fix hands the readiness again with no approval, with an approval with no plan line, and in a devkit-lite flow with a readiness stage` passes. | pass |
| AC-5 | Existing behaviour stays; existing flow-check and change-loop tests green | Test `AC-5 flow-check: a passed readiness under an approval with no plan line, and a change not started, keep today's rules` passes; the own-files gate (32 files incl. flow-check.test.mjs and all change-loop*.test.mjs) is 3656 of 3656 pass, 0 fail. | pass |
| AC-6 | roadmap.md holds `## Round 30: loop fixes found in round 29` with the change's line, earlier lines unchanged | `git diff --numstat b0f3a71 HEAD -- openspec/roadmap.md` prints `3	0	openspec/roadmap.md` (3 added, 0 removed); `grep -n "Round 30" openspec/roadmap.md` finds the heading at line 243. | pass |
