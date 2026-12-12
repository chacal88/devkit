<!-- devkit-stage evidence result=passed attempt=2 commit=89240ce902efc937cb6f643ea98ab161fca8837e -->
Commit: 89240ce902efc937cb6f643ea98ab161fca8837e

# Evidence

Change: `stop-with-train-claim`. Outcome: verified.

## Verification

The test runs were made by the conducting session under its suite slots; their extracted lines are under
`proof/`, and this verification read them and ran no test file. It ran `python3 scripts/check.py` and the two
`openspec validate` commands itself. The commits after `a70b0e70` (the tree of the green own-files run)
change only `merge-check.json` and `proof/gate-own-files.txt`.

### Since the previous evidence

- Review round 1 was rejected on two important findings (`review.md`). Both were fixed in `adb92052`, with no
  behaviour change (no line of `roadmap-loop.mjs` in that commit):
  - A new test, `sessions stop-with-train-claim AC-1: the typed session of a stopping named run releases the
    train claim of the default run file` (`alpha stop`). `proof/review-fix.txt`: 129 of 129 green, and
    mutation M4 (the release reads the named roadmap's run file) fails that test, 128 of 129, exit 1. The
    file's header names `bb2a304f`, the commit before the fix commit.
  - The flow page sentence is now scoped to the session the owner typed the run in. It therefore differs from
    the literal wording of `design.md` D-3, which says "A session whose run word is `stop`". The substring
    that task 1.5 checks is still in the sentence.
- The named-run test is outside the list of `design.md` D-4 (S1 to S11, S1 being the rewritten T-42). Counted
  by name in the two files there are 12 tests of this change: 11 in the sessions file and 1 in the conductor
  file. The named-run test is the twelfth. Task 1.1's check expected 10 names in the sessions file at the time
  it was ticked; it now holds 11.
- No plan file (`proposal.md`, `design.md`, `tasks.md`, `specs/`, `release.md`, `approval.md`) was committed
  to since round 1, so the approval digest is unchanged.
- `origin/main` at `d38f61f0` (train 121) was merged in `a70b0e70`, with no conflict. The merge did not change
  `roadmap-loop.mjs` or the two test files of this change. It did change `docs/openspec-flow.md`, so task 1.8
  calls for the task 1.6 run again: no separate run of the two files is recorded, and both are among the
  selected files of the green own-files run on the merged tree (row 1.11). The merge check is green for
  `a70b0e70` (`merge-check.json`), and `origin/main` as present locally is an ancestor of this commit (no
  fetch).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.10 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit; the command is also a part of the train's command |
| 1.11 | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/d` and `--concurrency=3` at `a70b0e70`; the 78 `selected` lines, the two edited test files among them, are in `proof/gate-own-files.txt`; `suite: 78 files, 5527 tests, 5527 pass, 0 fail, 1514.5s, concurrency 3`; exit 0 |

This run supersedes the earlier green one (5518 tests, at `b559a33a`). Before that one, the first own-files
run, at `bbbcc502`, exited 1 with one failing test
(`change-loop retire: /conduct is not shipped and nothing points at it`; 5517 of 5518 passed;
`proof/gate-own-files-red-main.txt`). The test was red on `main`, was fixed there by `e06cb94e`, and the fix
was merged at `b559a33a`.

### Task runs

| Task | Command | Result |
|---|---|---|
| 1.3 | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | pass: red on the base as the plan expects: exit 1, the five failing tests are S1, S2, S3, S5 and S11; `suite: 2 files, 283 tests, 278 pass, 5 fail, 126.7s, concurrency 3` (`proof/red.txt`, at `3b054fdb`) |
| 1.6 | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | pass: exit 0, S1 to S11 among the passing tests; `suite: 2 files, 283 tests, 283 pass, 0 fail, 129.8s, concurrency 3` (`proof/green.txt`, before the review fix and the merge) |
| 1.7 | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` | pass: M1 fails the AC-3 test (S4), M2 fails the AC-4 test (S5), M3 fails the hold test (S2), each 127 of 128 and exit 1; reverted after (`proof/mutations.txt`, at `3de12b59`) |
| review fix | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` | pass: `suite: 1 files, 129 tests, 129 pass, 0 fail, 51.2s, concurrency 3`; M4 fails the named-run test, 128 of 129, exit 1 (`proof/review-fix.txt`) |
| 1.9 | `openspec validate stop-with-train-claim --type change --strict` | pass: `Change 'stop-with-train-claim' is valid`, exit 0, run by the verifier at this commit |
| 1.9 | `openspec validate --specs --strict` | pass: 29 passed, 0 failed, exit 0, no `[WARNING]` line, run by the verifier at this commit |

### Acceptance criteria

The tests named S1 to S11 are those of `design.md` D-4. Their passing lines are in `proof/green.txt`, the
named-run test is covered by `proof/review-fix.txt`, and their two files are in the own-files run of row 1.11.

| AC | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | The stopping run's typed session holding the claim with no background task stops at once; the run file then holds `train.claim: null`, `train.hold` unchanged | Allowed at once: S1 (`allow`, `stopping`) and S11 (`guard.mjs stop` exits 0, one log record `stop`/`allow`/`stopping`). Claim null: S1 and S11. Named run (`alpha stop`): the named-run test, default run file's claim null and no run file of `alpha` made; M4 fails it. No hold kept as none: S1. `github` wait kept: S2. `owner` wait kept: S2. M3 fails S2 | pass |
| AC-2 | After that stop a ready train is claimable at once | S3: `trainReady` is false before the stop with a fresh heartbeat and true right after it, without the idle bound passing | pass |
| AC-3 | Another session's train claim is left as it was | S4: the stop is allowed and the run file is byte-identical. M1 fails S4 | pass |
| AC-4 | With a background task the stop is allowed and the claim is kept | Stop allowed: S5, first stop. Claim kept: S5, file unchanged, and the next stop with no task releases it. M2 fails S5 | pass |
| AC-5 | A run file that cannot be written (locked) or read leaves the stop allowed | Locked: S6 (allowed in under 10 s, file unchanged, lock left). Unreadable: S7 (allowed, broken content unchanged) | pass |
| AC-6 | The `coordination-locks` scenario says the claim is released, and no other stop, hand-off or tick behaviour changes | Scenario text: `grep -n "claim is released\|train claim is empty" specs/coordination-locks/spec.md` finds "the claim is released first" at line 23, the stopping-run scenario of the delta, and both strict validations pass. Item's session of a stopping run: S9 (a) and the T-34 tests. Typed session of a run not stopping: S9 (b) and the T-34 test `refused once, then allowed`. No claim, no file written: S8. Tick's session of a stopping run holding the claim: S10 and the conductor stop tests. Hand-off: the hunks of `roadmap-loop.mjs` against `origin/main` are only the new helper and the RS1 branch of `roadmapStopDecision`, and the hand-off tests of the two files pass in the own-files run | pass |

### Not covered

No real `/devkit roadmap stop` session was run. The hook was exercised as the installed `Stop` command on a
fixture input (S11).
