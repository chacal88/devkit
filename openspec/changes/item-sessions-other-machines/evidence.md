<!-- devkit-stage evidence result=passed attempt=4 commit=879a94a7a7216c2e3b1ee5243f9ebde7a907555f -->
Commit: 879a94a7a7216c2e3b1ee5243f9ebde7a907555f

# Evidence: item-sessions-other-machines

## Verification

How this file was made: the verifier ran no test, no gate and no train-head step, because a release train
held the machine. It read the saved output under `proof/`, the change's texts, the test names and the
docs, with `grep` and `git`. The T numbers are those of `design.md`, "The tests";
`roadmap-loop-remote-items.test.mjs` holds 73 tests. Phase 6 (tasks sections 9 and 10) added two fixes: a lost
answer keeps the order here as unconfirmed (D1), and an error of the other machine is shown in its own words
(D2), decided by ADR [item-sessions-other-machines-lost-reply]
(docs/adr/item-sessions-other-machines-lost-reply.md, accepted). The base is `origin/main` `d5d4dcba`, merged into
the branch; the phase runs before phase 6 predate that merge. The phase 6 and evidence gates ran at `5f80bc9e`
and the train head on `33584702`; the commits after `5f80bc9e` change only files under
`openspec/changes/item-sessions-other-machines/`.

No live remote run was made: ADR [item-sessions-other-machines-remote-proof]
(docs/adr/item-sessions-other-machines-remote-proof.md) decision 1 replaces it with the fake-host tests.

**Unproven on a real machine:**

