<!-- devkit-stage evidence result=passed attempt=2 commit=88807adfdeaced5627d6b9a06124233352e377b8 -->
Commit: 88807adfdeaced5627d6b9a06124233352e377b8

# Evidence: roadmap-run-preopens-sessions

Attempt 2, at commit 88807adf: the branch merged `origin/main` at 717e78c1 and review round 1 fixes
landed (T-42, line 4 of the ADR, one follow-up line). The two long gate runs below were re-run in this
stage, one after the other, with no other suite on the machine (no suite lock, load 1.5 to 2.7). The
proof files under `proof/` hold extracted lines only. No uncommitted file outside `openspec/`.

## Verification

### Gates

Each selective gate part is its own row: it is never a whole-suite pass. All runs used
`TMPDIR=/var/tmp/devkit-suite`. A run's `selected` lines are one per selected test file, counted in
the proof file.

| Gate | Command | Result |
| --- | --- | --- |
| 1.10 | `node scripts/test-suite.mjs --own-files --direct` | pass: `--direct` tier; 35 `selected` lines in `proof/gate-phase1-own-files-direct.txt` (among them `roadmap-loop-sessions.test.mjs`, `roadmap-loop-conductor.test.mjs`, `roadmap-loop-followups.test.mjs`, `roadmap-loop.test.mjs`, `roadmap-named.test.mjs`, `guard.test.mjs`); no `FAIL`, no `LEFT`; `suite: 35 files, 2757 tests, 2757 pass, 0 fail, 225.1s, concurrency 10` |
| 1.10 | `python3 scripts/check.py` | train: proven by the train record |
| 2.8 | `node scripts/test-suite.mjs --own-files --direct` | pass: `--direct` tier; 38 `selected` lines in `proof/gate-phase2-own-files-direct.txt`; no `FAIL`, no `LEFT`; `suite: 38 files, 3015 tests, 3015 pass, 0 fail, 223.4s, concurrency 10` |
| 2.8 | `python3 scripts/check.py` | train: proven by the train record |
| 3.4 | `node scripts/test-suite.mjs --own-files` | pass: the full own-files tier, run again at attempt 2 (7.6 minutes, `env TMPDIR=/var/tmp/devkit-suite`); 80 `selected` lines and 80 `pass` lines in `proof/gate-phase3-own-files.txt`; no `FAIL`, no `LEFT`; `suite: 80 files, 5337 tests, 5337 pass, 0 fail, 453.3s, concurrency 10` |
| 3.4 | `python3 scripts/check.py` | train: proven by the train record |
| 3.1 | `openspec validate roadmap-run-preopens-sessions --type change --strict` | pass: run with `--no-interactive`; `Change 'roadmap-run-preopens-sessions' is valid`, exit 0 (`proof/validate.txt`) |
| 3.1 | `python3 scripts/gen-catalog.py --check` | pass: no output, exit 0 (`proof/validate.txt`) |
| 3.1 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0 (`proof/validate.txt`) |
| 3.1 | `claude plugin validate .` | pass: earlier run at an earlier commit, `Validation passed with warnings`, exit 0 (the warning is about a pack this change does not touch); not re-run at attempt 2 because the `claude` command is refused in this worktree and no binary was found (`proof/validate.txt`) |
| train head | `node scripts/test-suite.mjs --own-files` | pass: simulated head, `result` `passed`, exit 0, 7.5 minutes, `proof/train-head-run.txt` and `proof/train-head.txt` (80 `selected` lines, 80 `pass` lines, no `FAIL`, no `LEFT`; head `9e8c76a0fa5ed357c8d093464aff761b3de5406c`; `numbered`: `docs/adr/0054-roadmap-run-preopens-sessions.md` to `docs/adr/0054-roadmap-run-preopens-sessions.md`; no conflicts); `suite: 80 files, 5337 tests, 5337 pass, 0 fail, 444.3s, concurrency 10` (base 39087e6, branch 88807ad) |

The `python3 scripts/check.py` rows read `train:` because `devkit.delivery.train` on `main` is
`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`: the train runs that
part and records it, and this change does not edit the key. No row above is a whole-suite pass.
`python3 scripts/check.py` was also run once at attempt 2 and printed `all checks passed`, exit 0;
`python3 scripts/gen-catalog.py --check` (no output, exit 0) and
`node plugins/compozy/kit/scripts/gen-agents.mjs --check` (`21 CompozyOS agents are up to date`, exit 0)
ran in the same pass (`proof/validate.txt`). The two `--own-files --direct` rows of 1.10 and 2.8 come
from the phase gates and were not re-run here; the 3.4 run selects the files they cover again.

