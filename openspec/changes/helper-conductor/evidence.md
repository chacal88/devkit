<!-- devkit-stage evidence result=passed attempt=1 commit=d87330ab5681dc797d6fb84f96a377328d179ec5 -->
Commit: d87330ab5681dc797d6fb84f96a377328d179ec5

# Evidence: helper-conductor

Verified head `d87330ab` on the machine avell. Product and test code last changed at `efc08111a812b1b37d40a4e4ce4c6efa2da04938`:
`git diff --name-only efc08111 HEAD` lists only files under `openspec/changes/helper-conductor/` (approval.md, design.md, readiness.md,
tasks.md and files under proof/), so the final gates taken on the owner's Mac at `efc08111` run on this tree's product and test content
(task 6.8). Base: `origin/main` `9542659a7f0583a2dc0a970efa0aedf01837ba4f`; the train's join of the two is `61fa45681de41d0ff7acce56d5118c51ab1a7649`
(`resolved: true`, `conflicts: []`). `delivery.train` of `openspec/config.yaml` is unchanged by this change
(`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`), so no gate part of 6.8 is a changed train key.

## Verification

### Gates

Final gates: the owner's Mac, branch head `efc08111`, base `9542659a`, each under the whole-suite lock with `TMPDIR=/var/tmp/devkit-suite`
and `uptime` before and after in each file (`proof/gate-final-README.md`). Selective parts are rows of their own, never a whole-suite pass.

