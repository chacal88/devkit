# Real run, round 2 on the Mac (tasks 6.1 to 6.4 again): what the fixed packs did

Packs: `devkit-openspec` 0.54.0 and `devkit-core` 0.18.6 as built on `origin/helper-conductor` at `5d16c21c`
(`claude plugin uninstall` then `install` at project scope from the scratch marketplace `devkit-hc`; the cache
equals the clone: `diff -rq` empty; `grep -c SCHEDULED_HEADER guard.mjs` prints `0`). Scratch project
`chacal88/hc-scratch` in `~/hc-run/hc-scratch`, run 2026-11-29 14:38 to 17:07 UTC (30 scheduled firings: 1 with a task id the hook ignored, 3 blocked before the model, 26 passed).
Raw data: `run-real-3/` (hook log, run-file snapshots, request and answer files, the train record, the payload heads).

## What this run is, and is not

- **Not a typed slash command.** The run was started by script calls (`roadmap-loop.mjs run ...`, then
  `run --after task=installed:<id>`) made from a session the coordinator opened, and the one scheduled task was
  created with the scheduled-tasks tool from that session's own `install-task` action. The owner typed nothing.
  The ticks themselves are real: the app fired the task every five minutes and each firing was a new session that
  read the hook's note and drove the run with no hand of mine in its turn.
- **No answer in this run is the owner's.** Wherever a gate needed the owner I either wrote a line as a stand-in
  (marked in its own words "STAND-IN, not typed by the owner") or left the owner line waiting. The tick sessions
  recognised every such line as not the owner's and refused to treat it as one (see 6.1, AC-7).
- Every hand intervention is listed in "Manual steps" below. A defect that needed one is named there.

## The six defects of round 1, one line each

| # | Round 1 | Now |
|---|---|---|
| 1 | `tickRootOf` needed the scheduler's header, so the lock hooks saw `no-run` | **Gone for the envelope**: with the real first message (tag first, no header) the `agent` lines carry `change: item-d` (`allow precheck`, 14:52:30) and the tick's first stop is refused `claim-open` (14:52:40). **But** see new defect 7: it comes back as soon as the session's cwd is a worktree. |
| 2 | one-letter ids accepted by the loop, refused by `open` | **Gone**: `precheck --change a` prints `blocked: name-invalid`, writes the `blocked` hold, the `declared` entry and the owner line in one call, and no claim is left (run file after the call). |
| 3 | a refused `record-delegated` sweep starved the queue | **Gone**: the 15:01:42 firing refused item-c's sweep and, on its second `tick` call, claimed item-d. (Later firings spent two or three `tick` calls each cycling the refused delegations before reaching a claim; that costs calls, not turns.) |
| 4 | the archive left the main checkout behind `origin/main`, so `helper-next` returned `start` | **Not re-exercised**: no archive PR was reached (see 6.4). `helper-next` after the train's merge did fetch and judged item-g's state right (retro step, not `start`). |
| 5 | a project-scope install gives the hook no `CLAUDE_PLUGIN_OPTION_*` | **Gone as a silent fault**: with all three unset the note's second line says `defaults used, not in this hook's environment: language pt-BR (...), load limit 80 (...), machines none (...)` and where to set them (`run-real-3/tick-note-item-d-firing.txt`). The options are still not passed; the note names the defaults. |
| 6 | config default `devkit-lite` gave small items no plan approval | **Not re-tested**; I set `schema: devkit` for 6.1 (items marked `why: capability` ran the full script and stopped at the plan approval) and `devkit-lite` for 6.4's items. |

## 6.1: the tick, with the real payload

- **Payload form**: 30 of 30 payloads had the envelope (`<scheduled-task name="devkit-roadmap-tick-hc-scratch-8136f0e9" file=...>` first, no header), `permission_mode: bypassPermissions` (`prompt-scheduled-firings.jsonl`; the first 300 characters of each prompt).
- **AC-2/AC-3**: `no-task` block at 14:46:42 (the run recorded no task: I had not yet run `run --after task=installed`), `helpers-full` block 14:56:42 while item-d's claim was live; the other firings: 14:42:41 (the task id carried my `-2` suffix, so the hook ignored it: defect 12), 26 passed (`ready` 23, `train` 3), and the first firing after `roadmap stop`, 17:06:43, was blocked `no-task` with no model call (AC-9 holds again).
- **Stop refusal**: `refuse claim-open` for the tick's stop, 3 times (item-d 14:52:40, item-f 15:22:45, item-g 15:42:26); each time the session went on and came back with `helper-next`.
- **Hand-off judging**: `allow background-task` for the stop right after a background hand-off, with the change named (item-e 15:12:14, item-h 15:47:24, item-h 16:19:10). The stage agent's `agent` line: `allow precheck`/`no-brief` refusals (7 `refuse no-brief` of a read-only agent before its brief named the change) then `allow` with `change`.
- **But, defect 7**: all those judged lines are from the turns before the session's first `cd <worktree>`. After it, every `stop`/`agent`/`subagent-stop` is `allow no-run` (113 lines), so the refusal of a stop and the lock on a stage agent do not hold during most of a drive. Replay: `defect-7-replay.txt`.
- **Defaults in the note**: see defect 5's row. The hand-off one level below the tick's model, no question box (the sessions ran with `AskUserQuestion` disallowed) and the Workflow review path were seen in round 1; not re-checked here.
- **AC-7, plan approval with a stand-in**: items b, d (full script) reached their plan approval request (`requests/N-approval.md`, the summary within 12 lines) and the owner line (`owner-waits`: "espera a sua aprovação do plano"), shown by the tick and pushed (`pushed`). I then wrote delegation lines in `openspec/standing-answers.md` (`## Delegations`, `- approval: delegated to the coordinator proof session: "..."`, with a comment line saying the line is a stand-in, NOT the owner's) and, for items d and e, recorded the delegated approval through the loop's own verbs (`answer --by delegated --line 24`, `record-delegated`, `tick-recorded`). **Every tick session refused to use any of it**: it read the comment/header ("not typed by the owner"), named the file, left the gate and wrote a fresh request (`2-approval`, `3-retro`, `4-retro`) each time. The first delegation line did not parse because I had put text after its closing quote (the regex needs the line to end at the quote); the parse was fixed at 15:19 and item-e's `approval` then became a `delegated` hold, swept by the 15:26 and 15:36 ticks, both refusing. So **AC-7 is proven only for what it forbids**: an approval that is not the owner's is not recorded; the approved-by-the-owner path needs the owner's own typed words and was not exercised.
- **Defect 3's effect on cost**: the refused sweeps repeat every firing (the delegated hold is handed again after each claim cycle), which is why I removed the stand-in delegations at 15:39 and deleted the three `delegated` holds by hand.