### Task 1.9: the kept tests run alone

Each file was run alone with `node scripts/test-suite.mjs <file>`; each `suite:` line reads `0 fail`
(`proof/alone-phase1-<file name>.txt`):

| File | suite line |
| --- | --- |
| `roadmap-loop-upfront-check.test.mjs` | 1 files, 47 tests, 47 pass, 0 fail |
| `roadmap-named.test.mjs` | 1 files, 283 tests, 283 pass, 0 fail |
| `roadmap-board.test.mjs` | 1 files, 101 tests, 101 pass, 0 fail |
| `tick-gate.test.mjs` | 1 files, 68 tests, 68 pass, 0 fail |
| also run alone: `change-loop-declared-ends`, `change-loop-next`, `guard`, `stage-models-table` | 62, 103, 222, 53 tests; 0 fail each |

`git diff origin/main --stat` over the four named files shows only
`plugins/openspec/hooks/roadmap-named.test.mjs` (5 insertions, 3 deletions); the other three are not
in the diff, as task 1.9 states.

### Deviation: kept tests the change replaced

`proposal.md` ("Kept tests the change replaces") lists the kept tests edited beyond the rows of
`design.md` D-15, each keeping its invariant:

- `roadmap-named.test.mjs`: AC-14 ("a default run prints, returns and writes what it did before this
  change") and AC-4 ("alpha stop with both runs under way leaves roadmap-run.json byte for byte"),
  the only one of the four task 1.9 files that changed.
- `roadmap-loop.test.mjs`: "roadmap-loop status: nothing written" (board row now `Under way`) and
  "roadmap-loop run: U4 the same session keeps what is under way and changes the number" (one
  `start-session` per item in place of `install-task`).
- `test-suite.test.mjs`: "test-map-hub-links AC-3" and "fast-suite AC-8" (the map's entries for
  `roadmap-loop-sessions` and the new `direct` entry of `run-file.mjs`).

### Host probe (task 1.0, `proof/probe.txt`, `proof/probe-first-message.txt`, `proof/probe-input.json`)

Run on 2026-12-06 in a scratch project, with `mcp__ccd_session__start_session` called on a turn the
owner typed. No stop condition of D-16 held. Sections recorded:

1. `start_session` answered `Started session "devkit: probe" (session_id: local_cb93a475-..., name: probe-xxxx-2)`; the host suffixed a taken name and the session id is the fact the plan reads.
2. The started session's first user message is kept whole in `proof/probe-first-message.txt` (a
   `<system-reminder>` note, `Background (from the session that started this one):`, `Task:`, the prompt
   whose first line is `devkit-roadmap-item: default probe 0123456789abcdef`); its first report was `probe waiting`.
3. The starting session got a turn when the probe's turn ended (`wake_when_done` took effect).
4. `SendMessage` was delivered (`delivery: delivered`) and the probe replied `probe woken: probe order one`.
5. `list_sessions` with `{ "include_archived": false, "limit": 500 }` answered 236,553 characters, saved to
   a file by the host; the started session's row carries `sessionId`, `state`, `live`, `nestedUnder`, `startedBy`.

One host fact differed from the first design: the unlinked list overflows, so D-12 step 1 asks for the run's
family only (`linked` true), revised before task 1.1. A second observation (run B) was made by the
coordinator session itself and is recorded as a deviation, not as the proof.

### Live run (task 2.6, `proof/live-run.txt`): partial

Who opened it: the run's session was opened by the coordinator session on a turn the owner typed (the
owner's words `6 o que voce achar melhor`), with `/devkit roadmap` as its first message. It was not a
command typed by the owner in the scratch project's own session, so the typed-command wording of D-16 is
not claimed. Sections 1 to 6 of the file show:

