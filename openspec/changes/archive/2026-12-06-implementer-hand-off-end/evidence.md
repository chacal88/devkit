<!-- devkit-stage evidence result=passed attempt=1 commit=36df92f80dce466ee776d8e395a407ffe949f633 -->
Commit: 36df92f80dce466ee776d8e395a407ffe949f633

# Evidence: implementer-hand-off-end

## Verification

All gate output was produced by the conductor after the merge of `origin/main` and committed under
`openspec/changes/implementer-hand-off-end/proof/`; this verification re-ran only the cheap checks.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.7 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: `proof/gate-own-files.txt` holds 64 `selected` lines (tdd-implementer kit, change-loop, release-note, train-head-gate, guard and ship-change tests among them) and `suite: 64 files, 4148 tests, 4144 pass, 0 fail, 1646.0s, concurrency 6`, run after the merge of origin/main |
| 1.7 evidence gate | `python3 scripts/check.py` | train: proven by the train record (also re-run here: `all checks passed`, exit 0) |
| 1.7 evidence gate | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0 |
| 1.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs` | pass: `suite: 1 files, 67 tests, 67 pass, 0 fail, 4.7s` |
| 1.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs` | pass: `suite: 1 files, 106 tests, 106 pass, 0 fail, 37.1s` |
| 1.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` | pass: `suite: 1 files, 215 tests, 215 pass, 0 fail, 91.4s` |
| extra | `python3 scripts/gen-catalog.py --check` | pass: exit 0 |
| extra | `node plugins/openspec/hooks/change-loop.mjs merge-check implementer-hand-off-end --lang pt-BR` | pass: `result: green`, 0 reds, exit 0 |
| extra | `git diff origin/main -- plugins/openspec/hooks/guard.mjs` | pass: empty (FAILURE_LINE unchanged) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | merge-commit-stated | The T12 rows and T4 of the touched tests pass (train-head-gate, release-note, own-files gate). Real runs `proof/real-run/summary.txt` C1, C2, C9, C10 (merged-clean: merge commit made, clean tree), C3, C4, C7, C8 (merged-fix-open: merge committed, the fix left uncommitted), C11, C12 (held-fix-open), C5, C6 (branch-fix-open: no merge, fix left open); every case `met`, folders `proof/real-run/C1` to `C12`. | pass |
| AC-2 | last-line-stated | T4 pins the agent and kit copy; the 12 non-refused real cases each end in the stated `Outcome:` line, checks in each `proof/real-run/C<n>/checks.txt` all `met`. | pass |
| AC-3 | uncommitted-merge-fails | Real cases C13 and C14 (`proof/real-run/C13`, `C14`; host refusing commits, loop and ship forms): `failure`, HEAD unchanged, merge left in progress, next step `commit` seen; both `met`. | pass |
| AC-4 | failure-line-matches | `guard.test.mjs` T5 (failure plus sentence is a failure) and T6 (success plus sentence is not) pass in the whole file (215 pass). `proof/mutations.txt`: mutation 1 (FAILURE_LINE ending `failure$/m`) fails T5; mutation 2 (fallback brief gains the merge sentence) fails train-head-gate T2. `guard.mjs` has no diff against origin/main. | pass |
| AC-5 | real-run | `proof/real-run/summary.txt`: 14 rows, C1 to C14, all `met` (success path C1 to C12, failure path C13 and C14); `proof/real-run/probe.txt` shows login ok and `devkit-core:tdd-implementer` loaded from this worktree's `plugins/core`; sources in `proof/real-run/sources.txt`. | pass |

Outcome: verified
