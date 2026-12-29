<!-- devkit-stage evidence result=passed attempt=3 commit=ac3c7281cfdcb122da70e2e61de32e231f0ad1c5 -->
Commit: ac3c7281cfdcb122da70e2e61de32e231f0ad1c5

# Evidence: item-sessions-other-machines

## Verification

How this file was made: the verifier ran no test, no gate and no train-head step, because a release train
held the machine. It read the saved output under `proof/`, the change's texts, the test names and the
docs, with `grep` and `git`. The T numbers are those of `design.md`, "The tests";
`roadmap-loop-remote-items.test.mjs` holds 73 tests. The first merged base was `origin/main` `116aa349`. The base is now `origin/main` `3abdd84c` (train 158), merged into the branch; the earlier phase runs
predate that merge. The last evidence gate and the train head ran on `864350b9`; the commit after it changes
only files under `openspec/changes/item-sessions-other-machines/`.

No live remote run was made: ADR [item-sessions-other-machines-remote-proof]
(docs/adr/item-sessions-other-machines-remote-proof.md) decision 1 allows it, replacing the real run with
the fake-host tests, so the calls H-1 (`start_session` over SSH), H-2 (`SendMessage` to that session), H-3
(`list_sessions` and `get_session` answering for it), H-4 (`set_session_title` on it) and H-5 (the system's
`ssh` with `BatchMode=yes` and `node` on the listed machine's `PATH`) ship unproven.

The two writes of the stop and of start anyway on a listed machine are also unproven on a real machine
(ADR [item-sessions-other-machines-remote-controls] decision 6): they are proved by the fake host only.

Plan approval: the latest `approval.md` records the owner's words as "`a`". As the conducting session
reports it (the verifier did not see the exchange), that was the owner's typed answer, in that session, to
the question asking to approve the plan revision aligned with the fixes, where option A read
'Aprovo a revisão do plano alinhada às correções'.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.13 phase-1 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 47 `selected` lines are in proof/gate-1.txt; `suite: 47 files, 3177 tests, 3177 pass, 0 fail, 1030.3s, concurrency 3`; fake git, load 3.02 at start and 2.45 at end (8 cores). The file records no exit line and no commit |
| 2.8 phase-2 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 49 `selected` lines are in proof/gate-2.txt; `suite: 49 files, 3591 tests, 3591 pass, 0 fail, 1007.9s, concurrency 3`; fake git, load 0.15 at start and 1.31 at end (8 cores). The file records no exit line and no commit |
| 3.3 phase-3 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 52 `selected` lines are in proof/gate-3.txt; `suite: 52 files, 3858 tests, 3858 pass, 0 fail, 1109.2s, concurrency 3`; exit 0 at `5d5e231b`, load 1.23 before and 2.69 after |
| 4.5 phase-4 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 52 `selected` lines are in proof/gate-4.txt; `suite: 52 files, 3858 tests, 3858 pass, 0 fail, 1098.2s, concurrency 3`; exit 0 at `57a9d683`, load 2.53 before and 2.68 after |
| 7.16 phase-5 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 52 `selected` lines are in proof/gate-5.txt; `suite: 52 files, 3880 tests, 3880 pass, 0 fail, 1191.2s, concurrency 3`; exit 0 at `b2123242`, load 3.76 before and 1.97 after |
| 8.2 specs strict | `node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs` | pass: `suite: 1 files, 8 tests, 8 pass, 0 fail, 8.6s, concurrency 1`, exit 0 at `d56dcbbe` with the plan revision uncommitted; proof/specs-strict.txt |
| 8.3 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: the 92 `selected` lines are in proof/gate-evidence.txt; `suite: 92 files, 6239 tests, 6239 pass, 0 fail, 1575.5s, concurrency 3`; exit 0 at `864350b9`, load 1.34 before and 2.09 after |
| 8.4 evidence gate (also 7.17) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 at `864350b9`, same run as the evidence gate; proof/gate-other.txt |
| 8.5 evidence gate | `claude plugin validate .` | pass: `Validation passed`, exit 0 at `864350b9`, same run; proof/gate-other.txt |
| 8.6 evidence gate | `python3 scripts/gen-catalog.py --check` | pass: exit 0 at `864350b9`, same run; proof/gate-other.txt |
| 8.7 evidence gate | `openspec validate item-sessions-other-machines --type change --strict` | pass: `Change 'item-sessions-other-machines' is valid`, exit 0 at `864350b9`, same run; proof/gate-other.txt |
| train head | `node scripts/test-suite.mjs --own-files` | pass: proof/train-head.txt, `result: passed`, `exit: 0`, `head: 95282b199a91f935717f5f8e895acac270a7cc44`, 92 `selected` lines, `suite: 92 files, 6239 tests, 6239 pass, 0 fail, 1584.3s, concurrency 3`; the file records no load (base 3abdd84c947ddb9cb280ba37c4cbf98a849a7a9d, branch 864350b945690b2d64db98e093097f5359d5f750) |

Note on the last two suite runs: as the conducting session reports, the evidence gate and the train head ran
one after the other, each at concurrency 3. proof/train-head.txt records no load; the nearest recorded
figures are the evidence gate's, 2.09 2.86 3.02 after its run (proof/gate-evidence.txt).

### Acceptance criteria

The tests below are in `roadmap-loop-remote-items.test.mjs` unless another file is named. That file passed
as a whole in the evidence gate at `864350b9` and in the train head run.

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `remote-item-gets-start`: an item placed on a listed host gets a `start-session` action with `target` `ssh` and `host`, and leaves `noSession` | T-6 (`AC-1 run: a listed claim gives a start with target ssh, host and cwd`); the run's record, a placed record and a claim: T-2; the order of the records: T-1, T-45, T-48; one ask per host: T-13; board: T-35. Phase 5: the board of a remote item with no folder here (`AC-1 board: a remote item with no folder here ...`); two listed machines each asked once (`AC-1 run and conduct: two listed machines ...`) | pass |
| AC-2 | `unlisted-machine-stays-without`: a claim by an unlisted machine, or naming none, stays in `noSession` with the reason | Unlisted machine: T-3, T-8, T-14 (host left the setting), T-44 (typed again). No machine named: T-4, T-8. Messages and run file: T-36, T-34. Phase 5: a machine off the setting is not asked and is named once (`AC-2 conduct: a machine off the setting ...`); `roadmap-loop-sessions-nits T1` of `roadmap-loop-sessions.test.mjs` | pass |
| AC-3 | `order-before-message`: the order and marker are written there before the message; a failed write sends nothing, keeps no order and names item, machine and reason | Written first: T-23, T-20. Failed write: T-24 (ssh fails), T-47 and T-21 (a run typed there). The session's side: T-16, T-17, T-39. Wake: T-28, T-33. Phase 5: an ended file there (`AC-3 item-order: an ended run's file ...`, `a repeat leaves one queue entry ...`), no wake beside a restart's order (`AC-3 conduct: a restarted item ...`), named roadmap and load limit sent (`AC-3 run and conduct: a named roadmap ...`) | pass |
| AC-4 | `refusal-keeps-run`: a refused start, an unreachable machine and a missing or different pack each get their own reason and never stop the run | Refused start: T-10. Unreachable machine: T-9, T-27 and the non-numeric answer test of D-9. Missing pack: T-9, T-19. Different pack: T-9, T-19, T-40. Phase 5: `AC-4 conduct: an order answer that does not confirm the item ...`, `AC-4 probe: an installed loop that crashes ...` | pass |
| AC-5 | `remote-prompt-hooks`: the remote prompt names the hooks folder that machine's probe reports | T-11 (this machine's folder absent), T-18, T-23, T-28 (order and wake messages) | pass |
| AC-6 | `remote-title`: the waiting title of a remote item names the remote machine | T-12 (`en` and `pt-BR`, recorded by `started`), T-30 (waiting and done renames), T-35 and T-46 (board rows) | pass |
| AC-7 | `own-places-and-load`: a remote item is held by its own machine's places and load, not by this machine's load | Loaded here and free there, loaded there, no place there, start anyway: T-25. No local place taken: T-26. Rules r1 to r5: T-32 and the r3 test of D-10. Also T-22, T-29. Phase 5: `AC-7 item-facts: an ended file reads as fresh, and live and counted say what the id holds` | pass |
| AC-8 | `remote-liveness`: a recorded remote session counts as open by the host's answer, and as kept with `--live-unknown` | `--live`: T-15, T-43. `--live-unknown`: T-15. Neither (new start on its host): T-15, T-38, T-42. Restart and old claim: T-39, T-41. Phase 5: `AC-8 conduct: with one place there, a restarted item is ordered ...`, `AC-8 run: a closed session whose machine cannot take a new one is marked lost ...` | pass |
| AC-9 | `local-items-unchanged`: an item on this machine is started as before, with no `target` and no `host` | T-7, T-5 and T-31 (no SSH asked), T-1 (folder here); `sessions T-3 run: ...` of `roadmap-loop-sessions.test.mjs`, whole file passed in the evidence gate | pass |
| AC-10 | `docs-and-skill`: the flow doc, the skill's roadmap part and the plugin README say a remote item gets a session on its machine and never one over the run's own SSH command | Checked by `grep` at `ac3c7281`, one variant per file. `own SSH command` is at `docs/openspec-flow.md` line 366 ("Other machines"), `plugins/openspec/skills/devkit/SKILL.md` line 340 and `plugins/openspec/README.md` line 28. Task checks of phase 5: `one machine at a time` counts 1 and the link to the remote-controls record counts 2 in the flow doc | pass |
| AC-11 | `stop-reaches-listed`: the stop reaches each listed machine where the run ordered an item that is not over; the end is recorded only when no claim is live here or there; a machine that cannot be told is named with its items and the command to type there, and a run typed again goes on there | One test per variant: live claim there, then release (`AC-11 stop: a live claim there keeps the run stopping ...`); nothing live, order not taken up not claimed (`AC-11 stop: with nothing live there ...`); silent machine, run typed there, another pack, machine off the setting, flag sent again (`AC-11 stop: a silent machine, a run typed there ...`); only archived or unordered items, and no remote item (`AC-11 stop: a machine with only archived or unordered items ...`); the write's table (`AC-11 item-stop: each row of D-15's table ...`); typed again (`AC-11 conduct: typed again after a stop ...`). Fake host only | pass |
| AC-12 | `start-anyway-reaches-listed`: start anyway lets the items a listed machine's load holds at that moment go on, and no other; a machine that cannot be told is named and nothing is kept to be sent later | `AC-12 start anyway: an ordered item its machine's load holds goes on, one held for a place does not`; `a ready item not yet ordered is ordered over the load once, and one that waits for its after is not named`; `a silent machine, a run typed there and a machine off the setting are named, and nothing is kept`; `AC-12 item-anyway: only the ids that load holds ...`. Fake host only | pass |

### Named runs (not gates)

| Run | Result |
|---|---|
| Phase 1 red, task 1.4 | pass: red as the plan expects, `suite: 1 files, 27 tests, 0 pass, 27 fail, 6.3s, concurrency 3`; proof/red-1.txt |
| Phase 2 red, task 2.2 | pass: red as the plan expects, `suite: 1 files, 41 tests, 28 pass, 13 fail, 54.5s, concurrency 2`; proof/red-2.txt |
| Phase 2 green, task 2.7 | pass: `suite: 2 files, 266 tests, 266 pass, 0 fail, 262.3s, concurrency 2`; load 2.07 after; proof/green-2.txt |
| Phase 3 green, task 3.2 | pass: `suite: 2 files, 276 tests, 276 pass, 0 fail, 259.8s, concurrency 3`, exit 0 at `b599ae84`; load 1.48 after, no load before recorded; proof/green-3.txt |
| Phase 5 red, task 7.2 | pass: red as the plan expects, `suite: 2 files, 75 tests, 35 pass, 40 fail, 65.0s, concurrency 2`, exit 1 at `b6034f4e` with task 7.1's tests uncommitted; of the tests allowed to pass, T-55, T-68 and T-69 failed and T-59 did not; proof/red-5.txt |
| Phase 5 green, task 7.11 | pass: `suite: 2 files, 298 tests, 298 pass, 0 fail, 335.6s, concurrency 2`, exit 0 at `296499ae` with tasks 7.3 to 7.14 uncommitted; load 5.79 before and 6.44 after; proof/green-5.txt |

`proof/green-1.txt`, which task 1.12 names, was never saved; its tests are in the later saved runs
proof/green-2.txt, proof/green-3.txt and proof/green-5.txt.