1. Both item sessions started at once and waiting: `items.p1` and `items.p2` carry a session id, distinct markers, equal `at` (`2026-12-06T14:10:08.266Z`), `refused` null, `lost` null; `p2`'s one waiting line `p2 espera a ordem da rodada do roadmap.`.
2. The order to `p1` by message: `orders.p1.at` is 14:10Z, `claimedAt` 22:14Z is the later re-claim after the grill answers, not the first claim; no `orders.p2` (`p2` waits for `p1`, one place).
3. `p1` opened its change with `change-loop.mjs open`: the scratch project's worktree for `p1` and the commit `chore(openspec): open p1`; no `/devkit change` was typed in it.
4. No scheduled task: the run file reads `"task": null`.
5. The grill's questions were asked and answered by the run's session, not by the item's session; the answers went into `requirements.md` and the script recorded `wakes.p1`.
6. The run stopped at `p1`'s plan stage on a host limit: the app did not read the agents of a project plugin from a directory marketplace, also after an app restart (a fresh probe session confirmed it). It is a limit of the host, not a rule of this change.

What the live run does not prove: the end of `p1`, the order to `p2`, the `get_session` row, and the two failure paths (a) a start the host refuses on a turn the owner did not type and (b) a closed session, `lost`, and the second typed command starting a session for that item only. By the owner's delegated decision (`proposal.md`, Deferred live proof) they go to the Workflow follow-up of `tasks.md`, the first real run after the merge; until then tests T-8 to T-16, T-18, T-19 and T-24 carry them.

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `typed-turn-opens-all`: one typed turn starts one session per pending, unticked, unarchived item (an item whose `after:` is not archived included), records each, lists a refused item as without a session | Variants. Start and record: T-3 (two pending items give two `start-session` actions with D-3's input, items recorded with distinct markers). Ticked, archived and other-round lines get none: T-4. Item whose `after:` is not archived still gets one: T-5. Refused item recorded and listed: T-10 (`started` records a refusal). All in `roadmap-loop-sessions.test.mjs`, which passes in the 1.10, 2.8 and 3.4 gate runs. Live: section 1 of `proof/live-run.txt` shows `p1` and `p2` started at once, `p2` with `after: p1`, nothing refused or lost. The refused item is proven by T-10 only, not live. | pass |
| AC-2 | `waiting-does-nothing`: before its order a session prints one waiting line and creates no worktree, branch, change folder, claim or file, asks no question | T-12 (no order: the waiting line, the run file byte-equal, no folder, branch or worktree); T-32 (`ask` refused in an item's session). Live: section 1 shows `p2`'s one line and nothing else, and `p2` has no `orders` entry; section 3 shows that only `p1`, once ordered, got a worktree. | pass |
| AC-3 | `order-by-message`: the run's session orders an item only when ready by the tick's readiness; no item is ordered twice | T-17 (`orderReady`, one test per condition of D-8 and its negative: train first, stopping, not queued, archived, holds, places, `after:`); T-18 (`wakeDue`); T-19 (the order is in the run file before the output; a second `conduct` gives no order). Live: section 2 shows the order to `p1` by message and no order to `p2` while `p1` is unfinished with one place. The order to `p2` after `p1` ends is not proved live (follow-up). Review round 1 fix, `coordination-locks` scenario "The stopping run's typed session holding the train": T-42 (`roadmap-loop-sessions.test.mjs`) pins that `roadmapStopDecision` allows at once the stop of the typed run's session that holds the live train claim, with no train hold, while the run is stopping. At attempt 2, `node --test --test-name-pattern=T-42 plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` ran alone: 1 test, 1 pass, 0 fail; the whole file ran alone: 119 tests, 119 pass, 0 fail (`proof/validate.txt`); the file passes again in the 3.4 gate run. | pass |
| AC-4 | `order-opens-change`: on its order a session opens its change with `change-loop.mjs open` and no typed command; the `devkit` skill stays not invocable by the model | T-13 (ordered, no claim: the claim and the root printed); T-27 (the skill's typed part); `grep -n "disable-model-invocation: true" plugins/openspec/skills/devkit/SKILL.md` prints one line (task 1.8 check); the `roadmap-named.test.mjs` AC-4 pin was edited and passes alone. Live: section 3, the worktree and the `open p1` commit, no `/devkit change` typed. | pass |
| AC-5 | `gates-by-file`: an ordered session calls no AskUserQuestion; each owner gate reaches the run's session as an owner line, its decision travels by file; a message carries only an order or a wake-up | T-32 and T-33 (`guard.test.mjs`: ask refused and writers limited in an item's session, each with negatives), T-19 (the message of D-7), T-18 (wake). Live, in part: section 5 shows the grill's questions asked and answered by the run's session, the answers written to a file and one wake recorded in `wakes.p1`. The rest (a gate through to the end of `p1`) is not proved live. | pass |
| AC-6 | `retype-fills-gaps`: typing again starts sessions only for items that have none, never a second for an item with a live session | Proved before the merge by unit tests in `roadmap-loop-sessions.test.mjs`, which pass in the 3.4 gate run (80 files, 5337 tests, 0 fail). T-8: typed again with `--live`, a session it names gets no action, one it does not name gets a new marker, and the live flags are the whole answer. T-9: with `--live-unknown` the recorded sessions are kept (`roadmap-sessions-kept` once) and an unrecorded id is still started. T-10: `started` records a session and a host refusal, ignores an unknown id and an id already holding a session. T-11 to T-16: `item-turn` judges a replaced marker, a missing order, a stopping run, another session's live claim, and a hold, so a retyped item never gets a second claim. T-18: `wakeDue`, one wake per key. T-19: a second `conduct` gives no second order. T-24: `lost` marks a session lost, keeps its order, and the next typed run starts a new session for that item only. Variants (a) a host refusal on a turn the owner did not type and (b) a closed session, `lost`, are covered by T-10 and T-24. The live proof of the retype and of these two failure paths is deferred to the Workflow follow-up of `tasks.md` (the first real run after the merge) by the owner's delegated decision (`proposal.md`, Deferred live proof); section 6 of the live run records one second typed run that kept both live sessions and started none. | pass |
| AC-7 | `no-scheduled-task`: the typed run creates no scheduled task | T-28 (no output of `run`, `started` or `conduct` names `install-task`, `create_scheduled_task` or a cron); the 386 test of `roadmap-loop-conductor.test.mjs` asserts no `install-task` action and no scheduled-task verb. Live: section 4, the run file reads `"task": null`. | pass |
| AC-8 | `adr-recorded`: a new ADR supersedes the decisions of ADR 0044 it reverses, states the typed command is the go-ahead, records the owner's `4 aceito` and the coordinator's reading apart | `docs/adr/0054-roadmap-run-preopens-sessions.md` exists: "Supersedes in part: ADR 0044" names the decisions; the `4 aceito` line and "Coordinator's reading (not the owner's words)" are separate; T-40 (documents); `openspec validate ... --strict` passes (`proof/validate.txt`). Line 4 of the ADR (`Accepted by:`) now cites the owner's own typed words `Aprovo o plano e aceito o ADR`, typed in the change's own session, and says the later plan re-approvals were delegated and accept no record (ADR 0052). The ADR file is unnumbered (`Number: none`): the train's join gives it the next free number on the base, and the simulated train head run numbered it in `proof/train-head-run.txt` (`numbered` is a record of that run, not a number this change fixes; main took `0053` for another record). Note: the file's `Status` line reads `accepted`, after the owner's plan approval (`approval.md`), not `proposed` as the criterion words it for the time before approval. | pass |
| AC-9 | `local-sessions-only`: sessions start on the typed machine; an item on another machine is listed as without a session, never started over SSH | T-6 (an item `remoteVerdict` gives `elsewhere`, and one placed on another machine, gets no action, one `roadmap-no-session-elsewhere` line, nothing recorded); `roadmap-loop-upfront-check.test.mjs`, `roadmap-board.test.mjs` and `tick-gate.test.mjs` pass alone (task 1.9). Tests only, no live run. | pass |
| AC-10 | `live-run-proof`: a real run on the host with at least two pending items shows both sessions started and waiting, then one ordered session opening its change | `proof/live-run.txt` sections 1 to 3 (`p1` and `p2` started and waiting, `p1` ordered by message and opening its change in the scratch project), made by the coordinator session on the owner's typed words, not the owner's own typed command. The run stopped at `p1`'s plan stage on a host limit (sections 6). The criterion as `requirements.md` words it is shown. | pass |

### Defects and rows this stage could not support

- `python3 scripts/check.py` has no proof file of its own beyond `proof/validate.txt`; its three gate rows read `train:` because the train command of `main` runs and records it. It was run once here and passed.
- `claude plugin validate .` was not re-run at attempt 2 (the `claude` command is refused in this worktree); its row cites the earlier pass.
- AC-6: its live proof is deferred to the Workflow follow-up by the owner's decision; its row rests on unit tests.
- No defect found in what the proof files show.
