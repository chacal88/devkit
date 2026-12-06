<!-- devkit-stage evidence result=passed attempt=2 commit=f1c798238f9a43169fe0280a8fec3771b9e722c6 -->
Commit: f1c798238f9a43169fe0280a8fec3771b9e722c6

# Evidence

Change: `board-survives-unreadable-line` · Date: 2026-12-06 · Verified by `devkit-core:pr-verifier` at the commit above
(working tree clean). Attempt 2: refreshed after the second merge of `origin/main` (train 64, commit `93a318f0`).
Since attempt 1 the history also holds review round 1 (commit `c5fb6488`), which corrected the plan's wording of AC-5
(it now says what the run decision does) and of AC-2 in `proposal.md`/`tasks.md`; the code was not changed by it.
The second merge had one conflict, in `plugins/openspec/hooks/change-loop.mjs`: the adjacent message keys
`line.unreadable` (this change) and `line.after-malformed` (the base) were both kept.

## Verification

How this was gathered. The verifier ran no suite file: on this Mac a suite file runs only with no
`/var/tmp/devkit-suite/whole-suite.lock` and under `env TMPDIR=/var/tmp/devkit-suite`, and the conductor already
saved every suite run under `proof/` (task 1.8, 1.9, 1.10). The verifier read those files, counted from them, and
ran `python3 scripts/check.py` and `openspec validate` itself at this commit (attempt 2: both exit 0, `all checks passed`
and `Change 'board-survives-unreadable-line' is valid`). Rows marked "before the second merge" are history of attempt 1.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase 1 gate (own files), before the second merge | `node scripts/test-suite.mjs --own-files` | pass (before the second merge): after the first base merge, `proof/own-files-after-merge.txt` holds 70 `selected` lines and 70 `pass` lines (the `selected` lines name `roadmap-board.test.mjs`, `roadmap-loop.test.mjs`, `roadmap-loop-conductor.test.mjs` and `change-loop-next.test.mjs`, each selected by the changed files), and ends `suite: 70 files, 4590 tests, 4590 pass, 0 fail, 421.8s, concurrency 10`, `exit 0`; no file is `FAIL` or `LEFT`. The same gate before that merge, `proof/own-files.txt`: 70 `selected`, 70 `pass`, `suite: 70 files, 4590 tests, 4590 pass, 0 fail, 1009.3s, concurrency 10`, `exit 0` |
| phase 1 gate (check) | `python3 scripts/check.py` | train: proven by the train record (the key `devkit.delivery.train` on `origin/main` holds this part and the change does not edit it; the verifier also ran it at this commit: `all checks passed`, exit 0) |
| 1.1, before the second merge | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs` | pass: `proof/change-loop-next.txt`, `suite: 1 files, 103 tests, 103 pass, 0 fail, 46.9s, concurrency 10`, `exit 0` (the "no internal term" test renders the new `line.unreadable` key in both languages) |
| 1.5, before the second merge | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs` | pass: `proof/roadmap-board.txt`, twelve `unreadable-line` tests pass, `suite: 1 files, 101 tests, 101 pass, 0 fail, 105.0s, concurrency 10`, `exit 0` |
| 1.6, before the second merge | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop.test.mjs` | pass: `proof/roadmap-loop.txt`, five `unreadable-line` tests pass, `suite: 1 files, 124 tests, 124 pass, 0 fail, 195.2s, concurrency 10`, `exit 0` |
| 1.7, before the second merge | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | pass: `proof/roadmap-loop-conductor.txt`, the `unreadable-line AC-5` conducted-run test passes, `suite: 1 files, 161 tests, 161 pass, 0 fail, 147.3s, concurrency 10`, `exit 0` |
| 1.8 | `openspec validate board-survives-unreadable-line --type change --strict` | pass: `Change 'board-survives-unreadable-line' is valid`, exit 0 (`proof/validate.txt`; the verifier ran it again at this commit with the same answer) |
| phase 1 gate (own files), after the second merge | `node scripts/test-suite.mjs --own-files` | pass: `proof/own-files-after-second-merge.txt` holds 70 `selected` lines (named there) and 70 `pass` lines, no file `FAIL` or `LEFT`, and ends `suite: 70 files, 4601 tests, 4601 pass, 0 fail, 422.7s, concurrency 10`, `exit 0` |
| phase 1 gate (check), after the second merge | `python3 scripts/check.py` | train: proven by the train record (the verifier also ran it at this commit: `all checks passed`, exit 0; `proof/check-after-second-merge.txt` ends `all checks passed`, `exit 0`) |
| 1.1, after the second merge | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs` | pass: `proof/post-merge-change-loop-next.txt`, `suite: 1 files, 103 tests, 103 pass, 0 fail, 48.1s, concurrency 10`, `exit 0` |
| 1.5, after the second merge | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs` | pass: `proof/post-merge-roadmap-board.txt`, `suite: 1 files, 101 tests, 101 pass, 0 fail, 103.0s, concurrency 10`, `exit 0` |
| 1.6, after the second merge | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop.test.mjs` | pass: `proof/post-merge-roadmap-loop.txt`, `suite: 1 files, 124 tests, 124 pass, 0 fail, 177.4s, concurrency 10`, `exit 0` |
| 1.7, after the second merge | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | pass: `proof/post-merge-roadmap-loop-conductor.txt`, `suite: 1 files, 161 tests, 161 pass, 0 fail, 109.0s, concurrency 10`, `exit 0` |
| 1.8, after the second merge | `openspec validate board-survives-unreadable-line --type change --strict` | pass: `Change 'board-survives-unreadable-line' is valid`, exit 0 (run by the verifier at this commit) |