| Gate | Command | Result |
| --- | --- | --- |
| 6.8 own-files (the row of 6.8) | `node scripts/test-suite.mjs --own-files` | pass: Mac, `efc08111`, fake git (`proof/gate-final-fake.txt`, started 2026-11-30T03:13:48Z, exit 0): `selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/skills/devkit-session/SKILL.md`; `suite: 80 files, 4884 tests, 4880 pass, 0 fail, 371.6s, concurrency 10`. The selection is the whole suite because the deleted skill file has no map entry; this is the selective part's own row, not the train's. No product or test commit follows `efc08111`. |
| 6.8 own-files, real git | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files` | pass: Mac, `efc08111`, `proof/gate-final-real.txt`: `selected the whole suite` (same line), `suite: 80 files, 4884 tests, 4880 pass, 0 fail, 1124.5s, concurrency 10`, exit 0. |
| 6.8 own-files, direct tier | `node scripts/test-suite.mjs --own-files --direct` | pass: Mac, `efc08111`, `proof/gate-final-direct.txt`: `selected the whole suite` (same line), `suite: 80 files, 4884 tests, 4880 pass, 0 fail, 369.7s, concurrency 10`, exit 0. |
| 6.8 own-files with leaked environment | `node scripts/test-suite.mjs --own-files` | pass: Mac, `efc08111`, the leaked `DEVKIT_*` / `CLAUDE_PLUGIN_OPTION_*` variables and the real `CLAUDE_CODE_SESSION_ID` set (`proof/gate-final-leaked-env.txt`): `suite: 80 files, 4884 tests, 4880 pass, 0 fail, 371.5s, concurrency 10`, exit 0. Before the fixes of 7.27, `proof/gate-final-before/` shows 11 failing tests per run with the leaked variables and 2 with a clean environment at `142bb0a0`. |
| 6.8 train command, whole suite | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` | pass: Mac, on the join `61fa4568` of `origin/main` `9542659a` and `efc08111` (`proof/gate-final-train-head.txt`, the train's own command, exit 0): `suite: 80 files, 4884 tests, 4880 pass, 0 fail, 744.2s, concurrency 10`; every file read `pass`, none `FAIL` or `LEFT` (0 failing-test lines in the file). The train re-runs this whole suite once and records it. |
| 6.8 check, final head | `python3 scripts/check.py` | pass: avell, this verification at `d87330ab` (clean worktree), exit 0, `all checks passed`. Also `proof/gate-final-train-head.txt` (train command's second part, on the join) and `proof/checks-final.txt` (Mac, `efc08111`: `all checks passed`). |
| 6.6 checks | `python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `claude plugin validate .` | pass: Mac, `efc08111`, `proof/checks-final.txt`: catalog ok, `21 CompozyOS agents are up to date`, `Validation passed with warnings` (one warning: plugins[5] unknown field `types`, which Claude Code ignores). |
| 6.7 whole suite (earlier run) | `node scripts/test-suite.mjs` | pass: avell, earlier head (`proof/suite-6.7.txt`): `suite: 79 files, 4687 tests, 4684 pass, 0 fail, 1207.2s, concurrency 6`. Superseded by the Mac runs above at `efc08111` after the base merge; kept as the earlier record. |
| 7.25 own-files (earlier run) | `node scripts/test-suite.mjs --own-files` | pass: avell, `0b888100`, fake git, alone on the machine (`proof/gate-7.25.txt`): `suite: 79 files, 4692 tests, 4689 pass, 0 fail, 728.3s, concurrency 6`. Earlier head; the rows above are the ones at `efc08111`. |
| 7.24 train command (earlier run) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` | pass: avell, simulated train head `2dbd60cb` (`proof/suite-7.24.txt`): `suite: 79 files, 4692 tests, 4689 pass, 0 fail, 837.4s, concurrency 6`, then `all checks passed`. Earlier head. |

### AC-10 greps (task 5.5), run again at `d87330ab` on avell

`grep -rn 'devkit-start:\|ticket-unknown\|devkit-roadmap-check:' plugins/`, `grep -rn 'roadmap-session-\|roadmap-waits-turn\|roadmap-check-\|session-held-owner\|roadmap-woken' plugins/` and
`grep -rln 'devkit-session' plugins/` each print nothing (exit 1); `plugins/openspec/skills/devkit-session` does not exist.

### Acceptance criteria

Real-run rows cite `proof/real-run-summary.md` (every claim there maps to proof file and line); unit-test rows name the test and the gate run that ran it. The own-files gate
rows above (the whole suite at `efc08111`, `0 fail`) ran every test named here; the test names are `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` titles (line numbers from the summary).
"Proven by" is the map of `tasks.md`.

| Id | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `first-real-run` | Real run on the owner's Mac, scratch project: `proof/p0-delete.md`, `proof/p1-hooks.md`, `proof/p2-result.md`, `proof/p5-empty-tick.md` (scheduled firing section, lines 61-71; blocked firings line 64; no stop case of D-1), `proof/decision.md:77-84`; `proof/real-run-summary.md` 6.1 rows: scratch project `run-1.md:3-5`, `run-real-3.md:3-6`, `run-real-6.md:3`. Not proven (named in the summary): the tokens the app shows for a blocked firing, the shortest cron interval, the host's notification tool's name (narrowed). | pass |
| AC-2 | `one-typed-command` | Real run for the script call the typed command makes: one task, `run-1.md:27-35`. The command typed twice: unit tests only, `conductor AC-2 run: typed twice gives one install-task, once the report of the first is recorded` (`roadmap-loop-conductor.test.mjs:233`) and `conductor AC-2 run: the first typed command records the queue and the places and prints one install-task with the two-line prompt` (`:215`), run by the whole-suite and own-files gates at `efc08111`, 0 fail. No typed session in any real run (summary, limit 1). | pass |
| AC-3 | `empty-tick-refused` | Real run: blocked firings with no model call, `run-1.md:37-44` (three `helpers-full` blocks, 0 turns, no assistant message), `run-real-3.md:35`, `run-real-6/hook.jsonl:69-70` (`block nothing-ready`, lines read at this head), `p5-empty-tick.md:64`. | pass |
| AC-4 | `tick-claims-one` | Real run: a claim per tick, its drive in the tick's own session, `run-1.md:69`, `run-real-6/hook.jsonl:1-30`; stages handed from the tick's session, `run-1.md:71-73`. | pass |
| AC-5 | `resume-from-files` | Real run: the run's session killed mid-stage (`kill -9`), the next tick takes the claim over after the stale bound and hands the stage again from the files, `run-real-3.md:45-48` (line 48 read at this head), `run-2.md:8-24`, `run-real-3/partial-before-kill.txt`, `run-real-3/run-before-kill.json`. | pass |
| AC-6 | `no-owner-box` | Real run: no question box, no `AskUserQuestion` call, `run-1.md:76-77`, `run-real-3.md:39`; the tick's stop refused while a claim had no wait, `run-real-3.md:36`, `run-real-3/hook-round2.jsonl:7,55,70`. | pass |
| AC-7 | `waits-for-owner-one-place` | Real run for the owner line and its request: `run-1.md:99-105`, `run-real-3.md:40,133-134`. The owner's typed answer and the next tick going on: unit tests only, `conductor AC-7 helper-next: a plan at its approval ends with the owner line and the owner hold, and the claim is released` (`roadmap-loop-conductor.test.mjs:652`), also `:821`, `:839`, `:861`, run by the gates at `efc08111`, 0 fail. No owner answer in any round (summary, limit 2). | pass |
| AC-8 | `delegation-quoted` | Real run for a gate not delegated (never recorded): `run-real-3.md:40` (every stand-in refused, a fresh request written each time). A delegated gate recorded with its quoted words: unit tests only, `conductor AC-8 record-delegated: gives the quoted words, answers the gate's request once and refuses a gate nothing delegates` (`roadmap-loop-conductor.test.mjs:906`), also `:661`, `:808`. The owner-written delegation is not proven in a real run (later line `conductor-real-run-delegation-and-siblings`). | pass |
| AC-9 | `task-ends-blocked` | Real run for the end, the blocked firing and the `@run` line recorded: `run-1.md:107-112`, `run-real-2/run-file-after-stop.json`, `run-real-6/run-file-final.json:20` (`ended`) and `:45` (`@run`), `run-real-3.md:35`. The `@run` line said in the typed session and the owner's one-click delete: unit tests only, `roadmap-loop-conductor.test.mjs:483`, `:892`, `:386` (no decision of the loop deletes a task), run by the gates at `efc08111`, 0 fail. | pass |
| AC-10 | `sessions-removed` | The checks of 6.6 and the greps of 5.5 (no run needed): the three greps above print nothing at `d87330ab` (this verification), `proof/checks-6.6.txt` and `proof/checks-final.txt` (`validate`, catalog, agents exit 0 at `efc08111`); the greps' later reading is stated in `tasks.md` 7.27 (plugins/ unchanged after `efc08111`). | pass |
| AC-11 | `places-cap` | Real run: one place, one claim `run-1.md:69`; two places, two claims `run-real-6.md:12-13` (`item-m` claimed 23:54:22, `item-n` 23:56:35), `run-real-6/hook.jsonl:1,11`. | pass |
| AC-12 | `adr-recorded` | The record and its adr-reviewer pass (no run needed): `docs/adr/0044-helper-conductor.md` exists at this head; `proof/adr-review-7.1.md` (`Verdict: approved`) and `proof/adr-review-7.20a.md` (`Verdict: approved`, ADR 0044 decisions 4, 6, 12 and its Amends list); `python3 scripts/check.py` passes at this head. | pass |
| AC-13 | `compozy-untouched` | The whole suite (no run needed): the Mac's whole suite on the join with the base, `proof/gate-final-train-head.txt`, `suite: 80 files, 4884 tests, 4880 pass, 0 fail`, 21 CompozyOS agents up to date (`proof/checks-final.txt`); earlier `proof/suite-6.7.txt` (0 fail). | pass |
| AC-14 | `request-file-channel` | Real run for a decision request and its answer file: `run-real-2/item-c-request-1-decision.md` with its `.answer.md`, `run-real-3.md:54`. A grill question as a request file: unit tests only, `conductor AC-14 request: a grill request writes the file and one line with its questions, holds the item for the owner and releases the claim` (`roadmap-loop-conductor.test.mjs:771`) and `:797`; in the real run the unsettled grills went out as `owner-wait` lines (`run-3.md:28-34`, `run-real-3.md:55`; later line `conductor-real-run-delegation-and-siblings`). | pass |
| AC-15 | `periodic-check` | Real run: a five-minute tick sweeps the run, `run-2.md:26-29`, `run-real-6/hook.jsonl:69-71` (the 10-minute GitHub recheck swept, the departed train closed); the cron `*/5 * * * *` accepted, `p5-empty-tick.md:66`. | pass |
| AC-16 | `approval-summary` | Real run for the request's summary within 12 lines: `run-real-3.md:54,57` (`item-d`'s `1-approval.md`, 9 lines). The recorded approval's quote and its 200 characters: unit tests only, `roadmap-loop-conductor.test.mjs:906`, `:661`, `:808`; not proven in a real run (no owner-written delegation). | pass |
| AC-17 | `sibling-order` | Unit tests only (no real run: no approval recorded for two changes sharing a file, `run-3.md:23-26`, `run-real-3.md:56`): `roadmap-loop-conductor.test.mjs:929`, `:939`, `:947`, `:955`, run by the gates at `efc08111` (own-files and train head), 0 fail. | pass |
| AC-18 | `train-dispatch` | Real run: the drive's end wrote the `boarded` hold, the next tick dispatched the train, `run-real-4.md:13-14`, `run-real-6.md:14-15`, `run-real-6/hook.jsonl:59` (`allow train`); defects 15b, 8, 10, 7 and 18 read in `proof/real-run-summary.md` ("recipe's rounds 4 and 5"). Not proven in a real run (unit tests named in the summary): a `CLEAN` train PR merged directly, a train claim idle 15 minutes taken over, `write-refused`, the two typed D-39 checks. | pass |
| AC-19 | `open-precheck` | Unit tests only, run by the gates at `efc08111`, 0 fail: `conductor AC-19 precheck: a branch parked on origin that holds the change's folder is reused, one without it is branch-taken, ...` (`roadmap-loop-conductor.test.mjs:1269`, `:1285`), the delivered skip (`:1298`, `:1335`, `:1388`). The id `open` refused: real run, `proof/run-real-3.md`. No parked branch or delivered line occurred in any real run (later line `conductor-real-run-precheck-escalation-machines`). | pass |
| AC-20 | `escalation-rehand` | Unit tests only, run by the gates at `efc08111`, 0 fail: `roadmap-loop-conductor.test.mjs:1403`, `:1431`. No `escalated` hold occurred in a real run (`run-4.md:16-17`, `run-real-3.md:70`; later line `conductor-real-run-precheck-escalation-machines`). | pass |
| AC-21 | `machine-split` | Unit tests only, run by the gates at `efc08111`, 0 fail: `conductor AC-21 helper-next: with the machines setting listing avel and this machine loaded, the item is held load and never opened for avel` (`roadmap-loop-conductor.test.mjs:1445`), `:1456`, `:1490`, `:1515`, `:1525`. Not run on a second machine (`run-4.md:18`). | pass |
| AC-22 | `test-capacity` | Real run: the ledger and the capacity with stand-in commands, `run-5.md:4-23`, `run-5-output.txt:4-9,18` (`conc=4`); the failure path, `SIGKILL` of one `test-run`, the next takes its slot, the dead entry dropped at the next read, `run-5.md:21`; the archive pull request merged on its required checks with no train after `live-check`, `run-real-6.md:20-21,30`, `run-real-6/run-file-final.json:67`. Narrowed (summary): no `suite:` line in the stand-in runs (unit `test-slots.test.mjs:252`, `test-suite.test.mjs:229`); the stage agent's gate through `test-run` is shown by the agents' own records (`run-real-4/item-k-evidence.md:12`). The merge step held while a train is under way: unit tests only. | pass |

### Citations read at this head

A sample of the real-run citations was opened and each resolves to the cited claim: `run-1.md:37-44`, `run-real-3.md:35`, `:48`, `run-real-6.md:12-13`, `:30`,
`run-5.md:21`, `run-real-4.md:13-14`, `p5-empty-tick.md:64`, `run-real-6/run-file-final.json:20` (`ended`), `:45` (`@run`), `:67` (`liveChecked`),
`run-real-6/hook.jsonl:59` (`allow train`), `:69-70` (`block nothing-ready`); the unit-test lines `roadmap-loop-conductor.test.mjs:215`, `:233`, `:652`, `:906`, `:1269`, `:1445`, `:1749`,
`guard.test.mjs:2552`, `test-slots.test.mjs:252` each open on a `test(` of the named kind.

### Not proven by a real run (a human weighs these; each is "unit tests only" in the map or narrowed in `proof/real-run-summary.md`)

No typed session in any real run, so the typed command twice, the owner's typed answers, the `@run` line said there and the owner's one-click delete have unit tests only; the
owner-written delegation, the sibling line, a grill as a request file, a parked branch, a delivered skip, an escalation re-hand, the machine split and a directly merged `CLEAN` train PR
are lines of `openspec/roadmaps/coordinator.md`, "Round 30".