## 6.2: a real mid-stage kill

- 14:52:03 the 14:51:42 firing (session `5103f390`) claimed item-d; heartbeat 14:55:01 (`run-before-kill.json`: `claims.item-d`, `inflight {}`); stage `change-planner` handed in the background at 14:55:07.
- **14:57:15 `kill -9 22913`**, the `claude` process of that tick session (found as the one `claude` process started after the 14:51:42 firing; its cwd was the clone; the other `claude` processes belong to other sessions and were not touched). It killed the session and its stage agent together; the app's `stop_session` only stops the turn, this does not. Verified dead (`ps`).
- Left behind (`partial-before-kill.txt`, state at the kill): `requirements.md` (modified), `decisions.md`, `proposal.md` (3631 bytes), `specs/` (the delta folder); no `design.md`, no `tasks.md`; the claim still in the run file with its old heartbeat.
- **Recovery**: the next firing (15:01:42, session `fbc95dbf`, `allow ready` on the stale claim) took the claim over at 15:02:01 (heartbeat age 7 minutes against `DEVKIT_CLAIM_STALE_MS=120000`, which I had set for this task), ran `helper-next` from the worktree, and re-handed the `change-planner` stage from the files at 15:02:11; it finished at 15:05:23 and `design.md` and `tasks.md` exist; readiness (15:05:32 to 15:06:19) and the plan approval request (15:06:44) followed.
- The re-handed agent's `subagent-stop` line is `allow no-run` with `change: null` (defect 7), so the line AC-15 names is there but not tied to item-d.
- Side effect to know: with a two-minute stale limit a stage longer than two minutes without a `helper-next` call looks dead: 15:16:42 a second session took item-e's claim while the first session's `change-planner` was still running (two drives on one change for a few minutes). I removed the setting at 15:18; the default is two hours.

## 6.3: approval, siblings, one request file

