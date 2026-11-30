<!-- devkit-stage proposal result=passed attempt=8 commit=cb27477100c0a3c5054da1404309153220775a73 -->
# Proposal

Change: `helper-conductor` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`requirements.md` at attempt 8, `decisions.md`, `release.md`, the phase 1 proof under `proof/`).
This revision follows phase 1's decision point, "stop and revise" (`proof/decision.md`), and folds in
probe 2's result (`proof/p2-result.md`). Base: `origin/main` at `6f03a57`; the branch merged
`origin/multi-roadmaps` (its phases 1 to 6) at `89bb20fd`, and attempt 7 brings the plan in line with
it (a run file and lock per roadmap, one scheduled task per project) and with field fact 13. The
branch then merged `origin/main` at `e1a8a7b` (`round-29-link-and-criteria-fixes` with ADR 0040,
`split-roadmaps`' `openspec/roadmaps/` files, devkit-openspec 0.55.0 and devkit-core 0.18.7; the
board's named-roadmap rows joined with the conductor's, `design.md` D-36), and last `origin/main` at
`9542659a` (`coordination-panels` with ADR 0042, whose board placing `boardPlaces` joined the
conductor's rows, and `compozy-driver-gaps` with ADR 0043; `design.md` D-40). "The record" is
`docs/adr/0044-helper-conductor.md`, cited `ADR 0044`: numbered 0041 at `af6cb407`, the next free
number on the base after `multi-roadmaps` took 0039 and `round-29-link-and-criteria-fixes` took 0040
(ADR 0034 decision 3), and 0044 by the coordinator's assignment after the merge of `git-seam-tests` (0041, 0042 and 0043 are taken by other records).

## Why

The first real `/devkit roadmap 4` (2026-11-27) and the eleven question boxes of 2026-11-28 showed
that a session per change cannot work on this host: a session start is refused on any turn the owner
did not type, the start ticket is re-minted at every `next` and refused as `ticket-unknown`, the stop
lock keeps demanding one more opening, and every change session asks the owner in a box of its own.
The owner wants one typed command after which the conductor drives every change, and one place to
answer.

## What Changes

- **One typed command, one scheduled task** (record decision 1): `/devkit roadmap [<name>] [round
  <k>] [<n>]` (`multi-roadmaps`' words) records the queue in that roadmap's run file and, on that typed
  turn, installs one task of the project when none is recorded; every roadmap's run under way names
  that one task, and the hook passes a firing when any run has work ready. The task never removes itself (the
  host takes a delete, pause or run only from the owner's click, `proof/p0-delete.md`): after `stop`
  or the tick that finds the roadmap done, the run records its end, the hook blocks every later
  firing before the model, and the one owner list says once that the owner deletes the task with one
  click in the app.
- **An empty tick costs no model call** (decision 2): a `UserPromptSubmit` hook,
  `plugins/openspec/hooks/tick-gate.mjs`, blocks the task's envelope when nothing is ready and after
  the run's end, reading only files and starting no process; on a firing it lets through it adds the
  tick's note (the session id, the pack's live paths, the `tick` call), since a slash command in a
  task's prompt does not run (probe 2); every other prompt passes. Before phase 4, three headless
  runs with the real hook in a scratch project measured the block at 0 turns, 0 tokens and cost 0,
  and a control run's note reached the model (task 3.6, `proof/p5-empty-tick.md`). A real scheduled
  firing is measured only in the phase 6 run on the owner's Mac (task 6.1, after phases 4 and 5): a
  firing that does not pass through `UserPromptSubmit`, a blocked firing the app counts as a model
  call, or a note that does not reach a task's session sends the plan back to planning, readiness
  and approval from there; until then the prompt's second line bounds a firing the hook does not
  stop to one model call.
- **A tick claims one item and drives it from its own session** (decisions 3, 4): a run-file claim
  with a heartbeat, taken under the lock (a run's status is no lock, probe 2); the tick's session is
  the helper: it runs `change-loop.mjs` in the change's worktree to its next wait, hands each stage
  to its role one level below it in the background (ending its turn and woken by each notice), runs
  the review bench as the `review-change` Workflow, records the wait and releases the claim. No agent
  helper and no entry skill is added. A tick's session is known to the locks by its scheduler
  envelope. Gate files and answers are written only in a tick's sweep or by the owner, never in the
  drive that reached the gate.
- **No owner box per change** (decisions 5 to 7): the grill is answered by the triage agent and the
  owner's new `openspec/standing-answers.md`; what needs the owner (a blocked end included) is one
  line in the run file, shown in the typed session and `/devkit status` and pushed once; a delegated
  gate is recorded with the quoted answer. The grill rule of `openspec/config.yaml` and the four
  `schema.yaml` copies is amended for exactly this.
- **The coordinator's hand work becomes the conductor's** (field facts of 2026-11-28): request files,
  a five-minute task with a sweep, a 12-line approval summary, the sibling order, the train's
  dispatch, the check before an opening, the escalation's re-hand, the split over machines by the
  pushed branch, kept conservative: a machine the app reaches as an SSH host holds no task, so a
  tick opens every item on its own machine, and a change claimed by another machine is driven here
  only from its pushed branch once that claim is released, or not at all.
- **The conductor owns the machine's test capacity** (decision 13): one whole suite at a time per
  machine, the train's first; while the train departs no other test run starts (the gates wait);
  gates and files at once capped by two new settings (`test_gates`, `test_concurrency`) through
  `roadmap-loop.mjs test-run`; places count test-loading stages only. In a conducted run a pull
  request whose files are all under `openspec/` (an archive, a roadmap edit) boards no train and
  merges on its required checks (field fact 12), once the suite test files that read live repository
  documents passed on its head, run by the conductor through its test slot (the project's
  `delivery.live` command); the conductor merges nothing while a train is under way (field fact 13).
- **BREAKING: the change sessions go** (decision 8): the start tickets, the run-file fields
  `tickets`, `changeSessions`, `startedSessions`, `turn`, `cron`, `check`, the verbs `session-next`,
  `session-wait`, `check`, the `session-start` action, `--change-sessions`, `--cron`, the
  `devkit-session` skill and its entry guard, the session cron and the session-model switches.
  `placed` and `checkout` stay (ADR 0020).
- **The real-run fixes** (phase 7, `design.md` D-26 to D-37, after round 2 of task 6.1 on the
  owner's Mac): the locks read a real firing's first message, which starts with the
  `<scheduled-task>` tag and has no scheduler's header; an item whose id `open` refuses ends blocked
  with its claim released in the same write; a sweep's gate the tick's session did not record waits
  for the run's next claim instead of starving the queue; `helper-next` judges its change from a
  freshly fetched base and every checkout, so a change archived in its worktree is not opened again, and one only the fetched base holds
  ends archived (its archive) or blocked naming its folder on `origin/<base>`, its claim released;
  the tick's note names each pack option the hook did not get and the default used, and the docs say
  where a project-scope install sets them. From the Mac's run of that recipe on `5d16c21c` (D-32,
  D-33): a tick's session stays the root's run once its drive works in the change's linked worktree,
  and the project's scheduled task may carry the id the app gave it, the computed id followed by
  `-<n>` when a deleted task's folder holds the id, which the install records and both hooks read,
  while a firing of this project whose task id neither reads is blocked with its reason, never let
  through silently. From the Mac's re-run of task 6.4 (D-34, defect 9): a change's boarded end, the
  loop's `waiting-train`, holds it `boarded` instead of writing an owner line, so the next tick
  dispatches the train; the key is read from the loop's own table, every value the drive's
  recording branches on is checked against what the loop emits, and a merged train lets the changes
  it carried go on to their retro. Two smaller findings of that run (a task check that needs a commit
  in a `devkit-lite` item, the merge setup judged at an open item's branch) are other capabilities'
  and become follow-up lines in `openspec/roadmaps/coordinator.md`. From the Mac's round 2 on a real
  train: defect 10, a change the train delivered kept its `boarded` hold after `train-end --kind
  merged` and was never claimed again for its archive (D-34's merged-train rule, its test now
  following the carried change to its retro); finding (a), a settings value such as `train: "node -e
  \"…\""` read only up to its first escaped quote, so a quoted value is now read as YAML reads its
  quotes (`\"` and `\\` inside double quotes, `''` inside single quotes) by the one reader every
  setting goes through, and an escaped quote at the end is refused as an unclosed quote is (D-35);
  finding (b) again, the merge setup judged at an open item's head, kept there with the reason (a
  strict ruleset and a workflow run from the merge commit) and its follow-up line naming the better
  answer, a merge of the base as the next step (D-34). From the merge of `origin/main` at `e1a8a7b`
  (D-36): `/devkit status` lists a named roadmap's open change from that roadmap's own run file,
  its claims, holds and owner line included, whichever roadmap's run is conducted. From the Mac's
  round 2b on `9fa54e09` (`proof/run-real-3.md`, its table of fourteen mapped row by row in D-37):
  `test-run` runs a command given as several words as that program with no shell, so a quoted
  argument such as `sh -c 'printf "%s\n" a | grep a'` keeps its grouping, and one argument still runs
  under `sh -c` (its defect 11); an implementation handed again with nothing changed is read by its
  open tasks before it ends `no-progress`: a task that reads as a gate but does not start with
  `Gate:` ends the run blocked naming it (round 2b's `item-j`, its defect 14), and tasks whose checks
  all read a commit get the commit of the uncommitted work instead (its defect 13); the planner's
  `tasks` instruction says every check passes on the uncommitted working tree, a gate starts with
  exactly `Gate:`, and a small `devkit-lite` item is one phase, which delivers the roadmap line
  `lite-task-checks-before-commit`. From the Mac's round 3 on `55c1c467` (`proof/run-real-4.md`,
  D-38), which reached the train and stopped at the retro: defect 15, GitHub refused auto-merge on a
  train pull request that was already mergeable and the train's claim stayed live for two hours, so
  a clean train pull request is now merged directly with a merge commit pinned to its head, within
  the five bounds the coordinator set (only a train's own pull request, only when GitHub reports it
  `CLEAN`, only `gh pr merge <n> --merge --match-head-commit <head>`, the direct merge and its
  reason recorded in the merge commit's body with `--body`, so no commit moves the train's head
  before the merge, anything not `CLEAN` on the old path, auto-merge and the wait; the ruleset still
  gates it; the record is
  revised for it, task 7.20a), every end of the train's drive
  is recorded with `train-end` (a new `blocked` kind with its question), the stop lock covers the
  train's claim, and a train claim whose session ended with no departure at work is claimed again 15
  minutes after its heartbeat; defect 16, the guard refused a tick's write of `retro.md` although the
  `retro` row has that session write the proposals, so the session holding the change's live claim
  writes the proposals with the Write tool while the answers stay the owner's gate; defect 17, the
  stage whose write was refused ended `no-progress`, so the guard records a tick's refusals and
  `helper-next` ends such a stage blocked naming the refused file. From the Mac's round 4 on
  `a3d7347b` (`proof/run-real-5.md`, D-39), which reached the train's pull request: defect 18, the
  guard refused the conducted train's own `gh pr create` ("several active OpenSpec changes") because
  its pull request rule picks a change from the branch and `train/<n>` names none, so the hook lets
  the tick's session that holds the train's live claim open a `train/<n>` pull request whatever
  changes are active, refuses it to every other session, an agent and a tick with no live train
  claim, and judges a train's pull request outside a conducted train as before (that case, and the
  owner's roadmap-line pull request, become a follow-up line). Tasks 6.1 to 6.4 run again after it.
  The Mac's round 5 on `0b889100` (`proof/run-real-6.md`) took two items on a fresh scratch project
  from their line to ARCHIVED with no hand step after the setup merge. No round was started by a
  command the owner typed and no answer in any round is the owner's, so tasks 6.1 to 6.5 are narrowed
  to what the real runs proved (`proof/real-run-summary.md`, claim by claim): the owner's typed part
  of AC-2, AC-7 and AC-9, the delegated approval's record (AC-8, AC-16), the sibling line (AC-17), a
  grill as a request file (AC-14), AC-19 to AC-21, the direct `merge-train` path, the idle train
  claim, `write-refused` and the typed D-39 checks are proven by unit tests only, each with a
  follow-up line under "Round 30" of `openspec/roadmaps/coordinator.md` for a later real run. No
  acceptance criterion and no rule is narrowed; only what a real run shows of them is.

Unchanged: the CompozyOS verbs and `.compozy/` (decision 11); a lone `/devkit change`. Non-goals:
capping a lone change's tests; parsing `<name>` and `round <k>` (`multi-roadmaps`); work on another
machine over SSH; a phone channel beyond the host's notification tool; removing `decideRoadmap` and
`next`; editing the roadmap items `roadmap-run-opens-sessions` and `roadmap-live-checks` (escalated);
removing, pausing or running a scheduled task from any session (the host refuses it unattended);
placing a change on another machine in a conducted run; a new entry skill for the tick.

## Acceptance criteria

- AC-1 `first-real-run`: before the design is final, `evidence.md` (or the change's `proof/`) holds one real run showing a scheduled task of the project opening a session in which the devkit plugin's hooks fire, and the measured cost of one empty tick (tokens or model calls) with the refusal hook in place.
- AC-2 `one-typed-command`: `/devkit roadmap <name> [round <k>] [<n>]` typed once records the queue in the run file and creates exactly one scheduled task of the project; typing it again while the task exists creates no second task.
- AC-3 `empty-tick-refused`: a tick firing when no item is ready is blocked by the `UserPromptSubmit` hook before any model call; a test feeds the hook the tick's envelope with an empty-ready run file and gets `{"decision":"block"}`, and feeds it any other prompt and gets no output.
- AC-4 `tick-claims-one`: a tick with a ready item records a claim for exactly one item in the run file, runs that change's loop through a helper in the change's own worktree up to its next wait, records the state and ends; a second tick during a live claim leaves that item alone.
- AC-5 `resume-from-files`: the next tick goes on from the files (the change folder and the run file) with no state carried in a session; killing a helper mid-stage leaves a stale claim the next tick takes over.
- AC-6 `no-owner-box`: no helper calls AskUserQuestion or opens a session; a grill is answered from the triage agent and `openspec/standing-answers.md`, each answer naming its source.
- AC-7 `waits-for-owner-one-place`: a gate that needs the owner (plan approval, retro answers, anything not delegated) becomes one `waits-for-owner` line in the run file, shown by `/devkit status` and in the session the owner typed in; the owner's typed answer there is recorded and the next tick goes on.
- AC-8 `delegation-quoted`: a gate the standing answers delegate is recorded with the quoted standing answer as its words; a gate not delegated is never recorded by the conductor.
- AC-9 `task-ends-blocked`: after `/devkit roadmap stop` or the tick that finds the roadmap done, the run records the end and the tick hook blocks every later firing of the task before the model; the conductor says once, in the one owner list, that the owner deletes the task with one click in the app (the host refuses an unattended delete, pause or run: `proof/p0-delete.md`).
- AC-10 `sessions-removed`: the tickets, the `devkit-session` skill (`plugins/openspec/skills/devkit-session/`), its entry guard in `plugins/openspec/hooks/guard.mjs`, the `session-start` action, the `--change-sessions` flag, the verbs `session-next`/`session-wait` and the session cron are gone; a grep of `plugins/` for `devkit-start:`, `ticket-unknown` and `devkit-roadmap-check:` finds nothing.
- AC-11 `places-cap`: no more than the run's places helpers are in flight at once on one machine.
- AC-12 `adr-recorded`: a new ADR (proposed, `docs/adr/0044-helper-conductor.md`) supersedes ADR 0021 and amends ADRs 0004, 0006, 0008, 0010, 0011, 0013, 0014, 0017, 0020, 0022, 0023 and 0026 as its Amends list names; `openspec/config.yaml` and both `schema.yaml` carry the amended grill rule.
- AC-13 `compozy-untouched`: the CompozyOS roadmap verbs and `.compozy/` behave as before; their tests pass unchanged.
- AC-14 `request-file-channel`: a helper that needs a decision writes a request file in the change's folder (the question, the facts, its recommendation); the conductor's answer is a file beside it; no decision travels by a session message.
- AC-15 `periodic-check`: the scheduled task fires every 5 minutes; a non-empty tick reads each change's state, answers pending request files it may answer, restarts a change whose helper died (stale claim) and resumes one that stopped with work left.
- AC-16 `approval-summary`: a plan-approval `waits-for-owner` line carries a summary of at most 12 lines (what is built, ACs, ADRs, files, risks); the recorded approval quotes the delegating or typed words and its approval.md line stays within 200 characters.
- AC-17 `sibling-order`: when two queued changes touch the same file, the conductor records an order (or the rule "the second to reach its pull request merges the base first") with each plan's approval.
- AC-18 `train-dispatch`: when a change boards the train, the next tick dispatches the train; no boarded change waits without a dispatch.
- AC-19 `open-precheck`: before opening an item, the conductor checks for a parked branch of the same id (local or on `origin`) and for an item the code already delivers, and records `skipped: delivered` or reuses the branch instead of opening a duplicate.
- AC-20 `escalation-rehand`: a planner escalation ends that change's loop `blocked: not-delivered` with a request file; once requirements.md holds the decision, the next tick runs a plain `next` and the stage is handed again.
- AC-21 `machine-split`: after `open`, the change's branch is pushed; a conductor on another machine claims it and adds a worktree from that branch.
- AC-22 `test-capacity`: on one machine at most one whole-suite run is in flight at a time, the train's run first; concurrent gates and each gate's `--concurrency` are capped by values the run file records; a stage agent's brief carries the cap; a run's places count the changes in a test-loading stage, not sessions. While a train departs, no other test run of the machine starts (gates wait); a pull request whose files are all under `openspec/` (an archive or a roadmap edit) boards no whole-suite train and merges on its required checks (field fact 12), and only after the suite tests that read live repository documents (`openspec/roadmap.md`, `openspec/config.yaml`, the ADR index) passed on it, either run by the conductor or selected by `--own-files` through `scripts/test-map.json`; the conductor merges nothing while a train is under way (field fact 13).

Exit criteria: every phase gate (`node scripts/test-suite.mjs --own-files && python3 scripts/check.py`)
passes; `claude plugin validate .`, `python3 scripts/gen-catalog.py --check` and
`node plugins/compozy/kit/scripts/gen-agents.mjs --check` exit 0; `openspec validate helper-conductor
--strict` passes; the real-run proofs of phases 1 (`p0-delete.md`, `p1-hooks.md`, `p2-result.md`),
3 (`p5-empty-tick.md`) and 6 (`run-1.md` to `run-5.md`, `run-real-3.md` to `run-real-6.md`) are under
`proof/`, with `proof/real-run-summary.md` naming for each claim of tasks 6.1 to 6.5 the real run
that proves it or the unit tests that alone do; `tasks.md`'s acceptance-criteria map says the same
for each AC, and `evidence.md` follows it (task 6.8).

## Capabilities

- New: `roadmap-conductor` (the task, the tick and its hook, claims, helpers, owner lines, standing
  answers, request files, train dispatch, precheck, re-hand, machine split, test capacity, the
  `openspec/`-only pull request).
- Modified: `roadmap-coordination` (session-per-change, periodic check and session models removed;
  places, stop, end, resume, board, machines restated); `coordination-locks` (the entry guard
  removed; stop and hand-off locks for the typed and tick sessions); `change-state` (claims, queue and
  owner lines as run facts); `change-coordination` (a conducted grill; a re-hand that changed
  nothing read by its open tasks, D-37); `stage-models` (a helper's
  model); `delivery-train` (a quoted train value read with its escaped quotes, D-35; a clean train
  pull request merged directly, D-38). D-38 also edits `roadmap-conductor` (the train's ends, the
  idle train claim, the retro's proposals, a refused write) and `coordination-locks` (the stop of a
  session holding the train's claim); D-39 adds to `roadmap-conductor` the train's pull request
  opened by the session that holds the train's claim.

## Impact

- `plugins/openspec`: `hooks/{roadmap-loop,run-file,guard,change-loop,deliver-check,flow-check,train-loop}.mjs`
  (`train-loop.mjs`: the `merge-train` step with its `--body`, D-38; `hooks/test-fixtures.mjs`: the
  simulated GitHub's direct merge reads `--match-head-commit` and `--body`, D-38; `guard.mjs`: the
  train's case of the `gh pr create` hook, D-39)
  (`flow-check.mjs`: its `plainValue` becomes guard's, D-35), `hooks/delivery-train-fixtures.mjs`
  (two train helpers moved in for defect 10's test),
  `hooks/hooks.json`, new `hooks/{tick-gate,standing-answers,request-file,test-slots}.mjs`,
  `.claude-plugin/plugin.json`, `skills/devkit/SKILL.md` (the tick's drive), `skills/ship-change/SKILL.md`,
  removed `skills/devkit-session/`, `schemas/*/schema.yaml`, `README.md`. No agent file and no skill
  is added.
- `plugins/core`: `skills/requirements-grill/SKILL.md`; `skills/review-change/SKILL.md` ("Which path
  runs"). Repository: `scripts/test-suite.mjs`,
  `scripts/test-map.json`, `openspec/config.yaml`, `openspec/schemas/*/schema.yaml`,
  `openspec/roadmaps/coordinator.md` (D-34's two follow-up lines; the first ticked as delivered,
  D-37; D-39's one), `docs/`
  (flow, coordination design, roles, generated catalog), the ADRs of D-16. None: `plugins/compozy`,
  `.compozy/`, `plugins/panel`.
- Dependencies: `multi-roadmaps` (phases 1 to 6 merged into the branch at `89bb20fd`: the words,
  `runFilePath(cwd, roadmap)`, `runLockPath`, `runFiles`, `runFileOfChange`); `test-map-hub-links`
  (no slow test on a document key); the host's scheduled tasks (phase 1: P-0, P-1, probe
  2, all run); the blocked tick and the note with the real hook, headless (task 3.6, done); the
  scheduled firing's cost, the note in a task's session, the hook's payload form, the cron, the
  notification tool and two runs at once (task 6.1).
- Decisions cited: `ADR 0044` (13 decisions; Amends 0004, 0006, 0008 decision 1 for a
  roadmap run's review round, 0010, 0011, 0013, 0014, 0017, 0020, 0022, 0023, 0026; supersedes 0021),
  revised by the adr-author with this revision, and again by task 7.20a for D-38 (a) (ADR 0022
  decision 9 for a clean train pull request, decision 12 for an idle train claim); ADR 0002 (its
  rejected direct merge, D-38 (a)4); no revision for D-39 (decision 12 already has the tick's
  session drive the train as `/devkit train` does); ADR 0032, 0034, 0036. Settled by probe 2 (D-1): the
  prompt form S-B with no entry skill, the envelope, background hand-offs, the review round's
  Workflow. Settled headless by task 3.6: a blocked tick costs no model call and the note reaches
  the session. Open decisions inherited: on a real scheduled firing, the cost of a blocked firing,
  the note's arrival, the hook's payload form, the cron and the notification tool, settled by task
  6.1 after phases 4 and 5 (round 2 settled the payload form: the envelope, both forms kept, D-4); none of its
  stop-and-revise cases occurred on the real scheduled firings (`proof/p5-empty-tick.md`, "Scheduled
  firing"), so the residual risk `design.md` D-1 accepts did not happen.
