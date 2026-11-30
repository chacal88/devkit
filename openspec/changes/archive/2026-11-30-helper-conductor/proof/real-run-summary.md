# Real-run summary: tasks 6.1 to 6.5, claim by claim

Change: `helper-conductor` · Date: 2026-11-30 · Written by the planner from the proof files of every
real run on the owner's Mac: round 1 (`run-1.md` to `run-5.md`, `p5-empty-tick.md`, data in
`run-real-2/`), round 2 and 2b (`run-real-3.md`, `run-real-3/`), round 3 (`run-real-4.md`,
`run-real-4/`), round 4 (`run-real-5.md`, `run-real-5/`) and round 5 (`run-real-6.md`, `run-real-6/`,
from `origin/helper-conductor-mac-proof-6` at `e560d064`, packs from `0b889100`). The proof branches
`helper-conductor-mac-proof` and `-2` to `-5` hold no proof file this branch lacks (each of their
files is on the branch, with only the fences this branch added since).

Read it with three limits said once, which hold for every round:

- **No run was started by a typed command.** Each was started by script calls (`roadmap-loop.mjs run
  ...`) from a session the coordinator opened, and the one scheduled task was created from that
  session's own `install-task` action (`run-1.md:9-20`, `run-real-3.md:11-15`, `run-real-6.md:4`).
  The task, its firings and every tick's drive are real; the typed session's own part is not.
- **No answer in any round is the owner's.** Every gate that needed the owner was either answered
  by the proof session as a marked stand-in, which the ticks rightly refused, or left waiting
  (`run-1.md:22-25`, `run-real-3.md:16-18`). Round 5 needed no owner answer (`run-real-6.md:43-44`).
- **Unit tests are named by file and line** of their `test(` call under `plugins/openspec/hooks/`.

A claim is **proven** when a real run's file shows it; **narrowed** when the run proved a part of it
and the task's revised text says which; **not proven** when no real run reached it. Each not-proven
claim that needs a later real run has its line in `openspec/roadmaps/coordinator.md`, "Round 30".

## 6.1: the real run, the typed command and the scheduled firing