Not run here: the whole suite. The delivery train runs `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`
at the merge, as `tasks.md` says in its Workflow follow-up. The own-files gate was run three times: before the first base merge and after it (`12718c17`), both 4590 tests, and
after the second merge (`93a318f0`), 4601 tests (the base added tests). The only commit after the last run, `f1c79823`,
records the proof, so the post-merge runs describe the code this evidence names.

### Acceptance criteria

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | An own open line whose next action throws `LoopUsageError`: `status --board` exits 0, prints every board, the line is under `stuck` with the reason `line.unreadable` and the error text | Tests in `proof/roadmap-board.txt` (all pass): `unreadable-line AC-1 status --board survives a LoopUsageError of an own line, in en and pt-BR`; `unreadable-line AC-1 boardPlaces files a recorded unreadable line in blocked and stuck, its row tagged when machines show and its reason not`. Real run, `proof/real-run-broken.txt`: the worktree's `roadmap-loop.mjs status --board --lang en` and `--lang pt-BR` exit 0 and print the boards `default` and `alpha`; `x` is in `groups.stuck` of `default` with a reason that names `x` and holds the error text (`x cannot be read here (schema no-such-schema has no flow.json ...): it stays blocked until it can be read`). Note: the real run's failure is the flow error of AC-2; the `LoopUsageError` case itself is proven by the test only | pass |
| AC-2 | The same for a `FlowUsageError` (a change open in a worktree whose branch is not its id) | `proof/roadmap-board.txt`: `unreadable-line AC-2 status --board survives a FlowUsageError of an own line whose script cannot be read here` passes. Real run (`proof/real-run-broken.txt`, `x` says `schema: no-such-schema`): exit 0 with every board and `x` under `stuck`. The same run on the main checkout's `roadmap-loop.mjs` exits 3 with `schema no-such-schema has no flow.json and is not a devkit schema`, which shows the defect before the change and the fix after it. The scratch project uses an unknown schema, not a worktree whose branch is not its id; the test's precondition (T2) holds the fixture the plan chose | pass |
| AC-3 | The text `status` exits 0 and lists the line in the blocked block with the same reason, in pt-BR and en | Tests: `unreadable-line AC-3 status lists a line with a LoopUsageError in the blocked block, in en and pt-BR` and `unreadable-line AC-3 status lists a line with a FlowUsageError in the blocked block` pass. Real run: `status --lang en` exits 0 and prints the block `Blocked` with `x   x cannot be read here (...)`; `status --lang pt-BR` exits 0 and prints `Travadas` with `x   x não pode ser lida aqui (...): fica bloqueada até poder ser lida`. The count line reads `Roadmap: 1 open of 1 · 1 in the queue · 0 archived` against `0 open of 1` when `x` is readable (in the readable run `x` is outside the roadmap), so `x` is counted among the open changes. `change-loop-next.test.mjs` renders `line.unreadable` in both languages (1.1) | pass |
| AC-4 | Any other error from the next action still stops the command | Tests, all pass: `unreadable-line AC-4 status --board stops with another error of an own line's next action` and `unreadable-line AC-4 status stops with another error of an own line's next action` (`proof/roadmap-board.txt`); `unreadable-line AC-4 next stops with another error of an own line's next action` and `unreadable-line guard: the stop lock lets the stop through when an own line fails with another error` (`proof/roadmap-loop.txt`); `unreadable-line guard: an open line with no action that the read did not record still throws` (`proof/roadmap-board.txt`). No real run of another error: the catch is only proven by these tests | pass |
| AC-5 | No behaviour changes in `run` or in a tick: they claim and start as before; the output of a conducted `run` and its tick is the same whether the line can be read or not | Tests, all pass: `unreadable-line AC-5 next with one place keeps the unreadable line's place and starts nothing`, `unreadable-line AC-5 next with two places starts the ready line and nothing on the unreadable one`, `unreadable-line AC-5 stop lock: an unreadable line and another ready refuses once naming the ready one` (`proof/roadmap-loop.txt`); `unreadable-line AC-5 decideRoadmap gives a recorded unreadable line its place, no action and one blocked line` (`proof/roadmap-board.txt`); `unreadable-line AC-5 a conducted run and its tick with an unreadable line work as with it readable` (`proof/roadmap-loop-conductor.txt`). Caveats the implementer named, kept here: T18 does not assert the call count of the openspec stub; T13 and T14 check that the blocked line is in `lines`, not its whole text | pass |
| AC-6 | Every other board is as without the unreadable line | Test: `unreadable-line AC-6 status --board prints every other board and line as with the line readable` passes (`proof/roadmap-board.txt`). Real run: `diff` of the `--board --lang en` output of `proof/real-run-broken.txt` and `proof/real-run-readable.txt` differs in one place only, the `stuck` group of `default` (`x` listed against `[]`); the board of `alpha` and the other groups of `default` are the same text. Guard test: `unreadable-line guard: collectRoadmap adds unreadable only when an own line failed` | pass |