- The calls H-1 (`start_session` over SSH), H-2 (`SendMessage` to that session), H-3 (`list_sessions` and
  `get_session` answering for it), H-4 (`set_session_title` on it) and H-5 (the system's `ssh` with
  `BatchMode=yes` and `node` on the listed machine's `PATH`).
- R-L to R-N, the stop and start anyway written on a listed machine
  (ADR [item-sessions-other-machines-remote-controls] decision 6).
- R-O and R-P, a lost answer and an error of the other machine
  (ADR [item-sessions-other-machines-lost-reply] decision 5).

The cases R-A to R-K were not run either. The roadmap line `item-sessions-other-machines-live-proof` holds the
real run.

**Known limits:**

- A stop typed on the other machine can be undone when an unconfirmed order is written there again, because
  an order written there clears `stopping`. This includes the case where that stop had already ended the run
  there.
- A redo of an order older than 30 minutes and not taken up undoes it in the same way.
- R-16 of `design.md` names fewer cases than these (a `resend` rewrite whose first answer was lost, and a new
  order over a run that stop ended).

These limits were stated by the conducting session. The verifier read that `item-order` sets `stopping` to false
(`roadmap-loop.mjs#itemOrderCmd`) and ran nothing to reproduce them.

Plan approval: the latest `approval.md` (attempt 7) records the owner's words as "`Aprovo e aceito`".

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.13 phase-1 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 47 `selected` lines are in proof/gate-1.txt; `suite: 47 files, 3177 tests, 3177 pass, 0 fail, 1030.3s, concurrency 3`; fake git, load 3.02 at start and 2.45 at end (8 cores). The file records no exit line and no commit |
| 2.8 phase-2 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 49 `selected` lines are in proof/gate-2.txt; `suite: 49 files, 3591 tests, 3591 pass, 0 fail, 1007.9s, concurrency 3`; fake git, load 0.15 at start and 1.31 at end (8 cores). The file records no exit line and no commit |
| 3.3 phase-3 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 52 `selected` lines are in proof/gate-3.txt; `suite: 52 files, 3858 tests, 3858 pass, 0 fail, 1109.2s, concurrency 3`; exit 0 at `5d5e231b`, load 1.23 before and 2.69 after |
| 4.5 phase-4 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 52 `selected` lines are in proof/gate-4.txt; `suite: 52 files, 3858 tests, 3858 pass, 0 fail, 1098.2s, concurrency 3`; exit 0 at `57a9d683`, load 2.53 before and 2.68 after |
| 7.16 phase-5 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 52 `selected` lines are in proof/gate-5.txt; `suite: 52 files, 3880 tests, 3880 pass, 0 fail, 1191.2s, concurrency 3`; exit 0 at `b2123242`, load 3.76 before and 1.97 after |
| 9.13 phase-6 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 52 `selected` lines are in proof/gate-6.txt; `suite: 52 files, 3913 tests, 3913 pass, 0 fail, 1180.9s, concurrency 3`; exit 0 at `5f80bc9e`, load 0.96 before and 2.66 after |
| 10.2 specs strict | `node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs` | pass: `suite: 1 files, 8 tests, 8 pass, 0 fail, 6.6s, concurrency 3`, exit 0 at `5f80bc9e`; proof/specs-strict.txt |
| 10.3 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: the 92 `selected` lines are in proof/gate-evidence.txt; `suite: 92 files, 6239 tests, 6239 pass, 0 fail, 1606.7s, concurrency 3`; exit 0 at `5f80bc9e`, load 2.18 before and 3.54 after |
| 10.4 evidence gate (also 9.14) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, proof/gate-other.txt |
| 10.5 evidence gate | `claude plugin validate .` | pass: `Validation passed`, exit 0, proof/gate-other.txt |
| 10.6 evidence gate | `python3 scripts/gen-catalog.py --check` | pass: exit 0, proof/gate-other.txt |
| 10.7 evidence gate | `openspec validate item-sessions-other-machines --type change --strict` | pass: `Change 'item-sessions-other-machines' is valid`, exit 0, proof/gate-other.txt |
| train head | `node scripts/test-suite.mjs --own-files` | pass: proof/train-head.txt, `result: passed`, `exit: 0`, `head: da87cd17207ced91fb17765fb8cc556ba376b369`, 92 `selected` lines, `suite: 92 files, 6239 tests, 6239 pass, 0 fail, 1621.6s, concurrency 3`; the file records no load (base d5d4dcba37b05a306679cebed69340442131e84b, branch 33584702df3401d4e9f1fa600f7a5759fe1e175b) |

proof/gate-other.txt records no head of its own. It was committed in `33584702` together with the evidence gate
run at `5f80bc9e`.

### Acceptance criteria

The tests below are in `roadmap-loop-remote-items.test.mjs` unless another file is named. That file passed
as a whole in the phase 6 gate and the evidence gate at `5f80bc9e` and in the train head run.

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `remote-item-gets-start`: an item placed on a listed host gets a `start-session` action with `target` `ssh` and `host`, and leaves `noSession` | T-6 (`AC-1 run: a listed claim gives a start with target ssh, host and cwd`); the run's record, a placed record and a claim: T-2; the order of the records: T-1, T-45, T-48; one ask per host: T-13; board: T-35. Phase 5: the board of a remote item with no folder here (`AC-1 board: a remote item with no folder here ...`); two listed machines each asked once (`AC-1 run and conduct: two listed machines ...`) | pass |
| AC-2 | `unlisted-machine-stays-without`: a claim by an unlisted machine, or naming none, stays in `noSession` with the reason | Unlisted machine: T-3, T-8, T-14 (host left the setting), T-44 (typed again). No machine named: T-4, T-8. Messages and run file: T-36, T-34. Phase 5: a machine off the setting is not asked and is named once (`AC-2 conduct: a machine off the setting ...`); `roadmap-loop-sessions-nits T1` of `roadmap-loop-sessions.test.mjs` | pass |
| AC-3 | `order-before-message`: the order and marker are written there before the message; a refused write sends nothing and keeps no new order; a lost answer sends nothing, keeps the order as not confirmed and the next turn reads that machine before ordering again; each time the reply names item, machine and reason | Written first: T-23, T-20; the time of a first order is its mark's (`AC-3 conduct: a ready remote item's order ...`). Refused write: T-47 and T-21 (a run typed there). Lost answer: T-24 (`AC-3 conduct: an order whose answer is lost prints no order, stays here unconfirmed and says why ...`), T-69 (an answer that does not confirm the item). Next turn: T-24, T-61, and `AC-7 orderReady: r1 to r5 ...` (T-32). The session's side: T-16, T-17, T-39. Wake: T-28, T-33. Ended file, restart, roadmap and load limit: `AC-3 item-order: an ended run's file ...`, `AC-3 conduct: a restarted item ...`, `AC-3 run and conduct: a named roadmap ...`. Phase 6 rules U1 to U5 and U7 each turn a test red when removed (proof/mutations-6.txt) | pass |
| AC-4 | `refusal-keeps-run`: a refused start, an unreachable machine, a machine that answers with an error and a missing or different pack each list the item as without a session with their own reason, the error in that machine's words, and never stop the run | Refused start: T-10. Unreachable machine: T-9, T-27 and the non-numeric answer test of D-9. Answers with an error: T-9, T-27 (reason `machine-failed`), `AC-4 item-facts and item-order: ... the loop's own error passes through as failed` (T-40), `AC-4 probe: an installed loop that crashes ...` (T-70). Missing pack: T-9, T-19. Different pack: T-9, T-19, T-40. Rules P1, P2, P4 and P5 each turn a test red when removed (proof/mutations-6.txt) | pass |
| AC-5 | `remote-prompt-hooks`: the remote prompt names the hooks folder that machine's probe reports | T-11 (this machine's folder absent), T-18, T-23, T-28 (order and wake messages) | pass |
| AC-6 | `remote-title`: the waiting title of a remote item names the remote machine | T-12 (`en` and `pt-BR`, recorded by `started`), T-30 (waiting and done renames), T-35 and T-46 (board rows) | pass |
| AC-7 | `own-places-and-load`: a remote item is held by its own machine's places and load, not by this machine's load | Loaded here and free there, loaded there, no place there, start anyway: T-25. No local place taken: T-26. Rules r1 to r5: T-32 and the r3 test of D-10. Also T-22, T-29. Phase 5: `AC-7 item-facts: an ended file reads as fresh, and live and counted say what the id holds` | pass |
| AC-8 | `remote-liveness`: a recorded remote session counts as open by the host's answer, and as kept with `--live-unknown` | `--live`: T-15, T-43. `--live-unknown`: T-15. Neither (new start on its host): T-15, T-38, T-42. Restart and old claim: T-39, T-41. Phase 5: `AC-8 conduct: with one place there, a restarted item is ordered ...`, `AC-8 run: a closed session whose machine cannot take a new one is marked lost ...` | pass |
| AC-9 | `local-items-unchanged`: an item on this machine is started as before, with no `target` and no `host` | T-7, T-5 and T-31 (no SSH asked), T-1 (folder here); `sessions T-3 run: ...` of `roadmap-loop-sessions.test.mjs`, whole file passed in the evidence gate | pass |
| AC-10 | `docs-and-skill`: the flow doc, the skill's roadmap part and the plugin README say a remote item gets a session on its machine and never one over the run's own SSH command | Checked by `grep` at `879a94a7`, one variant per file. `own SSH command` is at `docs/openspec-flow.md` line 366 ("Other machines"), `plugins/openspec/skills/devkit/SKILL.md` line 340 and `plugins/openspec/README.md` line 28. Task checks of phase 6: `machine-failed` counts 1 and `unconfirmed` counts 2 in the flow doc, and `names a machine it did not reach` counts 0 in the skill | pass |
| AC-11 | `stop-reaches-listed`: the stop reaches each listed machine where the run ordered an item that is not over, an order not confirmed included; the end is recorded only when no claim is live here or there and no order may still be on its way; a machine that cannot be told is named with its items and the command to type there, and a run typed again goes on there | One test per variant: live claim there, then release (`AC-11 stop: a live claim there keeps the run stopping ...`); nothing live, order not taken up not claimed (`AC-11 stop: with nothing live there ...`); silent machine, run typed there, another pack, machine off the setting, flag sent again (`AC-11 stop: a silent machine, a run typed there ...`); only archived or unordered items, and no remote item (`AC-11 stop: a machine with only archived or unordered items ...`); the write's table (`AC-11 item-stop: each row of D-15's table ...`); typed again (`AC-11 conduct: typed again after a stop ...`). Fake host only. Phase 6: an order not confirmed and one that may still be on its way hold the end (rules U7 and U7b: T-23, T-24, T-56), the stop's lost answer (T-56, T-58), typed again (T-61). The limits above apply | pass |
| AC-12 | `start-anyway-reaches-listed`: start anyway lets the items a listed machine's load holds at that moment go on, and no other; a machine that does not confirm it is named and nothing is kept here to be sent later | `AC-12 start anyway: an ordered item its machine's load holds goes on, one held for a place does not`; `a ready item not yet ordered is ordered over the load once, and one that waits for its after is not named`; `a silent machine, a run typed there and a machine off the setting are named, and nothing is kept`; `AC-12 item-anyway: only the ids that load holds ...`. Fake host only. Phase 6: an item whose first order is unconfirmed is named in both lists and once (rules U6, U6b, U6c: T-62, T-63, T-65); an answer lost (T-64) | pass |

### Named runs (not gates)

| Run | Result |
|---|---|
| Phase 1 red, task 1.4 | pass: red as the plan expects, `suite: 1 files, 27 tests, 0 pass, 27 fail, 6.3s, concurrency 3`; proof/red-1.txt |
| Phase 2 red, task 2.2 | pass: red as the plan expects, `suite: 1 files, 41 tests, 28 pass, 13 fail, 54.5s, concurrency 2`; proof/red-2.txt |
| Phase 2 green, task 2.7 | pass: `suite: 2 files, 266 tests, 266 pass, 0 fail, 262.3s, concurrency 2`; load 2.07 after; proof/green-2.txt |
| Phase 3 green, task 3.2 | pass: `suite: 2 files, 276 tests, 276 pass, 0 fail, 259.8s, concurrency 3`, exit 0 at `b599ae84`; load 1.48 after, no load before recorded; proof/green-3.txt |
| Phase 5 red, task 7.2 | pass: red as the plan expects, `suite: 2 files, 75 tests, 35 pass, 40 fail, 65.0s, concurrency 2`, exit 1 at `b6034f4e` with task 7.1's tests uncommitted; of the tests allowed to pass, T-55, T-68 and T-69 failed and T-59 did not; proof/red-5.txt |
| Phase 5 green, task 7.11 | pass: `suite: 2 files, 298 tests, 298 pass, 0 fail, 335.6s, concurrency 2`, exit 0 at `296499ae` with tasks 7.3 to 7.14 uncommitted; load 5.79 before and 6.44 after; proof/green-5.txt |
| Test-only fix after review round 2 | pass: 20 one-line mutations of the product code each turned its case red, at `dd8e0025`; proof/mutations-round-3.txt |
| Phase 6 red, task 9.3 | pass: red as the plan expects, `suite: 1 files, 73 tests, 56 pass, 17 fail, 218.9s, concurrency 2`, exit 1 at `9f1fa75f` with the phase 6 tests uncommitted, and a second run of one test, 1 fail; proof/red-6.txt |
| Phase 6 green, task 9.9 | pass: `suite: 3 files, 426 tests, 426 pass, 0 fail, 325.6s, concurrency 2`, exit 0 at `9f1fa75f` with the phase 6 tests and code uncommitted; proof/green-6.txt |
| Phase 6 mutations, task 9.10 | pass: each rule U1 to U7 and P1, P2, P4, P5, taken out in a copy, turned a named test red, at `7aea44a9`; the case added to T-23 after finding U1b passes unchanged, `73 tests, 73 pass`; proof/mutations-6.txt |

`proof/green-1.txt`, which task 1.12 names, was never saved; its tests are in the later saved runs
proof/green-2.txt, proof/green-3.txt and proof/green-5.txt.