| Claim of 6.1 | Verdict | Where |
|---|---|---|
| A real run in a scratch project, on the installed packs built from this branch | proven | `run-1.md:3-5`, `run-real-3.md:3-6`, `run-real-6.md:3` |
| A roadmap of three small items, the second after the first (ids `item-a`, `item-b`, `item-c`, D-27) | proven | `run-1.md:94-96`, `run-real-2/run-file-after-1.json` |
| `/devkit roadmap 1` typed twice gives one task (AC-2) | narrowed: one task proven for the script call the typed command makes; the typed form not proven (no typed session) | `run-1.md:27-35`; unit: `roadmap-loop-conductor.test.mjs:233`, `:215` |
| A blocked empty firing in `DEVKIT_HOOK_LOG` (AC-3) | proven | `run-1.md:37-44`, `run-real-3.md:35`, `run-real-6/hook.jsonl:69-70` |
| A claim per tick, its drive in the tick's own session (AC-4) | proven | `run-1.md:69`, `run-real-6/hook.jsonl:1-30` (each `agent` line carries the firing's session and its change) |
| Each stage handed one level below the tick's session (no nested helper) | proven | `run-1.md:71-73`, `run-real-6/hook.jsonl:6-30` (`agent allow script-role` from the tick's session) |
| Never more than the run's places in live claims (AC-11) | proven | one place: `run-1.md:69`; two places, two claims: `run-real-6.md:12-13`, `run-real-6/hook.jsonl:1,11` |
| No question box, no `AskUserQuestion` call (AC-6) | proven | `run-1.md:76-77`, `run-real-3.md:39` |
| The tick's stop refused once while its claim had no wait (a `stop` line) | proven | `run-real-3.md:36`, `run-real-3/hook-round2.jsonl:7,55,70` (`refuse claim-open`) |
| `a`'s review round run as the Workflow (`Path: workflow`) | proven | `run-1.md:78`, `run-real-2/item-a-review.md:4` |
| The drive's turns each ended after a background hand-off and woken by its notice | proven | `run-real-6/hook.jsonl:3-9` (`agent`, `stop allow background-task`, `subagent-stop`, then the next `agent` of the same session); `run-real-3.md:37` |
| `item-b`'s and `item-d`'s plan approval as one line shown in the typed session and answered there (AC-7) | narrowed: the line and its request are proven; the owner's typed answer is not (it needs the owner typing in a session) | line: `run-1.md:99-105`, `run-real-3.md:40,133-134`; unit: `roadmap-loop-conductor.test.mjs:652`, `:821`, `:839`, `:861` |
| `/devkit roadmap stop`: the run file's `ended` | proven for the script call | `run-1.md:107-112`, `run-real-2/run-file-after-stop.json`; the run's own end `done`: `run-real-6/run-file-final.json:20` |
| The next firing blocked with no model call | proven | `run-1.md:110-111`, `run-real-3.md:35` (17:06:43) |
| The `@run` line said once in the typed session | narrowed: the `@run` line is recorded once in the run file; said in the typed session not proven (no typed session) | `run-real-6/run-file-final.json:45`, `run-1.md:112`; unit: `roadmap-loop-conductor.test.mjs:483`, `:892` |
| The task still listed until the owner deletes it with one click (AC-9) | narrowed: the task stayed listed after the end; the delete was the proof session's tool, not the owner's click | `run-1.md:111-112`, `run-real-6.md:8`; unit: `roadmap-loop-conductor.test.mjs:386` (no decision of the loop deletes a task) |
| Whether the pack settings reach the tick hook, read from the note's flags | proven (recorded: a project-scope install passes none; the note names the defaults since D-30) | `run-1.md:46-58`, `run-real-3.md:29` |
| `proof/run-1.md` with the run file at each step, the hook log and the task lists | proven | `run-1.md`, `run-real-2/` |
| Three firings with nothing ready, each a `block` line, the run from `list_task_runs`, no assistant message | proven | `run-1.md:37-44`, `p5-empty-tick.md:64` |
| The tokens the app shows for a blocked firing | not proven: not read (`get_usage` reports only the calling session); 0 turns and no assistant message settle D-1's cost case without it | `p5-empty-tick.md:64` |
| One passing firing with its tokens, its model and the note quoted | proven | `p5-empty-tick.md:65` |
| `*/5 * * * *` accepted or refused, and the shortest interval accepted | narrowed: accepted; the shortest interval not tried (no revision of AC-15 follows from an accepted `*/5`) | `p5-empty-tick.md:66` |
| Whether a second run starts while one is in flight (recorded, no stop case) | recorded as not tried | `p5-empty-tick.md:67`, `run-1.md:119-120` |
| The host's notification tool | narrowed: owner lines were pushed (`pushedAt`); the tool's name not read | `p5-empty-tick.md:68`, `run-real-3.md:40` |
| Any pause for a tool approval | proven: none (`permission_mode: bypassPermissions`) | `p5-empty-tick.md:69` |
| The payload form the hook saw (the raw logger) | proven: the envelope, never the bare form | `p5-empty-tick.md:70`, `run-real-3.md:34` |
| `p5-empty-tick.md` "Scheduled firing" with each observation; `decision.md` names a stop-and-revise case if one occurred | proven: the section exists and no stop case of D-1 occurred | `p5-empty-tick.md:61-71`, `decision.md:77-84` |
| D-4's regex commit, or `decision.md` says both forms stay | proven: both stay, no regex commit (task 7.7) | `decision.md:77-84` |

Unproven and needing a later real run: the typed command twice, the owner's typed plan approval
in the typed session, the `@run` line said there, the owner's one-click delete (one line,
`conductor-real-run-owner-typed`). Recorded as not taken and needing no later run: the app's token
count for a blocked firing, the shortest interval, a second run in flight, the notification tool's
name (the task asked only that they be recorded, with no stop case).