### Real run

Scratch git project under `/var/tmp` (task 1.10): `openspec/config.yaml` says `schema: devkit-lite`; `openspec/roadmap.md`
holds `a`, `x`, `r`; `openspec/roadmaps/alpha.md` holds `a1`; change `x` says `schema: no-such-schema`. Proof:
`proof/real-run-broken.txt` and `proof/real-run-readable.txt` (`x` set to `schema: devkit-lite`).

| Command (worktree's `roadmap-loop.mjs`, `--load-limit 100`) | Exit | Observed |
| --- | --- | --- |
| `status --board --lang en` | 0 | boards `default` and `alpha`; `x` in `stuck` with its reason |
| `status --lang en` | 0 | block `Blocked` with `x` and its reason; `r` in the queue |
| `status --board --lang pt-BR` | 0 | the same boards, reason in pt-BR |
| `status --lang pt-BR` | 0 | block `Travadas` with `x` and its reason in pt-BR |
| main checkout's `roadmap-loop.mjs status --board --lang en` | 3 | the defect: `roadmap-loop: schema no-such-schema has no flow.json and is not a devkit schema`, no board |
| the same, `x` readable (`proof/real-run-readable.txt`) | 0 | the other boards equal the broken run's (see AC-6) |

### Defects

None found. Each proof file ends with `exit 0` and no file of either gate run is `FAIL` or `LEFT`.
