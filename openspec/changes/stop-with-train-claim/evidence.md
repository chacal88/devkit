<!-- devkit-stage evidence result=passed attempt=1 commit=2898fc5361d73f88b07295a527aecd80cfabdfd0 -->
Commit: 2898fc5361d73f88b07295a527aecd80cfabdfd0

# Evidence

Change: `stop-with-train-claim`. Outcome: verified.

## Verification

The test runs were made by the conducting session under its suite slots; their extracted lines are under
`proof/`, and this verification read them and ran no test file. It ran `python3 scripts/check.py` and the two
`openspec validate` commands itself. The product and document files (`plugins/`, `docs/`, `scripts/`) are the
same at `3de12b59` (mutations), at `b559a33a` (green own-files run) and at this commit.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.10 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit; the command is also a part of the train's command |
| 1.11 | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/ds` and `--concurrency=3` at `b559a33a`; the 78 `selected` lines, the two edited test files among them, are in `proof/gate-own-files.txt`; `suite: 78 files, 5518 tests, 5518 pass, 0 fail, 1511.1s, concurrency 3`; exit 0 |

The first own-files run, at `bbbcc502`, exited 1 with one failing test
(`change-loop retire: /conduct is not shipped and nothing points at it`; 5517 of 5518 passed;
`proof/gate-own-files-red-main.txt`). The test was red on `main` and was fixed there by `e06cb94e`, which was
merged at `b559a33a` before the run of row 1.11. That merge changed only
`openspec/roadmaps/compozy.md` and `openspec/specs/change-coordination/spec.md`. The merge check is green for
`b559a33a` (`merge-check.json`), and `origin/main` as present locally is an ancestor of this commit (no fetch).

### Task runs

| Task | Command | Result |
|---|---|---|
| 1.3 | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | pass: red on the base as the plan expects: exit 1, the five failing tests are S1, S2, S3, S5 and S11; `suite: 2 files, 283 tests, 278 pass, 5 fail, 126.7s, concurrency 3` (`proof/red.txt`, at `3b054fdb`; same prefix and flag as row 1.11) |
| 1.6 | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | pass: exit 0, S1 to S11 among the passing tests; `suite: 2 files, 283 tests, 283 pass, 0 fail, 129.8s, concurrency 3` (`proof/green.txt`) |
| 1.7 | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` | pass: M1 fails the AC-3 test (S4), M2 fails the AC-4 test (S5), M3 fails the hold test (S2), each 127 of 128 and exit 1; reverted after (`proof/mutations.txt`, at `3de12b59`) |
| 1.9 | `openspec validate stop-with-train-claim --type change --strict` | pass: `Change 'stop-with-train-claim' is valid` |
| 1.9 | `openspec validate --specs --strict` | pass: 29 passed, 0 failed, no `[WARNING]` line |

### Acceptance criteria

The tests named S1 to S11 are those of `design.md` D-4; their passing lines are in `proof/green.txt`, and their
two files are also in the own-files run of row 1.11.

| AC | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | The stopping run's typed session holding the claim with no background task stops at once; the run file then holds `train.claim: null`, `train.hold` unchanged | Allowed at once: S1 (`allow`, `stopping`) and S11 (`guard.mjs stop` exits 0, one log record `stop`/`allow`/`stopping`). Claim null: S1 and S11. No hold kept as none: S1. `github` wait kept: S2. `owner` wait kept: S2. Mutation M3 fails S2 | pass |
| AC-2 | After that stop a ready train is claimable at once | S3: `trainReady` is false before the stop with a fresh heartbeat and true right after it, without the idle bound passing | pass |
| AC-3 | Another session's train claim is left as it was | S4: the stop is allowed and the run file is byte-identical. Mutation M1 fails S4 | pass |
| AC-4 | With a background task the stop is allowed and the claim is kept | Stop allowed: S5, first stop. Claim kept: S5, file unchanged, and the next stop with no task releases it. Mutation M2 fails S5 | pass |
| AC-5 | A run file that cannot be written (locked) or read leaves the stop allowed | Locked: S6 (allowed in under 10 s, file unchanged, lock left). Unreadable: S7 (allowed, broken content unchanged) | pass |
| AC-6 | The `coordination-locks` scenario says the claim is released, and no other stop, hand-off or tick behaviour changes | Scenario text: `grep -n "claim is released\|train claim is empty" specs/coordination-locks/spec.md` finds "the claim is released first" in the stopping-run scenario of the delta, and both strict validations pass (task 1.9). Item's session of a stopping run: S9 (a) and the T-34 tests. Typed session of a run not stopping: S9 (b) and the T-34 test `refused once, then allowed`. No claim, no file written: S8. Tick's session of a stopping run holding the claim: S10 and the conductor stop tests at base lines 1894, 1914 and 1934. Hand-off: the T-35 hand-off tests of the sessions file and the hand-off tests of the conductor file, unchanged, pass in the green run; the hunks of `roadmap-loop.mjs` are only the new helper and the RS1 branch of `roadmapStopDecision` | pass |

### Not covered

No real `/devkit roadmap stop` session was run. The hook was exercised as the installed `Stop` command on a
fixture input (S11).