## 6.2: a drive ended mid-stage, the takeover and the sweep

| Claim of 6.2 | Verdict | Where |
|---|---|---|
| A tick's run ended mid-stage by killing that session's process (the task names `b`; round 2 killed `item-d`'s) | proven | `run-real-3.md:45-46` (`kill -9` of the tick session's `claude` process; `stop_session` alone stops only the turn: `run-2.md:18-24`) |
| After the stale bound lowered with `DEVKIT_CLAIM_STALE_MS`, the next tick takes the claim over | proven | `run-real-3.md:48` (heartbeat 7 minutes old against 120 s), `run-2.md:8-16` |
| The stage handed again from the files | proven | `run-real-3.md:48` (`change-planner` re-handed 15:02:11, `design.md` and `tasks.md` written) |
| A five-minute tick sweeps the run (AC-15) | proven | `run-2.md:26-29`; `run-real-6/hook.jsonl:69-71` (the 10-minute GitHub recheck swept, then the departed train closed) |
| The prompt hook passes on the stale claim | proven | `run-real-3.md:48` (`allow ready` 15:01:42), `run-2.md:12` |
| The stage agent that lost its session left no stage file | proven | `run-real-3.md:47`, `run-real-3/partial-before-kill.txt` |
| The re-handed stage agent's `subagent-stop` judged as any stage's | narrowed: on the round 2 packs that line read `no-run` (defect 7, `run-real-3.md:49`); after D-32 every stage's `subagent-stop` is judged in a real run (`run-real-3.md:99-100`, `run-real-6/hook.jsonl`: 26 `subagent-stop` lines, none `no-run`), and a re-handed agent is handed as any agent is; the kill was not repeated on those packs | unit: `roadmap-loop-conductor.test.mjs:1749`, `:1880`, `:2005` |
| The files left: the claim's old heartbeat, the partial stage file | proven | `run-real-3.md:47`, `run-real-3/run-before-kill.json` |