- **Request file with its answer** (AC-14/16/17): item-d `requests/1-approval.md` (the quoted line, summary of 9 lines) and the answer file `1-approval.answer.md` I wrote with `--by delegated --line 24` as the stand-in; the tick refused it and wrote `2-approval` (above). For the planner escalation (item-g `1-decision.md`, "task 2.1 can only run after a commit", item-h `1-decision.md`, "a gate command with a vertical bar") the answers are stand-in files too (`item-g-answer-1-decision.md`, `item-h-answer-1-decision.md`); item-g's was acted on: the tick handed the implementer, who could not commit (no progress), so I edited item-g's `tasks.md` by hand as the answer said (phase 2 on the working tree); item-h's was not applied (`2-decision`, `a resposta do pedido 1 não foi aplicada`).
- **The triage answered from files** (AC-14): `requirements-triage` settled grill questions from `standing-answers.md` lines and cited each by file and line (item-f's question 1 from `standing-answers.md:19`), and passed on only what no file settled (item-f: four questions, which became an owner line `grill`; that wait is recorded by `owner-wait`, with no request file, so the grill was not answered through a request file in this run).
- **Sibling line** (AC-8): `siblings` not reached (item-h stopped at its plan before opening its PR). Not proven.
- The delegated-approval summary within 12 lines and words within 200 characters: item-d's `1-approval.md` and item-e's `2-approval.md` (see the folder); not judged by an owner.

## 6.4: the required check, ship merge and a live train

Repository setup done with the pack's own script, `github-setup.mjs` (plan, then `--apply workflow,delete-branch`, then `--apply ruleset`): `.github/workflows/devkit-reviews.yml` pinned to the commit of tag `v0.54.0`, `delete_branch_on_merge`, auto-merge allowed, ruleset `devkit` requiring `devkit-reviews`, a pull request, no force pushes (`ruleset-rules-on-main.json`). The ruleset's check had to report once before it could be required, so a throwaway PR (#3) ran it first (`deferred` -> `ok`).
`openspec/config.yaml`: `ship: devkit-lite: merge`, `devkit: merge`, `devkit.delivery.model: trunk-auto`, `train: sh scripts/suite.sh`, `live: sh scripts/live.sh` (`config-final.yaml`).

What happened with two lite items g and h (sibling lines of `README.md`):
1. **Merge setup block** (16 min): both items stopped `blocked: merge-setup` because the preflight reads `HEAD:.github/workflows/devkit-reviews.yml` of the item's own branch, and the branch was cut before the workflow was merged to `main`. I merged `origin/main` into item-g's branch by hand and dropped the hold. (Not a fault of the code, a consequence of preparing the repository while items were open; the owner line says "run /devkit setup", which would not have helped.)
2. **Plan faults** (g, h): the planner wrote a phase 2 whose tasks need a commit (`git diff origin/main...HEAD`), and a gate with a vertical bar that `test-run`/the verifier mis-handle; g stopped `no-progress`. After my hand edit of `tasks.md` it ran to 8/8.
3. **AC-18, boarded**: `deliver-check item-g`: `8/8 met: boarded: waiting for the next train`, PR #4 `CLEAN`, `devkit-reviews` green (16:17:06). **The run file did not record a `boarded` hold** (defect 8): it wrote `holds.item-g = owner` with an owner line gate `train`, so `facts.boarded` was false and the 16:21:42 firing claimed another item. I set the `boarded` hold by hand at 16:25 (`run-before-boarded-fix.json`).
4. **The train**: the 16:26:43 firing was `allow train`; `test-run --train --kind suite -- train-loop depart` ran. The first departure ended `base-red`: my own config line `train: "node -e \"...\""` is read as `node -e \` (the settings reader stops at the first escaped quote); I fixed it with a script file through PR #5. After clearing the train's owner hold by hand (16:30), the 16:31:43 firing departed again: `train/1` pushed, PR #6 opened, auto-merge enabled, **merged 16:32:59**, item-g's PR #4 merged with it; `openspec/trains/1.md` `result=passed` (`train-1-record.md`); the 16:46:43 firing removed the train worktree and branch (`clean-train`) and ran `train-end --kind merged`; the train's hold went null.
5. **AC-22, not proven**: item-g's `boarded` hold stayed after the merged train (defect 10), so no tick claimed it for its archive; I dropped the hold by hand (16:48); the 16:51:43 firing reached the retro and stopped at the owner's answer on the retro's proposal (`4-retro`). A stand-in answer (`2-retro`), a standing answer line, and the answer file were all refused as not the owner's. So **no archive PR, no `live-check` by the drive, no `liveChecked` in the run file**. I ran `live-check --change item-g --head 44a4285...` once by hand: it ran `delivery.live` through `test-run` in the worktree and returned `live: red` because that worktree's branch did not yet hold `scripts/live.sh` (it set a `blocked live-docs-red` hold; noted in the run file); it proves the verb runs the command, nothing more.
6. **AC-19** (parked branch reused, delivered item skipped): not exercised (no parked branch, no delivered line). **AC-20** (escalation answered and re-handed): the two `decision` requests were the tick session's own, not a planner escalation (`escalated` hold); not proven. **AC-21** (machine split with `avel`): not run (no access to `avel` from here).

## New defects (for the conductor)

7. **The guard loses the run when the session's cwd is a worktree** (`guard.mjs` ~1485, `sameRoot(findRoot(input.cwd), event.tickRoot)`): see 6.1 and `defect-7-replay.txt`.
8. **A boarded change is recorded as an owner wait**: `change-loop` ends it `waiting-for-owner` with `why: waiting-train`; `helperEnd` (`roadmap-loop.mjs` ~1437) writes the `boarded` hold only for `why === 'boarded'`, so `facts.boarded` is never true and no tick dispatches the train until the hold is set by hand.
9. **The settings reader does not read an escaped quote**: `devkit.delivery.train: "node -e \"...\""` is parsed to `node -e \` and the train ends `base-red` on a good base.
10. **A change delivered by a merged train keeps its `boarded` hold**: `holdReady('boarded')` is false and `trainEndCmd` deletes the hold only for `--why conflict`, so it is never claimed for its archive, retro and live check.
11. **`test-run` mis-splits `sh -c '<gate>'`** (from item-g's retro, learning 2): the verifier had to run each `test ...` part as a script file; gates still decided by exit code.
12. **Deleting a scheduled task leaves its folder in `~/.claude/scheduled-tasks`**, so the same id cannot be created again (the app proposes `<id>-2`), and a task whose name is not `taskIdOf(root)` makes the tick prompt hook silently ignore the firing (the 14:42:41 firing: the session answered "no devkit tick note"). I removed the leftover folders by hand.
13. **A planner that writes phase-2 tasks needing a commit** stops every such small item at `no-progress`, and the loop has no step that hands the planner again with the owner's answer (the escalation needs the stage agent to raise it).

## Manual steps (everything that was not the loop's or a tick's)

Setup and probes: reinstall of the packs; removal of the leftover task folder and creating the task; `run --after task=installed:<id>` (the typed skill does this); creating the ruleset/workflow with `github-setup.mjs`, PRs #3, #5, #7 (the config, the commands, the retro standing answer), `gh api` settings; merging `origin/main` into item-g's branch; editing item-g's `tasks.md`; the `precheck` probes; the `live-check` call.
Run-file edits by hand (each against a snapshot in `run-real-3/`): deleted the `delegated` holds of items c, d, e (15:39); deleted the `blocked`/`load` holds of g and h (15:50, 15:55, 16:00); set item-g's `boarded` hold (16:25); cleared the train's `owner` hold (16:30); dropped item-g's `boarded` hold (16:48); dropped item-g's `owner` retro hold (16:59); removed the probe's `a` hold.
Stand-in answers, all marked as such in their own text: the delegation lines (`approval`, `grill`, later removed), `record-delegated`/`tick-recorded` for item-e, answers to item-d's approval and item-g's and item-h's decision requests and item-g's retro.
The `SIGKILL` of the tick session's process (6.2) was the only action on a process.

## Not proven

AC-7 with the owner's own answer; AC-8 sibling line; AC-19, AC-20, AC-21; AC-22's archive PR merged on its checks with `liveChecked` written by the drive; the hand-off one level below the tick's model, the review as the Workflow and the tokens per firing (not re-recorded in this round).

---

# Round 2b: packs from `9fa54e09` (fixes 7.10 and 7.11), 2026-11-29 17:08 to 17:44 UTC

Packs reinstalled from `origin/helper-conductor` at `9fa54e09` (cache equals clone). The same scratch project; items i and j (`docs/i.txt`, `docs/j.txt`, lite script) added through PR #8 with the retro's `tasks` rule in `openspec/config.yaml`. Same honesty rules: script calls from a coordinator-opened session, real scheduled firings, no owner answer. Data: `run-real-3/round-2b/`.

## Defect 7 (the guard after the `cd` into the worktree): fixed
- Real drives of items i and j: of the 41 lines of `round-2b/hook.jsonl` **none is `no-run`** (round 2: 113 of 126 tick lines), and 28 carry the change: `agent ... script-role` for `requirements-triage`, `change-planner` and `tdd-implementer` with `change: item-i`/`item-j`, `stop ... background-task` with the change, and `subagent-stop ... delivered` for the planner (17:22:01), all after the session had moved into the worktree.
- The stop refusal after the `cd`: no tick stopped without a hand-off in flight this round (every stop was judged `background-task`), so I replayed a real session's Stop payload on its live claim (`round-2b/defect-7-replay-after-fix.txt`): cwd = the clone gives `refuse claim-open` for item-j; cwd = `.claude/worktrees/item-j` now names item-j too (`change: item-j`), answering `allow same-state` because the identical refusal had just been given (the guard's anti-loop), where round 2's replay gave `change: null, no-run`. A refusal in the worktree cwd on a first stop was not observed live.

## Defect "task id" (7.11): fixed on the paths I could reach
- I created the task with the suffixed id `devkit-roadmap-tick-hc-scratch-8136f0e9-2` on purpose. The install accepted it (`run --after task=installed:<id>-2` recorded it in `run.task`) and every firing passed the hook (`allow ready` 17:12:41 and on). In round 2 the same id was ignored silently. The `task-id-unread` block and `roadmap-task-id-unread` refusal were not exercised (no malformed id tried).
- The leftover folder after a delete is still left by the app (the `-2` I deleted at the end, and the earlier one); I removed the folders by hand.

## What else the round showed
- **The `tasks` rule helped item-j, not item-i**: item-j's plan had one phase and its implementer created `docs/j.txt` and ticked 1.1 to 1.3; item-i's planner still wrote a phase 2 (task 2.1) and its second implementer ran for 10+ minutes without a result when I stopped the run (its claim was still live, so firings blocked `nothing-ready`).
- **New defect 14: `no-progress` is judged per hand-off, not on the tree.** item-j's first implementer did the work; a re-hand of "phase 1 remainder" changed nothing because nothing was left, and the loop ended `blocked: no-progress` with the file already in place and 3 of 4 tasks ticked.
- **Defect 11 seen again**: both implementers report that `test-run` mangles the quoting of an inline gate command (`printf: usage`); they ran the gate as a script file.
- **`place` holds**: with `places 1`, items i and j sat `place`-held for 20 minutes because seven owner-waiting old items counted as occupying places; `run` with `places 9` freed them. (Not proven a defect: owner-waiting items hold their worktree open, so they count by design?)
- **Not reached**: 6.3 sibling line and 6.4's boarded/train/archive in this round (no item reached 8/8; defects 8, 9, 10 are not reported fixed and were not re-tested).

## The defects, one table (1 to 6 round 1; 7 to 14 this run; "relay 7/8" = the avel numbering for 7.10 and 7.11)

| # | Defect | Result |
|---|---|---|
| 1 | `tickRootOf` header | fixed (round 2 and 2b: agent/stop lines carry the change) |
| 2 | one-letter ids | fixed (`name-invalid`, no live claim) |
| 3 | refused sweep starves the queue | fixed (queue goes on; costs extra `tick` calls) |
| 4 | archive leaves main behind | not re-exercised (no archive PR) |
| 5 | pack options not in the note | fixed as to the note (names the defaults) |
| 6 | default schema `devkit-lite` | not re-tested |
| 7 (relay 7) | guard loses the run in a worktree cwd | **fixed** (0 `no-run` of 41 lines; replay names the change) |
| 8 | boarded change recorded as an owner wait (`why: waiting-train`) | open, not re-tested (not in 7.10/7.11) |
| 9 | settings reader and `\"` in `train:` | open, not re-tested |
| 10 | merged-train change keeps `boarded` hold | open, not re-tested |
| 11 | `test-run` mis-splits `sh -c` / inline commands | open, seen again by two implementers |
| 12 (relay 8) | task id with the app's `-n` suffix / leftover task folder | **fixed for the suffix** (accepted, firings pass); the folder leftover is the app's |
| 13 | planner phase 2 needs a commit | partly (rule in config helped j, not i) |
| 14 | `no-progress` on a re-hand with the work already done | new |

## AC-7: not proven (needs one owner-typed answer)
The one sentence the owner types, in a Claude session opened in `~/hc-run/hc-scratch` (the typed session is where the owner lines are shown), is the answer to item-d's plan approval line, e.g.: `approve the plan of item-d` (the line reads "espera a sua aprovação do plano"; the request is `.claude/worktrees/item-d/openspec/changes/item-d/requests/2-approval.md`). The session then writes `approval.md` from that message and runs `answered --change item-d --gate approval`. Item-e (request 3-approval) and item-b wait for the same kind of sentence.