No later real run is needed: the judging does not depend on the kill (the hook reads the session's
run and the agent's type, and nothing of the killed session reaches it), and both halves are proven
on their own.

## 6.3: the standing answers, the siblings and the request file

| Claim of 6.3 | Verdict | Where |
|---|---|---|
| `openspec/standing-answers.md` delegating the plan approval, written by the owner | not proven: every delegation line was a marked stand-in, which the ticks rightly refused | `run-3.md:6-21`, `run-real-3.md:40` |
| A gate not delegated is never recorded by the conductor (AC-8's second half) | proven | `run-real-3.md:40` (every stand-in refused, a fresh request written each time) |
| The approval recorded by a tick with the quoted line, its words within 200 characters | not proven (no owner-written delegation) | unit: `roadmap-loop-conductor.test.mjs:906`, `:661`, `:808` |
| The approval request's summary within 12 lines | proven | `run-real-3.md:54,57` (`item-d`'s `1-approval.md`, 9 lines) |
| A sibling line when two changes share a file | not proven: no approval was recorded for two changes sharing a file | `run-3.md:23-26`, `run-real-3.md:56`; unit: `roadmap-loop-conductor.test.mjs:929`, `:939`, `:947`, `:955` |
| A request file with its answer file beside it (AC-14) | proven for a decision request | `run-real-2/item-c-request-1-decision.md`, `.answer.md`; `run-real-3.md:54` |
| A grill question answered as a request file | not proven: the grills not settled from files went out as `owner-wait` lines | `run-3.md:28-34`, `run-real-3.md:55`; unit: `roadmap-loop-conductor.test.mjs:771`, `:797` |
| The triage answers grill questions from the files, each citing its source | proven | `run-real-3.md:55` (`standing-answers.md:19` cited) |
| `proof/run-3.md` with `approval.md`, the request and its answer copied | narrowed: the requests and answers are copied; no `approval.md` was written | `run-3.md`, `run-real-3/` |

Needing a later real run: the owner-written delegation, the recorded approval with its quote and
its 200-character words, the sibling line and a grill as a request file
(`conductor-real-run-delegation-and-siblings`).

## 6.4: the train's dispatch, the archive pull request, the precheck, the escalation, the machines

| Claim of 6.4 | Verdict | Where |
|---|---|---|
| A boarded change dispatched by the next tick (AC-18) | proven | `run-real-4.md:13-14`, `run-real-6.md:14-15`, `run-real-6/hook.jsonl:59` |
| An archive pull request of the run (`openspec/` files only) merged on its required checks with no train (AC-22) | proven | `run-real-6.md:20-21,30`, `run-real-6/prs.json` (#6, #7), `run-real-6/main-log.txt:1-2` |
| After the drive's `live-check` step ran `delivery.live` and recorded the head in `liveChecked` | proven | `run-real-6.md:21`, `run-real-6/run-file-final.json:67` (the heads of #6 and #7) |
| Both copied into the proof | proven | `run-real-6/run-file-final.json`, `run-real-6/run-file-both-archived.json:55` |
| A parked branch reused (AC-19) | not proven: no parked branch in any round | `run-4.md:14-15`, `run-real-3.md:70`; unit: `roadmap-loop-conductor.test.mjs:1269`, `:1285` |
| An already-delivered item skipped (AC-19) | not proven: no delivered line in any round | `run-4.md:14-15`; unit: `roadmap-loop-conductor.test.mjs:1298`, `:1335`, `:1388` |
| A planner escalation answered and re-handed (AC-20) | not proven: the decision requests seen were the tick session's own, not an `escalated` hold | `run-4.md:16-17`, `run-real-3.md:70`; unit: `roadmap-loop-conductor.test.mjs:1403`, `:1431` |
| The machine split with `avel` listed (AC-21) | not proven: not run (no access to `avel` from the Mac's run) | `run-4.md:18`, `run-real-3.md:70`; unit: `roadmap-loop-conductor.test.mjs:1445`, `:1456`, `:1490`, `:1515`, `:1525` |

Needing a later real run: the parked branch, the delivered skip, the escalation's re-hand and the
machine split (`conductor-real-run-precheck-escalation-machines`).

## 6.5: the test capacity on one machine

| Claim of 6.5 | Verdict | Where |
|---|---|---|
| In the scratch project, the run's defaults (2 gates, 4 files), `DEVKIT_STATE_DIR` in the scratch folder | proven | `run-5.md:4-7` |
| Two gates and a third at once: the third waits | proven | `run-5.md:16`, `run-5-output.txt:4-9` |
| A change's suite, then a train's: the train's waits for it and the gates in flight | proven | `run-5.md:17` |
| A second change's suite and a new gate after the train asked wait for the train's end | proven | `run-5.md:18` |
| The `suite:` lines read `concurrency 4` | narrowed: the commands were stand-in scripts, so no `suite:` line was printed; every command saw `DEVKIT_TEST_CONCURRENCY=4` (`conc=4`), the value `test-suite.mjs` reads | `run-5.md:19`, `run-5-output.txt:4,6,9,18`; unit: `test-slots.test.mjs:252`, `test-suite.test.mjs:229` |
| A briefed stage agent running its gate through `test-run` | narrowed: proven by the stage agents' own records, not by a copied transcript line | `run-real-4/item-k-evidence.md:12` (the verifier's row: `run through roadmap-loop test-run --kind gate`), `run-real-3/item-g-request-1-decision.md:12`, `run-real-3.md:110` |
| One `test-run` killed with `SIGKILL`: the next one takes its slot | proven | `run-5.md:21` |
| The failure path: the next read drops the dead pid; the ledger kept the dead entry | proven | `run-5.md:21` |
| `proof/run-5.md` with the ledger at each step and `uptime` beside each run | proven | `run-5.md:23`, `run-5-output.txt` |

No later real run is needed.

## The recipe's rounds 4 and 5 (sections 6b and 6c), defects 15 to 18

These readings belong to tasks 7.20, 7.20b, 7.21, 7.22 and 7.23, whose checks are unit tests and
are met; the real run is their second reading.

| Reading | Verdict | Where |
|---|---|---|
| Defect 18: the train's tick session opens the train's pull request with other changes active, `train.claim.session` that session | proven | `run-real-6.md:16,40` |
| Defect 16: the tick's session writes `retro.md`, no guard refusal | proven | `run-real-6.md:20,39` |
| Defect 15b: every end of a train releases the claim (blocked, departed, merged) | proven | `run-real-5.md:15`, `run-real-6.md:37`, `run-real-6/run-file-final.json:57-58` |
| Defect 8 and 10: the boarded hold written by the drive; the closing train releases the carried changes | proven | `run-real-4.md:26-27`, `run-real-6.md:14,19,41` |
| Defect 7: no `no-run` line in a tick's drive | proven | `run-real-6/hook.jsonl` (83 lines, none `no-run`), `run-real-6.md:41` |
| The automatic-merge path: a check running at the read, `enable-auto-merge`, GitHub merges, no direct-merge text in the merge commit, the three SHAs equal | proven | `run-real-6.md:28-29`, `run-real-6/train-polls.txt:1-2`, `run-real-6/train-1-merge-commit-body.txt` |
| The archive pull request merged with `--auto --squash --match-head-commit` at the checked head, no "clean status" refusal | proven | `run-real-6.md:30` |
| Defect 15: a `CLEAN` train pull request merged directly (`merge-train`, the body, the three SHAs) | not proven: both trains' checks were still running at the read | `run-real-6.md:28,36`; unit: `delivery-train-next.test.mjs:246`, `:256`, `:271`, `:292`, `:348`, `delivery-train-after.test.mjs:932`, `:958` |
| Defect 15b's idle part: a train claim with no work at it taken over 15 minutes after its heartbeat | not proven: no train session ended early | `run-real-5.md:31`, `run-real-6.md:50`; unit: `roadmap-loop-conductor.test.mjs:1097`, `:1113`, `:1127`, `tick-gate.test.mjs:488` |
| Defect 17: a refused write ends `blocked: write-refused` | not proven: nothing was refused (`tick-refusals.jsonl` never created) | `run-real-6.md:39`; unit: `guard.test.mjs:2604`, `roadmap-loop-conductor.test.mjs:684`, `:697`, `:706` |
| Section 6c's two typed D-39 checks (`train/99` refused while a train claim is live, then refused by rule 4) | not proven: not run | `run-real-6.md:50`; unit: `guard.test.mjs:2552`, `:2576` |

Lines: `conductor-real-run-direct-train-merge`, `conductor-real-run-idle-train-claim`,
`conductor-real-run-write-refused`, `conductor-real-run-typed-train-pr-refusals`.

## The two recipe findings of round 5

- **The setup pull request that adds the seeds fails `devkit-reviews`** ("this PR delivers no
  change", `run-real-6/setup-pr-check-failure.txt`): the check's rule, pinned by
  `deliver-check-cli.test.mjs:1212` (a pull request of plan-only changes delivers nothing). Fixed in
  the recipe (section 6c, step 2): the setup commit is pushed to `main` before the ruleset is
  applied, so no ruleset is switched off during the run.
- **The scheduled task runs in the folder of the session that creates it**: round 5's session was
  moved to the scratch with the app's directory tool before the task was created
  (`run-real-6.md:4,49`). Fixed in the recipe (section 6c, step 1): the session is opened in, or
  moved to, the scratch folder before the `install-task` action, and the first firing's line in the
  scratch's own `hook.jsonl` is the check. The product side (a firing whose prompt names another
  root passes the tick hook silently, `tick-gate.mjs` `sameFolder`) is another capability's:
  `tick-firing-in-another-folder`.
