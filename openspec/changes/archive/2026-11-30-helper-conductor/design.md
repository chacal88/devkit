<!-- devkit-stage design result=passed attempt=12 commit=cb27477100c0a3c5054da1404309153220775a73 -->
# Design

Change: `helper-conductor` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md` at attempt 8 with its field facts 1 to 13 and AC-14 to AC-22, `decisions.md`, `release.md`,
the record `docs/adr/0044-helper-conductor.md` with its 13 decisions, cited `ADR 0044`, and the phase 1 proof:
`proof/p0-delete.md`, `proof/p1-hooks.md`, `proof/decision.md`, `proof/probe-2-prompt.md`). Base: `origin/main` at
`6f03a57`, with `origin/multi-roadmaps` (its phases 1 to 6) merged into the branch at `89bb20fd`, and `origin/main` merged
since, at `e1a8a7b` (D-36) and last at `9542659a` (D-40). This is the revision
that phase 1's decision point asked for (`proof/decision.md`, "Stop and revise"), brought in line with that merge
(attempt 9).

Attempt 12 revises it after task 6.1's second real run on the owner's Mac (`proof/run-1.md` to
`proof/run-4.md`, `proof/p5-empty-tick.md` "Scheduled firing", the raw data in `proof/run-real-2/`;
branch `origin/helper-conductor-mac-proof-2`, merged into this branch at `cb274771`), which found five
defects of phases 2 to 5 and one of the recipe: D-26 to D-31, built in phase 7 before 6.1 to 6.4 run
again. The coordinator took each fix's decision under the owner's delegation; this design records
them, with D-4's regex commit decided by the payload form seen. The owner's Mac ran round 2's recipe
again on `5d16c21c` (tasks 7.1 to 7.7 built): defects 1 and 5 were gone, and two new ones were found,
D-32 (a tick's session read as another root's once its drive works in the change's worktree) and
D-33 (a scheduled task whose id the app gave with a `-<n>` suffix), built in phase 7 as tasks 7.10
and 7.11 before its last checks. The Mac's re-run of task 6.4 then found defect 9 (a boarded
change's end recorded as an owner line, so the train is never dispatched): D-34, with the `boarded`
holds a merged train left behind, found while following it, built as tasks 7.12 and 7.13, and the
follow-up lines of two smaller findings written by task 7.14. The Mac's round 2 on a real train then
reported those holds as defect 10 (a change the train delivered is never claimed again for its
retro, its archive pull request or its `live-check`), which D-34 already decides and whose test now
goes the whole way, and finding (a), a double-quoted settings value cut at its first escaped quote,
which D-35 decides and task 7.15 builds; its finding (b), the merge setup judged at an open item's
head, stays out of scope with the reason D-34 gives. The merge of `origin/main` at `e1a8a7b` joined
`round-29-link-and-criteria-fixes`' board rows of a named roadmap's change with the conducted run's
facts in one condition, and dropped main's session-per-change keys `waitsFor` and `unpushed` of the
board's facts: D-36 records both, and task 7.16 tests each side of the condition. The Mac's round 2b on
`9fa54e09` (`proof/run-real-3.md`, "Round 2b", merged into the branch from
`origin/helper-conductor-mac-proof-3`) confirmed defect 7 and the task id fixed and reported its
table of fourteen: D-37 maps each row to this branch's decision and commit, and decides its three
open ones, `test-run`'s split of an inline command (task 7.17), a re-hand that changed nothing
because its open tasks are not the implementer's (task 7.18), and the planner's tasks instruction
(task 7.19), built before 7.8 and 7.9. The Mac's round 3 on `55c1c467` (`proof/run-real-4.md`,
brought into the branch from `origin/helper-conductor-mac-proof-4`) saw defects 8 and 10 fixed and
the train run, and stopped at three new defects, which D-38 decides: a train pull request GitHub can
already merge, which auto-merge refuses (tasks 7.20a, 7.20 and 7.20b); the retro's proposals a tick
could not write (task 7.21); and that refusal read as no progress (task 7.22). The merge of
`origin/main` at `9542659a` (`coordination-panels` with ADR 0042, `compozy-driver-gaps` with ADR
0043) brought the board's one placing, `boardPlaces`, and joined it with the conducted run's rows:
D-40 records the rules joined, each side's test and the session-mode code the merge dropped. The Mac's
final gates at `142bb0a0` then failed 11 tests on an environment carrying the developer's own
settings: D-41 keeps those out of each test file's environment (task 7.27, commit `3be56614`), and
the Mac's clean-shell runs at `142bb0a0` failed 2 more on the developer's own session, which D-41's
second part keeps out of the status board the tests read (commit `efc08111`). The final gates ran on
`efc08111` (task 7.26).

## Context

See `proposal.md` (Why) for the motivation. The code this design changes, at `89bb20fd` (`6f03a57` plus
the merge of `multi-roadmaps`' phases 1 to 6; every line number below was read there):

- `plugins/openspec/hooks/roadmap-loop.mjs` (2102 lines): the roadmap decision core (`classifyLines`,
  `decideRoadmap`, `boardOf`), `parseRoadmapArgs` (`:102`, `multi-roadmaps` D-4), the verbs `run`,
  `next`, `status`, `draft`, `reply`, `wait`, `hold`, `checkout`, `push`, `merge-base`, `session-next`,
  `session-wait`, `check`, and the change-session parts: `sessionStartOf`/`remoteSessionStartOf`
  (about lines 294-324), `CHECK_CRON` and the `devkit-roadmap-check:` prompt (about 344-351), the
  ticket block of `decide` that sets `run.tickets[a.change]` (about 1488-1504), `mintTicket`,
  `withTicket`, `ticketLabel`, `ENTRY_REFUSALS`, `entryDecision` (about 1335-1400),
  `changeSessionStopDecision` (`:1216`), `sessionNextCmd`/`sessionWaitCmd` (about 1920-1995) and
  `checkCmd` (`:2000`). `updateRun` (`:742`) takes its lock from `runLockPath(file)` with `LOCK =
  { stepMs: 100, waitMs: 3_000, staleMs: 60_000 }` (`:728`).
- `plugins/openspec/hooks/run-file.mjs` (118 lines): `emptyRun`, `readRun` (`:56`), `readUpfront` (the
  fields `tickets`, `occupied`, `queued`, `anyway`, `waits`, `cron`, `check`), `TICKET_FORM`, and
  `multi-roadmaps`' D-3: `runFilePath(cwd, roadmap = 'default')` (`:23-29`, `<common git
  dir>/devkit/roadmap-run.json` for the default roadmap, `roadmap-run-<name>.json` for a named one),
  `runLockPath(file)` (`:32`, the file's name with `.json` replaced by `.lock`), `runFiles(cwd)` (`:35-41`,
  the default run first, existing or not, then every existing named run file, sorted by name) and
  `runFileOfChange(cwd, id)` (`:47-53`, the first run file whose record names the change, over
  `RECORD_FIELDS`, `:43`; else the run of the roadmap that lists it; else the default's).
- `plugins/openspec/hooks/guard.mjs`: `roadmapRunOf` (`:1307`, the run detection, which reads
  `multi-roadmaps`' run line `devkit-roadmap: [<name> ][round <k> ]<number>|stop`), `isRoadmapName`
  (`:1520`, with the reserved words `NOT_A_NAME` of `:1517`), `ENTRY_SKILL`, `namesEntrySkill`,
  `skillEntry` (about 1450-1470), `START_LINE` (`:1260`), and the `lock` dispatcher that calls
  `changeSessionStopDecision` (`:1487`); `hooks.json` routes `PreToolUse` `Skill` to `guard.mjs skill`.
- `plugins/openspec/skills/devkit/SKILL.md` `## Roadmap` (lines 263-331): the "A session per change"
  part, the "Every change in this session" part and "The periodic check".
- `plugins/openspec/skills/devkit-session/SKILL.md`: the entry skill of a change session.
- The message table of `plugins/openspec/hooks/change-loop.mjs` (`roadmap-session-*`,
  `roadmap-waits-turn*`, `roadmap-check-*`, `session-held-*`, `roadmap-woken`, `roadmap-waits-refused`
  keys, in `en` and `pt-BR`), and `runFactsOf` (its `sessionMode` and `started` facts).

Constraints that shape the approach:

- The host's scheduled-tasks tool (`mcp__scheduled-tasks__create_scheduled_task`, `list_…`,
  `update_…`, `delete_…`, `run_…`) starts a session of the project on a schedule. Phase 1 showed
  (`proof/p0-delete.md`, `proof/p1-hooks.md`): a task runs on the owner's own computer, never on an
  SSH host; its session starts at the project root with the devkit plugin, its `SessionStart` hook,
  its skills and agents, and can run the loop script and hand a stage to an agent through the Agent
  tool; it has the Workflow tool and cannot start sessions; a task created on a turn the owner did
  not type runs in the default mode; and delete, pause and run need the owner's click in the app and
  are refused in auto and bypass mode, so no task removes itself unattended. Probe 2
  (`proof/p2-result.md`) showed the prompt's envelope, that a slash command in the prompt does not
  run, that agents and Workflows run only in the background and return by a completion notice, that
  an agent can hand an agent one level below, and that a run reads `succeeded` while a background
  command it started lives. Task 3.6 showed, in headless sessions with the real hook
  (`proof/p5-empty-tick.md`), that a blocked tick's prompt costs no model call and that a passing
  one's note reaches the model. Not shown yet on a real scheduled firing: that its prompt passes
  through `UserPromptSubmit`, what the app counts for a blocked firing, the note in a task's session,
  the hook's payload form, two runs at once, the cron, the notification tool and the session's model
  (task 6.1, after phases 4 and 5).
- The model of the empty-tick refusal is the genesi unstick gate
  (`~/.claude/plugins/cache/genesi/genesi/0.451.0/bin/genesi-unstick-gate.sh`, mode `prompt`): a
  `UserPromptSubmit` hook, first of its list, matches only the envelope `<scheduled-task
  name="genesi-unstick…">` at the start of the payload's `prompt` field (a `[{,]` before the key, so
  the same text escaped inside a human prompt never matches), exits 0 always, and prints
  `{"decision":"block","reason":…}` when nothing is offered. The task's prompt names its root on its
  first line (`genesi-root: <root>`), and the command it runs never asks the owner.
- `<name>` and `round <k>` are `multi-roadmaps`' (merged at `89bb20fd`): `/devkit roadmap [<name>]
  [round <k>] [<n> | stop]` is read by its `parseRoadmapArgs`, each roadmap's run has its own run file
  and lock, and the runs share one pool of machines while each run's `<n>` caps its own places
  (`multi-roadmaps` D-9). This change keeps that grammar and that file per roadmap, and keeps one
  scheduled task per project (coordinator's decision of 2026-11-28): every run file of a conducted
  run records that one task, the hook passes a firing when any run is ready, and a tick claims from
  the first ready run in `runFiles` order (D-2 to D-6).
- The CompozyOS verbs (`compozy-start`, `compozy-tick`, `compozy-state`) and `.compozy/` stay as they
  are (decision 11).

## Goals / Non-Goals

**Goals:**
- Phase 1's real runs, which settled the tick's prompt form and the review round's path before any
  code, and a phase-3 real run that measures a blocked firing with the real hook (D-1).
- One run file shape for a conducted run (D-2), one readiness rule shared by the hook and the tick
  (D-3), and every owner gate in one place (D-8).
- The removal of every ticket, entry, change-session and session-cron path (D-12), with each test
  that pins removed text a row of the test table (D-15).
- The machine's test capacity owned by the conductor: one whole suite at a time, the train first,
  capped gates and files, the caps in the run file and in every brief (D-25).

**Non-Goals:**
- Removing `decideRoadmap`, `next`, `wait`, `hold` and the legacy stop and hand-off rules for a run
  file that records no task: the tick reuses the decision core, and an old run file still exists on
  machines that ran `/devkit roadmap` before this change. A follow-up may remove what the tick does
  not call.
- A daemon, an SSH start, or a second schedule per run.

## Decisions

### D-1 Phase 1: the real runs and their decision points (AC-1)

Phase 1 ran on 2026-11-28 (`proof/p0-delete.md`, `proof/p1-hooks.md`, then probe 2,
`proof/p2-result.md`). Its first decision point, `proof/decision.md`, picked **stop and revise**;
this design is that revision, with probe 2's answers folded in as settled facts. What phase 1 found,
case by case:

| Case | Value | Source | What this design does with it |
|---|---|---|---|
| P-0: the session removes a task it created | false unattended: delete, pause and run need the owner's click in the app and are refused in auto and bypass mode; an SSH-host session creates nothing | `proof/p0-delete.md`, "What the host's tool descriptions state" | The task never removes itself: the run records its end, the hook blocks every later firing, and the owner list says once that the owner deletes the task with one click (D-5, D-6). A machine the app reaches as an SSH host holds no task and runs no conductor (D-13) |
| P-1: a scheduled session loads the plugin and its hooks fire | true for `SessionStart`, the skills, the agents and the loop script | `proof/p1-hooks.md`, `session_start_hook`, `loop_script`; `proof/p2-result.md`, `session_start_seen` | The tick runs the loop scripts in the task's session |
| P-2: the envelope of a task's prompt | probe 2, a firing read by the model: the host's notes, then `[SCHEDULED TASK - AUTOMATED FIRING OF A CONFIGURED PROMPT]` and a short preamble, then `<scheduled-task name="<taskId>" file="<path>/SKILL.md">` wrapping a host sentence and the stored prompt. A real scheduled firing (task 6.1, round 2, 28 firings on the owner's Mac): the hook's `prompt` and the transcript's first user message start with the tag, then the host sentence, an empty line and the stored prompt, and hold **no header line**; the bare stored prompt was never seen | `proof/p2-result.md`, `envelope`, `envelope_tag`; `proof/run-1.md`, "Payload form" and "Defect 1"; `proof/run-real-2/prompt-ticks.jsonl` | D-4's regex and D-11's run detection read the tag and the line `devkit-roadmap-tick: <root>` inside it, with no header asked for (D-26: `tickRootOf` asked for it and read no real firing); D-4 keeps both payload forms, the envelope and the bare first line, decided after 6.1 (D-4) |
| P-3: a slash command in a task's prompt runs as typed | false: it reaches the session as plain text inside the tag, and `devkit-openspec:devkit` is not model-invocable | `proof/p2-result.md`, `slash_command`, `slash_board: none` | Prompt form S-B, with no entry skill (below) |
| P-4a: an agent dispatches an agent one level below | true (the nested validator answered `VERDICT: PASS`) | `proof/p2-result.md`, `nested_agent` | Not used: the tick's own session hands each stage one level below it (D-7); no agent helper |
| P-4b: the Workflow tool in a task's session | true: it ran in the background and returned its result | `proof/p2-result.md`, `workflow_ran` | The review round takes the `workflow` path in a tick's session (D-7, task 4.1) |
| Foreground agents | none: the Agent tool has no foreground option in a task's session; a result comes by a completion notice (about 22 s for the probe's) | `proof/p2-result.md`, `nested_agent` | Every hand-off of a tick is in the background; the session ends its turn and each notice wakes it, so one drive spans several turns (D-7) |
| A stop hook while an agent runs | no devkit stop hook refused a turn that ended while the agent ran | `proof/p2-result.md`, `stop_hook_seen` | The tick's stop rule refuses only a turn's end with a live claim, no wait recorded and nothing of the claim in flight (D-11); its refusal is proved in task 6.1 |
| P-6: a run's status while a background command lives | the run read `succeeded` while the `sleep 600` it started still lived | `proof/p2-result.md`, `list_task_runs` | A run's status is no lock: overlap is guarded only by the run file's claims under its lock (D-2, D-6); task 6.1 records two runs at once |
| P-5: a blocked firing makes no model call | not measured | `proof/p1-hooks.md`, conclusions | Headless: task 3.6, with the real `tick-gate.mjs` in a scratch project (0 turns, 0 tokens, cost 0, `proof/p5-empty-tick.md`); on a scheduled firing: task 6.1 (the second decision point below) |
| P-7: the notification tool | not measured | none | Task 6.1; until then the push step looks the tool up and sends nothing when none is found (D-6) |
| The task keeps the creating session's permission mode | false: a task created on a turn the owner did not type runs in the default mode; the task is created on the owner's typed turn and its approvals live on the task; no permission prompt held either probe | `proof/p1-hooks.md`, "Host facts known before the probe"; `proof/p2-result.md`, consequences | `install-task` is given only on a typed `run` (D-5) |
| A task's session can start sessions | false (`mcp__ccd_session__start_session` absent) | `proof/p1-hooks.md`, `tools` | Nothing starts a session (decision 8) |

**The pick (coordinator's decision of 2026-11-28, `ADR 0044` decision 3).** The helper
is the tick's own session: it drives its claimed change through `change-loop.mjs` and hands each
stage to its role as an agent one level below it, as a lone `/devkit change` session does today, and
runs the review bench as the `review-change` Workflow (D-7). No agent sits between the tick's session
and the stage agents: no `plugins/openspec/agents/roadmap-helper.md`, no change-helper Workflow. In
this design "the helper" and "a helper in flight" name that drive of one claimed change by a tick's
session (a live claim); the verbs keep their names (`helper-next`, `helper-release`).

**Prompt form S-B (coordinator's decision on probe 2).** The tick's prompt carries no slash command
and no entry skill is added (the change removes `devkit-session` and adds no other). It is two lines:
`devkit-roadmap-tick: <root>`, then `Run the devkit roadmap tick as the devkit tick note of this
prompt says, and follow its output. With no note, change nothing and end the turn.` The note is the
tick hook's own output on a firing it lets through (D-4): it names the session id, the pack's live
paths (so a pack update never leaves a stale path in a task no session may edit) and the exact
`roadmap-loop.mjs tick` call, and points to the part "A tick" of the `devkit` skill, which the
session reads as a file. What coordination-locks needs: `roadmapRunOf` counts a session whose first
user message carries the scheduler's header, a `<scheduled-task name="devkit-roadmap-tick-…">` tag
and, inside it, the line `devkit-roadmap-tick: <root>` for this project's root, as a typed
`/devkit roadmap tick`; the run then starts with the `devkit-roadmap:` line `tick` prints, as for a
typed command (D-11). An owner who types `/devkit roadmap tick` gets the same tick through the skill.

**The second decision point: task 3.6 headless, task 6.1 on a scheduled firing.** A scheduled task
cannot be pointed at a scratch project (`create_scheduled_task` takes no working folder, and a task
runs in the project of the session that created it), and installing the hook in this repository's
settings is ruled out, so the decision point is split (`proof/decision.md`, "Phase 3 measurement and
the tick gate's footing"; `ADR 0044`):

- Task 3.6, before phase 4, is the headless half. It stops and revises (no later phase starts; the
  plan goes back to the planner, the readiness review and the owner's approval) when a headless block
  of the tick's prompt, bare or in the scheduler's envelope, shows a model call or tokens (decision 2
  fails), or a passing run's note does not reach the model (S-B then has no way to name the session
  and the paths). It ran on `avel` (`proof/p5-empty-tick.md`): three blocked runs at 0 turns, 0
  tokens and cost 0, the control run's note quoted by the model; no stop case held.
- Task 6.1, after phases 4 and 5 are built, is the scheduled half: whether a scheduled firing's prompt
  passes through `UserPromptSubmit`, whether the app counts a blocked firing as a model call, and
  whether the note reaches a task's session. Each is a stop-and-revise case found in phase 6: the
  plan goes back to the planner, the readiness review and the owner's approval with phases 4 and 5
  built. The cron, the notification tool, the session's model, two runs at once, a pause for a tool
  approval and the hook's payload form on a real firing are measured there too; none of them is a
  stop case. A refused `*/5 * * * *` is recorded with the shortest interval the host accepts in
  `proof/decision.md` and brought to the owner as a revision of AC-15 before the delivery.

**The residual risk, accepted and priced.** Until task 6.1, the block's cost and the note are
measured only headless, and phases 4 and 5 are built on that footing. If 6.1 hits its stop-and-revise
case, what the revision changes is decision 2's footing and D-4: the empty tick's refusal moves off
`UserPromptSubmit` (or decision 2 is reopened in the record, whose review trigger names this case),
and S-B's note gets another carrier. Until that revision lands, D-1's fallback holds: the prompt's
second line ends a session that got no note at once, so a firing the hook does not stop costs one
model call and takes no wrong step. The run file, the claims, the verbs of phase 2, the locks and the
removal of phase 5 do not depend on the hook's event and stay; the part "A tick" of the `devkit`
skill (task 4.2) is edited only where it names the note. The pessimistic estimate prices this case
(Implementation plan, Estimate).

### D-2 The run file of a conducted run

`plugins/openspec/hooks/run-file.mjs`. `emptyRun()` loses the six fields `ADR 0044`
decision 8 removes (`tickets`, `changeSessions`, `startedSessions`, `turn`, `cron`, `check`) and
gains:

```js
task: null,        // { id, cron, at } once the scheduled task is installed; null otherwise, and null again at the end
ended: null,       // { why: 'done' | 'stopped', at, task } once the run ended; `task` the id the owner deletes in the app
queue: [],         // the change ids of the run's roadmap lines, in file order, as `run` built them
claims: {},        // { <id>: { session, at, heartbeat } }: the tick session driving <id>
holds: {},         // { <id>: { kind, at, recheckAt, params } } the wait each item's drive ended at
ownerWaits: {},    // { <id> | '@train' | '@run': { gate, questions, request, summary, at, shown, pushedAt } } the lines for the owner
train: null,       // { claim: { session, at, heartbeat } | null, hold: { kind, at, recheckAt } | null } (D-21)
capacity: null,    // { suites: 1, gates, concurrency, at } the machine's test caps, recorded by `run` (D-25)
liveChecked: {},   // { <id>: { head, at } } the pull request head whose live documents' tests passed (D-25)
```

- `holds[id].kind` is one of `github`, `place`, `load`, `after`, `owner`, `blocked`, `delegated`,
  `archived`, `boarded`, `escalated`, `skipped`, `elsewhere` (D-18 to D-23). `recheckAt` (ISO time or null) is when the item is worth a new look without any local
  change: 10 minutes after `at` for `github`, 30 minutes for `after` and `elsewhere`, null for the others. `params`
  holds the gate (`owner`, `delegated`), the dependency (`after`) or the reason (`blocked`).
- `ownerWaits[id].gate` is one of `grill`, `mockup`, `approval`, `retro`, `review-round`,
  `pr-decision`, `merge`, `decision`, `budget`, `task-left`, the gates of `gate.*` in the message
  table (`gate.task-left` is new, D-9); `task-left` is written only under the key `@run` (D-6 rule 3);
  `questions` is a list of strings (the grill's), empty for the other gates; `shown` is the list of
  session ids that showed it; `pushedAt` is null until its push.
- `readRun` keeps an entry only when it is whole and of the right type, as `readUpfront` does today;
  a run file with `tickets`, `changeSessions`, `startedSessions`, `cron`, `check` or `turn` reads as
  if they were absent (the spec's "a run file written before the run had a task").
- The stale bound `CLAIM_STALE_MS = 2 * 60 * 60 * 1000` (two hours), exported. `DEVKIT_CLAIM_STALE_MS`
  (a whole number of milliseconds from 1000 up) overrides it, for the tests and the real-run proof of
  a takeover only; any other value is ignored. A claim is live while
  `Date.now() - Date.parse(heartbeat) < CLAIM_STALE_MS`; a heartbeat that does not parse is stale.
- ADR 0013 decision 4 lists the run file's fields, and `roadmap-loop-followups.test.mjs` "followups
  AC-3 run file" compares that list with the file's keys. A dated Note is added under ADR 0013's
  Decision: `Note (helper-conductor, <the date of the task>): ADR 0044 decisions 8 and
  13 remove the fields `tickets`, `changeSessions`, `startedSessions`, `turn`, `cron` and `check`,
  and add `task`, `ended`, `queue`, `claims`, `holds`, `ownerWaits`, `train`, `capacity` and `liveChecked`.` The test reads
  decision 4's list, removes the Note's removed fields and adds its added ones before it compares.
- `readRun` keeps `ended` only when `why` is `done` or `stopped` and `at` and `task` are strings, and
  the `@train` and `@run` keys of `ownerWaits` beside the change ids.
- `readRun` keeps a `liveChecked` entry only when its key is a change id and its `head` a 40-character
  lowercase hexadecimal string.
- `readRun` keeps `capacity` only when `suites` is 1 and `gates` and `concurrency` are whole numbers
  in D-25's ranges; any other value reads as `null`, and a `null` capacity is read as D-25's
  defaults wherever a cap is needed.

**One file per roadmap, one task per project.** Each roadmap's run keeps these fields in its own run
file, `runFilePath(cwd, <name>)` (`multi-roadmaps` D-3): `queue`, `claims`, `holds`, `ownerWaits`
(change ids and `@run`), `places`, `capacity`, `stopping` and `ended` are that run's. The project
keeps one scheduled task (the request's "one scheduled task of the project"): `task` in a run file
names that single task, and every run file of a run under way that records a task records the same
`{ id, cron, at }` (D-5). The delivery train is the clone's, not a roadmap's: `train` and
`ownerWaits['@train']` are read and written only in the default run file, `runFilePath(cwd)`, which
`runFiles` always lists first, whatever runs are under way (D-21). `RECORD_FIELDS` of `runFileOfChange`
(`run-file.mjs:84`) gains `claims`, `holds` and `ownerWaits`, and `records` (`:85`) also reads
`run.queue.includes(id)`, so every conductor verb that takes `--change <id>` finds the run file of its
change with `runFileOfChange`; the fields D-12 removes leave that list in phase 5 (task 5.1).

Writes go through the existing `updateRun` (`roadmap-loop.mjs:541`) and its lock, `runLockPath` of the
run file written (`roadmap-run.lock` beside the default's file, `roadmap-run-<name>.lock` beside a named
one; `LOCK = { stepMs: 100, waitMs: 3_000, staleMs: 60_000 }`, `roadmap-loop.mjs:527`): a claim, a
heartbeat, a hold, a release and an owner line are each one `updateRun` call on the run file of its
change, read and written under that file's lock, so two ticks claiming the last item of one run at
once leave one claim (the spec's "Two ticks at once"); a train claim is one `updateRun` on the default
run file. No write spans two run files under one lock: a step that touches two runs (`run`'s copy of the
task into a new run's file, D-5) is one `updateRun` per file.

### D-3 What is ready: `tickReady(run, facts, now)`

A pure function exported from `run-file.mjs`, the one rule the hook (D-4) and the `tick` verb (D-6)
share, judged on one run file at a time. `facts` is `{ archived: Set<id>, open: Set<id>, load, limit,
heldPlaces, train, trainOwnerWait, boarded }`, built by `localFacts(root, run, env)`, also exported from
`run-file.mjs`, which reads files with `node:fs` only and starts no process (no `git`, no `gh`), so the
hook and the tick build the same facts:

- **The common git directory**, `commonDirOf(root)`: `<root>/.git` a folder → that folder; a file
  `gitdir: <path>` → `<path>/commondir` resolved against `<path>` when that file exists, else
  `<path>`; anything unreadable → null. `localRunFilePath(root, roadmap = 'default')` mirrors
  `runFilePath(cwd, roadmap)` (`run-file.mjs:23-29`): `<commonDirOf(root)>/devkit/roadmap-run.json`
  for `default`, `<commonDirOf(root)>/devkit/roadmap-run-<name>.json` for a named roadmap, null with
  no common dir. `localRunFiles(root)` mirrors `runFiles(cwd)` (`run-file.mjs:35-41`) with `node:fs`
  only: `[{ name: 'default', file: localRunFilePath(root) }]` (always, existing or not), then one
  entry per file `roadmap-run-<name>.json` of that folder whose `<name>` passes `isRoadmapName`
  (`guard.mjs:1771`), sorted by name as `runFiles` sorts; an unreadable folder lists the default only;
  `[]` with no common dir. The three live in `plugins/openspec/hooks/guard.mjs`, which `run-file.mjs`
  (`run-file.mjs:8`) and `deliver-check.mjs` (`deliver-check.mjs:19`) already import, and `run-file.mjs`
  re-exports them, so `deliver-check.mjs` reads whether a run is conducted with no import cycle (D-25);
  until task 2.1, `commonDirOf`, a one-file `localRunFilePath(root)` (the default's file only) and the
  two functions below live in `tick-gate.mjs` as D-4's interim copy, and task 2.1 gives
  `localRunFilePath` its roadmap argument and adds `localRunFiles`. `runFilePath`, `runFiles` and
  `runFileOfChange` (`git rev-parse --git-common-dir`) stay for every other caller.
- `archived`: the ids `<id>` of the folders `openspec/changes/archive/<date>-<id>/` of the main
  checkout (the parent of the common dir when its name is `.git`, else `root`).
- `open`: the change folders `openspec/changes/<id>/` (not `archive`, change ids only) of the main
  checkout and of every linked worktree, a linked worktree being the parent folder of the path that
  `<common dir>/worktrees/<name>/gitdir` names, skipped when that path does not exist: the same list
  as `git worktree list --porcelain` minus prunable and bare entries (`listWorktrees`,
  `deliver-check.mjs:246`), which the tick keeps using for everything but these facts.
- `load` from `os.loadavg()[0] / os.cpus().length * 100`; `limit` from
  `limitOf(env.CLAUDE_PLUGIN_OPTION_LOAD_LIMIT)`, as `roadmap-loop.mjs:723` reads it. `limitOf` and
  `DEFAULT_LIMIT` move from `roadmap-loop.mjs:64-73` to `run-file.mjs`, and `roadmap-loop.mjs`
  re-exports `limitOf` as it re-exports `readRun` and `runFilePath` (`roadmap-loop.mjs:60`), so its
  importers are unchanged. Until task 2.1, D-4's interim copy in `tick-gate.mjs` holds its own
  `limitOf` and `DEFAULT_LIMIT` (the same lines, `roadmap-loop.mjs:62-71` at `6f03a57`) and imports
  nothing from `roadmap-loop.mjs`.
- `heldPlaces`: the count of the ids of `run.occupied` that are in `open`, for the run file judged:
  each run's `<n>` caps its own places over its own `occupied` (`multi-roadmaps` D-9). `run.occupied` is
  the record the place rule already writes: `sessionDecide`'s `placeDecision` (`roadmap-loop.mjs:1147-1155`)
  adds a change when it reaches a part of `LOAD_PARTS` (`build`, `after`, `:1083`: the implementation, a
  test stage, the evidence, the review) and deletes it when the change leaves those parts or is
  archived (`:1156`); `helper-next` keeps that rule (D-7). The count leaves out an id no longer open, as
  the prune of `roadmap-loop.mjs:1318` does, without writing. No stage header is read for it.
  `placeDecision` counts every `occupied` entry (`roadmap-loop.mjs:1101`) and `pruneRecords` (`:1315`)
  runs today only for `run.changeSessions` (`:1316`), which this change removes; so `tick` and
  `helper-next` prune `run.occupied` to the open ids, in the same `updateRun` and before
  `placeDecision`, the one place the rule lives (readiness finding of attempt 2). The hook's count and
  the tick's then agree.
- `train`, `trainOwnerWait` and `boarded`, the clone's train (D-2, D-21): `train` the default run
  file's `train` as D-2's type rules read it (null when that file is missing, broken or has none),
  `trainOwnerWait` whether the default run file's `ownerWaits` holds `@train`, and `boarded` whether any
  run file of `localRunFiles(root)` that records a `task` holds a `boarded` hold. Rules 2 and 4a below
  read these, never `run.train`, so every run file sees the same train.

It returns `{ ready: <id> | null, why }`:

1. `run.task` null → `{ ready: null, why: 'no-task' }`. This holds before the task is installed and
   after the run's end (D-6 rule 3), so every firing after the end is blocked before the model.
2. `run.stopping` with a live claim or a live `facts.train.claim` → `{ ready: null, why: 'stopping-busy' }`
   (the hook blocks: the drive in flight releases its claim itself); `run.stopping` with neither →
   `{ ready: null, why: 'stopping' }` (the hook passes, for the tick to record the end, D-6 rule 3).
3. Every id of `run.queue` in `archived`, or held `archived` or `skipped` → `{ ready: null, why:
   'done' }` (the hook passes).
4. Live claims ≥ `run.places` → `{ ready: null, why: 'helpers-full' }`.
5. The first id of `run.queue`, in order, not archived, with no live claim, whose hold is ready:
   - no hold, or `kind` `delegated` → ready;
   - `github` or `after` with `recheckAt <= now` → ready;
   - `place` with `heldPlaces < run.places` → ready; `load` with `load < limit` or the id in
     `run.anyway` → ready;
   - `owner` → ready only once `ownerWaits[id]` is gone (the typed session answered, D-8);
   - `escalated` → ready once its request has its answer file and `requirements.md` the item naming it (D-23);
   - `elsewhere` → ready at `recheckAt` (30 minutes), for the tick to read the claim on `origin` again;
   - `boarded` → never for the change itself; the train is ready instead (rule 4a);
   - `blocked` → never while the hold stands; the owner's answer to its line deletes it (D-7, D-8);
   - `archived`, `skipped` → never.
   4a. Before rule 5: `facts.boarded`, no live `facts.train.claim`, and `facts.train.hold` null, or
   `github` with `recheckAt <= now`, or `owner` with `facts.trainOwnerWait` false → `{ ready: '@train' }`
   (D-21).
   An item of the queue with no folder in any worktree and no hold is ready (it is to be opened, or
   fetched from its pushed branch, D-13), so the tick, which may use the network, decides.
6. None → `{ ready: null, why: 'nothing-ready' }`.

**Every run of the clone.** The hook and the `tick` verb judge each listed run file
(`localRunFiles(root)` for the hook, `runFiles(cwd)` for the verbs, the same list, D-15) with
`tickReady` and its own `localFacts`. The hook passes a firing when any listed run's result passes
(D-4) and blocks only when none does; the `tick` verb acts on the first run, in that list's order,
whose result it can act on (D-6). The default run file is always listed; a named one only once it
exists.

**The state listing reads every run file.** Since the merge of `origin/main` at `4bf1ba8`
(`state-listing-speed`), `change-loop.mjs`'s `listingIds(start, runs, { env, gh })` returns every
unfinished change and every id any run file names (`namedByRun`), each once, in id order; `stateEntries`
and `stateListing` pass it `runFiles(start)` read one by one, so a named run's changes are listed as the
default's are (tests `listingIds main side` and `listingIds roadmap side`,
`plugins/openspec/hooks/change-state-listing.test.mjs`). `namedByRun` reads `starting`, `inflight`,
`declared`, `startedSessions` and the `announced` waits; task 5.1 drops `startedSessions` from it with
the field (the two listing tests name their ids through `starting`, so they stay as they are, class K in D-15). The claims, holds
and lines of a conducted run name changes that are already unfinished, so the listing needs no new
source for them.
`tick`'s sweep
(D-18) reads one change through `changeState`, never the listing.

Input that cannot be used, one rule for each reader. A missing run file reads as no run:
`emptyRun()`, no task, rule 1 (`no-task`), for the hook (which then blocks unless another listed run
passes, D-4) as for the verbs. A run file that exists but does not parse to a JSON object (empty, not
JSON, JSON that is not an object, or unreadable) is `emptyRun()` for `readRun` (`run-file.mjs:56-59`), so
for the `tick` verb and the other verbs it is `no-task` too; the hook does not use `readRun` for that case: it keeps its own read and
parse of the file and prints nothing for it (D-4), calling `tickReady` only for a missing file or one
that parses. A queue id that is not a change id is skipped.

### D-4 The tick's prompt hook: `plugins/openspec/hooks/tick-gate.mjs` (AC-3)

`hooks.json` gains, first in a new `UserPromptSubmit` list:
`{ "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}/hooks/tick-gate.mjs\"", "timeout": 10 }`.

- It reads stdin (at most 64 KiB) and tests the raw text first, with no import, for the envelope
  probe 2 recorded (`proof/p2-result.md`, `envelope`, `envelope_tag`): the payload's `prompt` field,
  anchored on `[{,]\s*"prompt"\s*:\s*"` as genesi's is, holds the tag `<scheduled-task
  name="devkit-roadmap-tick-<slug>-<hash>"` (D-5's task id for that `<root>`), and after
  it, at the start of a line, `devkit-roadmap-tick: <root>` with that same root (the raw match takes
  `<root>` from that line and computes D-5's task id from it with `node:crypto`; once it matched, and
  after the dynamic `import()` below, `findRoot(payload.cwd)` must be that root). Probe 2 read the
  envelope as the model sees the first message; whether the hook's payload holds the tag or only the
  stored prompt is not known, so the regex also accepts a `prompt` whose first line is exactly
  `devkit-roadmap-tick: <root>`. Task 3.6's headless runs gave the hook both forms and it matched
  both (`proof/p5-empty-tick.md`); a real scheduled firing's payload is first logged in task 6.1. So
  phases 2 to 5 build and test the regex with both forms, the envelope tag and the bare first line,
  and task 6.1 drops the form a scheduled firing does not show, with its test case of
  `tick-gate.test.mjs`, in the same commit (both stay when both are seen). The test fixtures copy
  probe 2's text.
  **Decided after task 6.1's real run** (`proof/run-1.md`, "Payload form"): the payload of each of
  the 28 firings was the envelope, the tag first with no header (`proof/run-real-2/prompt-ticks.jsonl`);
  the bare form was never seen. Both forms stay, and no regex commit drops one: the bare-first-line
  case is one alternative of the match and its process cases, it matches only a first line naming
  this project's root, which then still needs a run file that says something is ready, and it keeps
  the hook working if the host ever passes the stored prompt alone (as `claude -p` with the stored
  prompt did in task 3.6). `proof/decision.md` records it (task 7.7), which is 6.1's regex part. The
  fixtures gain the real firing's text beside probe 2's (D-26).
- Anything else, a payload that does not parse, a project that has not opted in, or a root that does
  not match: exit 0, print nothing.
- For the envelope, the hook reads every run file of `localRunFiles(root)` itself, with `node:fs`, in
  that order (an empty list, no common dir → print nothing): a file that does not exist (`ENOENT`,
  the default's before any run, or a named one removed since the listing) reads as no run,
  `emptyRun()`, so `tickReady` gives `no-task` for it (D-3); a file that exists but cannot be read or
  does not parse to a JSON object (empty, not JSON, JSON that is not an object) prints nothing for the
  whole firing, fail open, and the tick decides. For each missing file or one that parses it goes on:
  `readRun(<that file>)` for the fields D-2 keeps (a file removed between the two reads reads as
  missing), then `localFacts(root, run, process.env)` and `tickReady` of D-3. This split is the hook's
  own and stays after task 2.1; `readRun`'s `emptyRun()` for a broken file is the rule of the `tick`
  verb and the other verbs only. A run passes when its `ready` is not null or its `why` is `done` or
  `stopping`. When any listed run passes: exit 0 and print the tick's note (below), once. When none
  does (each `no-task`, `stopping-busy`, `helpers-full` or `nothing-ready`): print
  `{"decision":"block","reason":"devkit roadmap: nothing is ready (<why>)"}`, `<why>` the first listed
  run's whose `why` is not `no-task` (else `no-task`), and exit 0; when every listed run gives `no-task`
  and one of them records `ended`, the reason reads `devkit roadmap: the run is over; delete its
  scheduled task in the app`.
- **The tick's note** (prompt form S-B, D-1): on a firing it lets through, the hook prints
  `{"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","additionalContext":"<note>"}}`, the
  note being, in English: `devkit tick note: session <payload.session_id>. Run: node
  "<CLAUDE_PLUGIN_ROOT>/hooks/roadmap-loop.mjs" tick --session <payload.session_id> --lang <l>
  --load-limit <x> --machines '<m>'. Then read the part "A tick" of
  <CLAUDE_PLUGIN_ROOT>/skills/devkit/SKILL.md and carry out the tick's output as it says; never ask
  anything.`, where `<l>`, `<x>` and `<m>` are the pack's settings as the hook's process receives
  them (`CLAUDE_PLUGIN_OPTION_LANGUAGE`, `CLAUDE_PLUGIN_OPTION_LOAD_LIMIT`,
  `CLAUDE_PLUGIN_OPTION_MACHINES`, each as `roadmap-loop.mjs:723` reads the load limit; an unset one
  is left out of the call, and the script takes its default, which the note's second line then names
  with where to set it, D-30). The note is built from the hook's own
  `CLAUDE_PLUGIN_ROOT`, so it names the installed pack version at each firing. Every prompt that is
  not the envelope still gets no output.
- Its imports: Node built-ins at the top; `guard.mjs` (`findRoot`, `optedIn`) and `run-file.mjs`
  (`readRun`, `localRunFiles`, `localRunFilePath`, `localFacts`, `tickReady`, and with them `limitOf`, which
  `localFacts` calls inside `run-file.mjs` since task 2.1) by a dynamic `import()` only once the raw
  text matched, so any other prompt loads nothing. The dynamic `import()` is awaited on the hook's
  main path, which is asynchronous (the module's top-level `await`); the synchronous functions
  (`commonDirOf`, `localFacts`, `tickReady`) never import, so whatever they call is in their own
  module. `run-file.mjs` imports `change-loop.mjs`
  (`run-file.mjs:9`), and through it that module's imports (`flow-check.mjs`, `deliver-check.mjs`,
  `compozy-driver.mjs` and the others of `change-loop.mjs:43-52`); `change-loop.mjs` "runs nothing
  when imported" (`change-loop.mjs:6`), and no function of D-3 that the hook calls starts a process.
  The hook never runs `git`, `gh` or a model: with a `PATH` whose `git` and `gh` exit 1, the
  envelope with nothing ready still blocks (task 3.1). With `DEVKIT_HOOK_LOG` set it appends one JSON
  line `{ at, mode: 'prompt', session, change: null, decision: 'block'|'allow', why }` (the spec's "A
  recorded tick").
- **The interim copy (task 2.17, the coordinator's add-only order, done before `multi-roadmaps`
  merged).** `tick-gate.mjs` itself holds and exports `commonDirOf`, a one-file
  `localRunFilePath(root)` (the default's `roadmap-run.json` only, `tick-gate.mjs:97-99`), `localFacts`
  and `tickReady` with D-3's rules of one run file. Since `localFacts` and `tickReady` are synchronous,
  the copy also holds its own unexported minimal copies of what they call: `limitOf` and
  `DEFAULT_LIMIT` (the same lines as `roadmap-loop.mjs:62-71` at `6f03a57`, `:64-73` since the merge),
  `isChangeId` (the same line as `guard.mjs:1503` at `6f03a57`, `:1868` at phase 3) and
  `CLAIM_STALE_MS` with its `DEVKIT_CLAIM_STALE_MS` override (D-2); it imports nothing from
  `roadmap-loop.mjs` or `run-file.mjs`, and `findRoot` and `optedIn` come from `guard.mjs` only by
  the dynamic `import()` on the main path, as above. It reads the run file with the split above (a
  missing file is no run and blocks; a file that exists but does not parse to a JSON object prints
  nothing) and, in place of `readRun`, builds the run from the parsed object with D-2's type rules
  for the fields D-3 reads, so the hook and its tests exist with no edit of `guard.mjs`,
  `run-file.mjs` or `roadmap-loop.mjs`. Task 2.1 (not 2.15) moves `commonDirOf` and
  `localRunFilePath` to `guard.mjs`, gives `localRunFilePath` its `roadmap` argument and adds
  `localRunFiles` there (D-3), moves `localFacts` (with D-3's `train`, `trainOwnerWait` and `boarded`)
  and `tickReady` (rules 2 and 4a reading those facts) to `run-file.mjs`, and deletes the copy in the
  same commit, with its minimal copies of `limitOf`, `DEFAULT_LIMIT`, `isChangeId` and
  `CLAIM_STALE_MS` and its building of the run, so one copy exists at every commit after 2.1; the hook
  then gets them and `readRun` by the dynamic `import()` above (`limitOf` with `run-file.mjs`), keeps
  its own read and parse of each listed file before it calls `readRun`, and reads every run file of
  `localRunFiles` as the bullet above says. The unit cases of `tick-gate.test.mjs` change their import
  line, and the cases whose run file sets `train` move it to the default run file's `train` read
  through `localFacts`; 2.1 adds the cases of a named run file. The
  conductor test (Assumptions) checks `commonDirOf` against `git rev-parse --git-common-dir` in
  either home.

### D-5 The typed command and the scheduled task (AC-2, AC-9)

- Task id: `devkit-roadmap-tick-<basename of root, lowercased, outside [a-z0-9-] made `-`, cut to 24>-<first
  8 hex of sha256(root)>`. Cron: `*/5 * * * *` (`ADR 0044` decision 1, AC-15), unless
  task 6.1 shows the host refuses it: then the shortest interval it accepts, recorded in
  `decision.md` and brought to the owner as a revision of AC-15 before the delivery. Phases 2 to 5
  build and test `*/5 * * * *`; a revision changes only this constant and the texts that state it.
  `notifyOnCompletion: false`.
- Prompt, exactly two lines (S-B, D-1): `devkit-roadmap-tick: <root>`, then `Run the devkit roadmap
  tick as the devkit tick note of this prompt says, and follow its output. With no note, change
  nothing and end the turn.` It names no path and no version, so a pack update needs no change to
  the task.
- The task is created only on the owner's typed turn, so that it keeps the session's permission mode
  and its tool approvals are stored on the task (`proof/p1-hooks.md`, host fact 2): `install-task` is
  printed only by `run` (the verb behind a typed `/devkit roadmap [<name>] [round <k>] [<n>]`), never by `tick`, `next` or
  a firing; the skill carries it out in the same turn, before the turn's end, and never on a
  continuation or a task notification.
- `roadmap-loop.mjs run --test-gates <g> --test-concurrency <c>` (no `--change-sessions`, no
  `--cron`; both flags are now unknown options) reads the owner's words on standard input with
  `multi-roadmaps`' `parseRoadmapArgs` (`roadmap-loop.mjs:89`, `[<name>] [round <k>] [<n> | stop]`) and
  writes the run file of that roadmap, `runFilePath(start, <name>)` (`multi-roadmaps` D-3, D-4): it
  records `places`, `queue` (from `classifyLines` of that roadmap: the unticked, unarchived lines, in
  file order, kept to round `<k>`'s lines when the words name a round, as `collectRoadmap` keeps them,
  `multi-roadmaps` D-7; a typed `run` writes the queue anew, never appends to it), `session` and
  `capacity` (D-25), every typed `run` writing `capacity` again from the settings, as it writes
  `places`, and clears `ended` and the `@run` line of that run's file when it ended. `OUTLIVES`
  (`change-loop.mjs:881`, the fields a typed `run` from another session keeps, `roadmap-loop.mjs:1198`)
  gains `task`, `queue`, `claims`, `holds`, `ownerWaits`, `train` and `capacity`, so a run typed again
  from another session keeps its task, its claims and its lines. It prints the run line
  `multi-roadmaps` prints (`devkit-roadmap: [<name> ][round <k> ]<n>`) then the decision JSON with one
  action: `{ kind: 'install-task', input: { taskId, title, description, cronExpression, prompt,
  notifyOnCompletion } }` when no run file of `runFiles(start)` records a task, else none. When another
  run file records the project's task and this one does not, `run` copies that `task` into this run's
  file (one `updateRun` on this file, D-2), so every run under way names the one task and no second
  task is created. `--after task=installed:<id>` or `--after task=exists:<id>` (a new key of `run`'s
  `--after`) records `task: { id, cron, at }` in the run file of the words' roadmap; `--after
  task=refused` records nothing and prints the reply `roadmap-no-task`.
- `tick` is a reserved word of `/devkit roadmap`, beside `stop`: `NOT_A_NAME` (`guard.mjs:1740`) gains
  `tick`, so `isRoadmapName('tick')` is false, a file `openspec/roadmaps/tick.md` is listed invalid
  (`{ why: 'name' }`, `multi-roadmaps` D-1) and `/devkit roadmap tick` always means the tick (D-6,
  D-9).
- The skill (D-9): before `run`, load the host's tools with `ToolSearch`
  (`select:mcp__scheduled-tasks__list_scheduled_tasks,mcp__scheduled-tasks__create_scheduled_task`);
  when none loads, run `roadmap-loop.mjs reply roadmap-no-scheduler`, say it, end the turn (nothing is
  written). For `install-task`: `list_scheduled_tasks`; a task with the action's `taskId` (the task
  a finished run left, which the owner did not delete yet, included) → `--after task=exists:<id>`,
  so a run typed again after its end reuses that task and creates no second one; else
  `create_scheduled_task` with `input` exactly → `--after task=installed:<id>`, or `task=refused` on
  an error (an SSH-host session's refusal, `proof/p0-delete.md`, included).
- No session of the conductor calls `delete_scheduled_task`, `update_scheduled_task` or
  `run_scheduled_task`: the host takes them only with the owner's click and refuses them in auto and
  bypass mode (`proof/p0-delete.md`). There is no `delete-task` action and no `--after task=deleted`.
- `stop`: `run` with `[<name>] stop` sets `stopping` in that roadmap's run file only. With no live
  claim and no live train claim (the default run file's `train.claim`, D-2) it records
  the end at once, as D-6 rule 3 does (`why: 'stopped'`), and prints the reply `roadmap-ended-stopped`
  and the `@run` line's words, which the typed session says and marks shown (`owner-waits --session`),
  so the owner reads them once, in that session. With a claim live it prints the stopping reply; the
  hook then blocks the firings (`stopping-busy`) until the drive in flight releases its claim, and
  the next firing's tick records the end (D-6 rule 3), even when the typed session closed.

### D-6 The tick: `roadmap-loop.mjs tick --session <id>` (AC-4, AC-5, AC-9, AC-11)

Reached from a firing through the hook's note (D-4), whose call the session runs, or from the
owner's typed `/devkit roadmap tick` through the `devkit` skill (D-9). One tick serves every run of the
clone: it reads the run files of `runFiles(cwd)` (the default first, then the named ones by name) and
acts on one run, the run of the rule below that matched first, taking the runs in that order within
each rule. It prints that run's line in `multi-roadmaps`' form, `devkit-roadmap: <places>` for the
default run and `devkit-roadmap: <name> <places>` for a named one (the default's for rule 1 and for a
train claim), so `roadmapRunOf` records the tick's session on the run whose claim it holds and the
locks read that run's file (`multi-roadmaps` D-10), then one JSON:

1. No run file of `runFiles` records a `task` → `{ end: { reply: 'roadmap-no-run' } }`, nothing written
   (after the last run's end the hook blocks the firing before this point; an owner who types
   `/devkit roadmap tick` gets the reply).
2. A hold of kind `delegated` whose item has no live claim → `{ action: { kind: 'record-delegated',
   change, gate, quote, line, who } }`: this tick's session records it (D-8), calls `tick-recorded
   --change <id> --gate <g>`, which clears the hold, and runs `tick` again. This sweep is the only
   place a tick writes a gate file or an answer: never in the drive that reached the gate
   (`ADR 0044` decision 3), so a drive that ends at a delegated gate ends there, and
   a later tick records it. Since D-28, rule 2 hands each delegated hold once (its `params.handedAt`)
   until the run gets a claim; a handed hold is passed over, the claim loop of rule 4 never claims a
   delegated item, a claim clears the marks of its run file, and rule 4b hands a handed hold again
   when nothing could be claimed.
3. The end, for the first run whose `tickReady` says `done`, or `stopping` (no live claim left): in
   one `updateRun` of that run's file, `ended = { why: 'done' | 'stopped', at: now, task:
   run.task.id }`, `task = null`, `stopping` cleared, and, only when no other run file of `runFiles`
   still records a task, the line `ownerWaits['@run'] = { gate: 'task-left', questions: [<task id>],
   request: null, at: now, shown: [], pushedAt: null }`; it prints `{ end: { reply:
   'roadmap-ended-done' | 'roadmap-ended-stopped', task: <id> } }`, with `task` only when it wrote the
   `@run` line. A run that ends while another run still records the task writes no `@run` line: the
   one task keeps firing for the other run. Another run that ended at the same time is ended by the
   next firing. No call removes, pauses or runs the task (D-5): from then on rule 1 of D-3 holds for
   that run file, and once no run file records the task the hook blocks every later firing before
   the model. The `@run` line is the one place the owner reads, once, that the task is to be deleted
   with one click in the app (`roadmap-task-left`, D-9): the typed session's watch shows it and marks it shown, the push
   sends it once (D-8), and `/devkit status` lists it under the owner's block until a typed
   `/devkit roadmap` starts a run again (D-5) or the owner says the task is deleted (`answered
   --change @run --gate task-left`). `stopping-busy` → nothing to claim, `{ end: null }` (the hook
   blocks those firings, so they cost no model call). A `stopping` run is bounded: the drive in
   flight releases its claim at its next `helper-next` (D-7), and a drive that died leaves a claim
   stale after `CLAIM_STALE_MS`, after which the next firing passes the hook and its tick records the
   end.
4. Otherwise, for each run with a task in `runFiles` order until one gives a claim, the decision core
   runs as `next` does for that run (`collectRoadmap` with the run's roadmap and no round, its lines
   kept to `run.queue`; `decideRoadmap` over the facts, with its fetch of the base, `fresh-base` rule),
   and the tick takes the first item of that `run.queue`, in order, that `tickReady` would accept and
   whose decided action is not a wait; a train ready by rule 4a is claimed first, in the default run
   file (D-21). Under that run file's `updateRun` it prunes
   `run.occupied` to the open ids (D-3), re-reads the run file, checks that item still has no live
   claim and that live claims are below `places`, and writes `claims[id] = { session, at: now,
   heartbeat: now }` and deletes `holds[id]`. It prints `{ claim: { change, root } }`: `root` the
   change's worktree (or the main checkout when the change is not open yet).
5. Nothing claimable in any run → `{ claim: null, why }`, `why` the first run's with a task.

On a claim, the tick's session drives the claimed change itself (D-7), over as many turns as its
background hand-offs need: it starts no helper agent and no session. When the drive ends, it runs
the pushes of new owner lines (D-8) and ends its turn; a delegated gate the drive reached waits for a
later tick's rule 2. Two firings at once are told apart only by the claims: a run's status reads
`succeeded` while its session still waits for a notice (`proof/p2-result.md`), so the next firing's
tick may start while a drive goes on, and its claim under `updateRun` skips the claimed item.

### D-7 The helper is the tick's own session: `roadmap-loop.mjs helper-next` (AC-4 to AC-6, AC-11)

`helper-next --change <id> --session <tick session> [--after <key>]` replaces `session-next`: the
same reading of `change-loop.mjs next` for the change in its worktree, the same place, load and
dependency holds (`held` with `why` `place`, `load`, `after`), the same `merge-base` step before the
first plan file, the same budget end; minus the ticket, the session title and the session-model
switch. It reads and writes the run file of its change, `runFileOfChange(cwd, id)` (D-2), as do
`owner-wait`, `helper-release`, `request`, `answer`, `answered`, `pushed`, `tick-recorded`,
`record-delegated`, `precheck`, `skip` and `siblings` for their `--change <id>`. Every call renews
`claims[id].heartbeat` and prunes that run's `occupied` to the open ids before `placeDecision` (D-3). It prints `devkit-run: <id>` and the action, or, when the action is a wait or
an end, records it and releases the claim in one `updateRun`:

| Action from the change loop | Recorded | Printed |
|---|---|---|
| `held` place / load / after | `holds[id] = { kind: 'place'|'load'|'after', … }` | `{ kind: 'end', state: 'running', why }` |
| end `waiting-on-github` | `holds[id] = { kind: 'github', recheckAt: now + 10 min }` | `{ kind: 'end', state: 'waiting-on-github' }` |
| end `waiting-for-owner` at a gate the standing answers delegate (D-8) | `holds[id] = { kind: 'delegated', params: { gate, quote, line, who } }` | `{ kind: 'end', delegated: { … } }` |
| end `waiting-for-owner` at any other gate | `ownerWaits[id] = { gate, questions: [], … }`, `holds[id] = { kind: 'owner' }` | `{ kind: 'end', state: 'waiting-for-owner', gate }` |
| end `blocked` | `holds[id] = { kind: 'blocked', params: { why } }` and `ownerWaits[id] = { gate: 'decision', questions: [<why>], … }` | `{ kind: 'end', state: 'blocked', why }` |
| end `archived` | `holds[id] = { kind: 'archived' }`; no owner line | `{ kind: 'end', state: 'archived' }` |
| `run.stopping` set, before any new action | no hold | `{ kind: 'end', state: 'stopping' }` |
| `grill` | nothing | the action, with `standing` (D-8's parse) and `conducted: true` |
| any other stage or step | nothing | the action, unchanged but for the dropped `sessionTitle` and, on an `agent` action, D-25's cap sentence appended to its `brief` |

A `blocked` end needs the owner (AC-7: "anything not delegated"), so it is a line like any gate's:
gate `decision` (the message table's `gate.decision`, "a decision only you can take"), its one
question the end's `why` with the loop's reply for it, shown in the typed session and pushed once
(D-8). The owner's answer there is the owner's own turn: the typed session carries out what the owner
says (remove a taken branch, retry, drop the item from the roadmap) and runs `answered --change <id>
--gate decision`, which deletes the line and the `blocked` hold; the next tick claims the item and
`helper-next` reads its files again (a cause left in place gives a new `blocked` end and a new line).
An `archived` end writes no line and no push: the tick's reply names it, `/devkit status` lists it,
and once every queued item is archived or held `archived` the tick ends the run (D-6 rule 3).

Two rules of phase 7 come before this table. An id `open` refuses as a change name ends `blocked`
`cannot-open` with the `name-invalid` reply and its claim released, at `precheck` or at the first
`helper-next` (D-27). And `helper-next` fetches the base and counts a change as open or done from
every checkout and from the fetched `origin/<base>` before it decides an opening (D-29).

`owner-wait --change <id> --gate grill --question <q>...` (repeatable) is the grill's exit for the
questions nothing settles: it writes the owner line with those questions and the `owner` hold, and
releases the claim. `helper-release --change <id>` releases a claim with no hold: the stop lock names
it (D-11) for a drive that cannot go on (its worktree unreadable, the loop exiting 3).

**The drive.** There is no helper agent (`proof/decision.md`, "Pick"; `ADR 0044`
decision 3). The tick's session carries out the loop of `## Loop` item 2 of the devkit skill for its
one claimed change, as a lone `/devkit change` session does, with these differences, written into
the "A tick" part of the skill (D-9):

- Every `next` is `helper-next`; a stage action is handed to its role with the Agent tool, the
  action's `brief` as the prompt and the action's model with any `[1m]` dropped (D-14), one level
  below the tick's session. No agent it hands dispatches the stage further for it.
- Every hand-off is in the background: a task's session has no foreground Agent call, and the
  agent's result comes as a completion notice (`proof/p2-result.md`, `nested_agent`). After a
  hand-off the session ends its turn; the notice wakes it, and it calls `helper-next --after <key>`
  as the Loop says. One drive therefore spans several turns of the same session, and the claim's
  heartbeat is renewed at each `helper-next` call.
- The grill runs in the tick's session through the requirements-grill skill's conducted branch
  (D-9): the triage agent, then the standing answers, each answer with its source, and `owner-wait`
  for the rest.
- The review round runs in the tick's session as `review-change` says (the `review` step of
  `ship-change`): on the `workflow` path, `plugins/core/skills/review-change/scripts/review-round.workflow.js`
  (probe 2's step 4 ran the Workflow in a task's session, in the background), so `review-change`'s
  "Which path runs" counts the turn a conducted run's scheduled prompt began (task 4.1); on the
  `agents` path whenever the skill's own rows send it there (the tool refuses, the result is invalid,
  the round is lost). The
  reviewers' files are written by their own agent types, as ADR 0008 decision 4 keeps.
- The session steps the loop gives (the commits and pushes of the delivery, `merge-base`, the
  answer of a review thread) are the tick's session's own, as for a lone change. A step that needs
  the owner is never attempted: the loop gives it as an end, which `helper-next` turns into a line.
- It never calls AskUserQuestion (D-10), starts no session, writes no gate file (`approval.md`, a
  retro answer) and no request answer, and writes no product code. A gate the standing answers
  delegate ends the drive with its `delegated` hold; a later tick's sweep records it (D-6 rule 2).
- Every test command it runs itself goes through `test-run` as D-25 says, and the cap sentence of
  D-25 is on every brief it hands.
- Its drive ends at the `end` of `helper-next` (a `stopping` end included).

### D-8 The owner's one place: lines, the typed session, the push, the delegations (AC-6 to AC-8)

- **The standing answers**, `plugins/openspec/hooks/standing-answers.mjs`, `readStandingAnswers(root)
  → { answers: [{ line, topic, text }], delegations: { <gate>: { line, who, quote } } }`. The file is
  `openspec/standing-answers.md`, read from the main checkout; the conductor never writes it (the guard
  refuses a write to it by any session but the owner's typed edit: `classify` gains it as an
  owner-only path, refused to subagents and to a tick's session). Grammar: lines of the form
  `- <topic>: <text>` under `## Answers`; lines of the form `- <gate>: delegated to <who>: "<quote>"`
  under `## Delegations`, where `<gate>` is a gate id of D-2 (`grill` delegates the grill's
  conservative reading). Headings other than those two end a section. A line inside a fenced block
  (` ``` ` or `~~~`) is ignored, and an unclosed fence ignores every line after it. Missing file, empty
  file, unreadable file → no answers, no delegations. A delegation line with no quote or an unknown
  gate is ignored.
- **A line for the owner** is written only by `helper-next` and `owner-wait` (D-7), by `train-end`
  (D-21), and by the end of the last run that records the task (`@run`, D-6 rule 3). `owner-waits
  [--session <id>]` prints the lines of every run file of `runFiles` as JSON, the runs in that order
  and each run's lines in its queue's order (`@train` first, from the default run file; `@run` last),
  each with its `roadmap`, the message of `roadmap-gate` and its questions; with `--session` it adds
  the id to each line's `shown`. `answered` and `pushed` take `--change @run` with `--roadmap <name>`
  (absent: `default`) for the run file that holds that line, and `--change @train` for the default
  run file.
- **The typed session** (D-9): after `run`, it starts `roadmap-loop.mjs owner-watch --session
  ${CLAUDE_SESSION_ID}` with the Bash tool's background option: a loop that every 60 seconds reads
  every run file of `runFiles` and exits 0 when a line exists in any of them whose `shown` lacks that
  session, or when no run file records a task.
  The session then runs `owner-waits --session …`, shows the lines, asks the head line (roadmap order)
  as the owner's gate, one change at a time, and records the owner's own answer as `## Owner gates`
  of the skill says for that gate (the `ship-change` row of the gate, the grill answers into
  `requirements.md`), then `answered --change <id> --gate <g>`, which deletes `ownerWaits[id]` and
  `holds[id]`; it starts the watch again. The `@run` line asks nothing: the session says its words
  once (`roadmap-task-left`) and the watch ends, since no run file records the task. The watch is
  recorded in `waits` with kind `watch`, in the run file of the typed session's run.
- **The push**: at the drive's end (D-6) and after a tick that recorded the run's end, the tick's
  session runs `owner-waits` and, for each line whose `pushedAt` is null, looks up the host's
  notification tool (`select:PushNotification`, else the query `notification`, the lookup task 6.1
  runs); when it finds one, it sends one notification (`<id>: <gate phrase>`) and runs
  `pushed --change <id> --gate <g>`, which sets `pushedAt`. A line is pushed once. When it finds none,
  it sends nothing and `pushedAt` stays null, so the line is still on the owner list. Phases 2 to 5
  build the `pushed` verb, `pushedAt` and this lookup; task 6.1 records which tool the host has, and a
  tool the lookup does not find is a revision of this step recorded in `decision.md`.
- **A delegated gate** is recorded by a tick's session in its sweep (`record-delegated`, D-6 rule 2),
  never in the drive that reached it and never by a stage agent: for `approval`, the `ship-change` row `stop-plan-approval` with the owner's words replaced
  by `delegated to <who> in openspec/standing-answers.md:<line>: "<quote>"`; for `retro`, the
  `stop-retro-answers` row the same way; for the other gates, the reply the skill's `## Owner gates`
  names with the same words. A gate with no delegation is never recorded by a tick (the hook rule of
  D-11 refuses an `approval.md` or `retro.md` answer written by a tick's session with no
  `record-delegated` action for that change and gate in its transcript).

### D-9 The texts: the devkit skill, the grill, the rule

- `plugins/openspec/skills/devkit/SKILL.md` `## Roadmap` is rewritten as three parts: "The typed
  command" (D-5's tool loading and `install-task`, the owner watch and the lines of D-8, `stop`, the
  start-anyway, the `@run` line said once after the end), "A tick" (run `tick` as the hook's note
  or the typed `/devkit roadmap tick` gives it; carry out `record-delegated` in the sweep and run
  `tick` again; on an end, the pushes and end the turn; on a claim, drive the change as D-7's "The
  drive" says, every hand-off in the background, ending the turn after each and going on at its
  notice, then the pushes; never ask the owner, never call AskUserQuestion, never write a gate file
  but in the sweep, never call `delete_scheduled_task`, `update_scheduled_task` or
  `run_scheduled_task`; every test command through `test-run`, D-25), and "What stays" (the places,
  the load, the machines, and the test caps with their two settings). A tick's session reads "A
  tick" as a file, at the path the hook's note names: the skill stays not model-invocable and no
  entry skill is added (D-1). "A tick" is written so it reads whole on its own, with every path
  given relative to the note's pack root. The settings list at the skill's top gains `test_gates` and
  `test_concurrency` beside `load_limit`, and `run`'s call carries `--test-gates` and
  `--test-concurrency` (D-25). "A session per change", "Every change in this session" and "The
  periodic check" are deleted, and so is item 1a of `## Loop`, the `session-next` mention of the grill
  item, and the `Never` items about change sessions, the session-start tool and the periodic check;
  the `Never` item about crons becomes: "Create a cron or any scheduled wake-up, except the one
  scheduled task of a roadmap run that `roadmap-loop.mjs run` asks for on the owner's typed
  `/devkit roadmap`; never delete, pause or run a task: at the run's end the owner deletes it in the
  app." The frontmatter's `argument-hint` (`SKILL.md:4`, `roadmap [<name>] [round <k>] [<n> | stop]`
  since `multi-roadmaps`) reads `roadmap [<name>] [round <k>] [<n> | stop] | roadmap tick`,
  `multi-roadmaps`' words with the tick.
- `plugins/core/skills/review-change/SKILL.md`, "Which path runs" (`:77`; probe 2's step 4 ran the
  Workflow, D-1): the condition "the current turn began with the owner's own typed message
  (not ... a scheduled prompt)" gains "or with the scheduled prompt of a conducted `/devkit roadmap`
  run (its first line `devkit-roadmap-tick: <root>`), in that run's tick session"; the skill's
  `Never` item "Use the Workflow tool for anything but this round" stays as written.
- `plugins/core/skills/requirements-grill/SKILL.md` gains, at the end of step 2b, "### 2c. A
  conducted grill": when the action carries `conducted: true`, the questions the triage leaves go to
  the action's `standing.answers` (each answer quoted with `openspec/standing-answers.md:<line>` as
  its source), then, when `standing.delegations.grill` exists, are answered by the most conservative
  reading of the request with that line as the source, else are passed to `owner-wait` and the grill
  ends; no question is asked with AskUserQuestion. Its `Never` list keeps "- Answer a question
  yourself" and adds "outside a conducted grill (step 2c)".
- The rule of `openspec/config.yaml` `rules.requirements` and of the four `schema.yaml` copies
  (`plugins/openspec/schemas/{devkit,devkit-lite}/schema.yaml`,
  `openspec/schemas/{devkit,devkit-lite}/schema.yaml`): "Ask the owner every question that nothing
  written settles; the requirements-triage agent answers the others first, each with its source. Never
  answer a question yourself, except in a roadmap run: there a question the triage leaves goes to
  openspec/standing-answers.md, then to the run's line for the owner, and is answered by its most
  conservative reading only when the standing answers delegate the grill, each answer naming its
  source."
- Messages (`change-loop.mjs`, both languages, the same keys): removed `roadmap-session-started`,
  `roadmap-waits-turn`, `roadmap-session-opened`, `roadmap-check-refused`, `roadmap-check-idle`,
  `roadmap-check-stopped-waits`, `roadmap-check-session-archived`, `roadmap-check-archive-later`,
  `roadmap-session-started-on`, `roadmap-waits-turn-on`, `roadmap-woken`, `roadmap-waits-refused`,
  `session-held-owner`; kept `session-held-place`, `session-held-load`, `session-held-after` (the
  helper's held words); added `roadmap-no-scheduler` ("/devkit roadmap needs the app's scheduled
  tasks, which this session does not have: nothing was started."), `roadmap-no-task` ("The app
  refused the run's scheduled task: nothing was started."), `roadmap-task-installed` ("The run is
  under way: a scheduled task of this project moves each change by itself, and what needs you is
  asked here."), `roadmap-no-run` ("No roadmap run is under way here: type /devkit roadmap to start
  one."), `roadmap-task-left` ("The run is over. Delete its scheduled task {task} with one click in
  the app's scheduled tasks; until then each of its firings is refused before the model and costs
  nothing."), `gate.task-left` ("the run's scheduled task, to delete in the app"), `roadmap-owner-line` ("{id} waits for {gate}:
  answer here, and the run goes on."),
  `status-owner-here` ("answer in the session the run was typed in"), and `running.next-tick` ("goes
  on at the next tick of the run": the board's row of an open change of a conducted run that no tick
  claims, readiness round 14 M1), each with its `pt-BR` text written in the same plain register as
  its neighbours; `running.next-tick`'s is `segue no próximo disparo da rodada`.

### D-10 A tick's session never asks (AC-6)

`hooks.json` gains a `PreToolUse` matcher `AskUserQuestion` →
`guard.mjs ask`: in a session whose run is a tick (`roadmapRunOf` gives `command: 'roadmap tick'`),
from the main thread, a stage agent it handed or an agent of the review round's Workflow, the call is
refused with "a roadmap tick never asks the owner:
write the question as a line for the owner (owner-wait)". Every other session passes. It fails open
as every lock does.

### D-11 The locks (coordination-locks)

- Run detection of a tick's session (prompt form S-B, D-1). `roadmapRunOf` (`guard.mjs:1475`) gains
  one event: the session's first user message, read as `firstMessageOf` reads the started form,
  counts as a typed `/devkit roadmap tick` when it holds a `<scheduled-task
  name="devkit-roadmap-tick-…"` tag and inside it, at the start of a line, `devkit-roadmap-tick:
  <root>` with `<root>` the session's own `findRoot(cwd)`, with or without the scheduler's header line
  before the tag: probe 2's first message had the header (`proof/p2-result.md`, `envelope`), a real
  firing's has none and starts with the tag (`proof/run-1.md`, "Defect 1"; D-26). A first message
  whose content is a list of text blocks is read as their joined text for the tag only (D-26). As for a typed command, the run
  starts only once the `devkit-roadmap:` line that `tick` prints follows it, in `multi-roadmaps`' form
  (`devkit-roadmap: [<name> ]<places>`, D-6), which names the run whose file the locks below read
  (`multi-roadmaps` D-10). Another scheduled task,
  a tag of another name, or a line naming another root is no roadmap run; a typed later message
  replaces it as today. An owner's typed `/devkit roadmap tick` is read as before. The new read
  fails open as every lock does (an unreadable transcript is no run). No `Skill` entry is added.
- `roadmapStopDecision`, the tick's stop rule: when the run file of the session's run line records
  `task` (or `ended`), the
  typed session (command not `roadmap tick`) is allowed. A tick's session is refused once (progress
  key `tick:<id>:<the claim's heartbeat>`) while it holds a live claim (`claims[id].session` is its
  session id) and the stop's input lists no background task: the drive must reach a wait, and the
  reason names `helper-next --change <id>` (which records the wait or the `stopping` end and releases
  the claim) and `helper-release` for a drive that cannot go on. Otherwise it is allowed: while a
  background stage agent or review round of its claim runs (every hand-off of a tick is in the
  background, and its completion notice wakes the session; probe 2 saw no stop hook refuse such a
  turn's end, `stop_hook_seen`), after a drive that ended at a delegated gate (a later tick's sweep
  records it), with nothing claimed, and on a repeat with nothing changed.
  With no `task` and no `ended` the existing rules hold unchanged.
- `roadmapAgentDecision`: with `task` recorded, the typed session's hand-offs are refused (reason
  `conducted`); a tick's session is allowed a role of its claimed change's script (the triage, the
  stage roles, the review round's reviewers and verifiers on the `agents` path), or
  `devkit-core:codebase-researcher` for the precheck (D-22), the brief naming that change, else
  refused naming the claimed change; a tick's session with no live claim hands nothing. There is no
  helper agent to allow. Subagents' own hand-offs stay allowed, and `roadmapSubagentStopDecision`
  judges each stage agent against its change as today, so a stage agent that stops without its stage
  file is refused once, handed again a model up, then ends `role-failed` (ADR 0023 decision 5).
- `guard.mjs`: `ENTRY_SKILL`, `namesEntrySkill`, `skillEntry`, `START_LINE` and the `skill` mode go,
  with the `PreToolUse` `Skill` entry of `hooks.json`; the `lock` dispatcher's
  `changeSessionStopDecision` branch goes (a stop outside a roadmap run is the change loop's).
  `startedTaskOf`, `STARTED_BY_SESSION` and `firstMessageOf` stay (ADR 0014 decision 4 and the child
  phase sessions of ADR 0006 still read the started form). `classify` gains
  `openspec/standing-answers.md` as owner-only (D-8), and the rule that a tick's session writes a gate
  file or a delegated answer only after its sweep's `record-delegated` action for that change and
  gate.

### D-12 What is removed (AC-10)

| Removed | Where | Replaced by |
|---|---|---|
| `mintTicket`, `withTicket`, `ticketLabel`, `entryDecision`, `ENTRY_REFUSALS`, the ticket block of `decide` | `roadmap-loop.mjs` | the claims (D-2, D-6) |
| `tickets`, `changeSessions`, `startedSessions`, `turn`, `cron`, `check`, `TICKET_FORM`, `readUpfront`'s ticket and check parts | `run-file.mjs` | `task`, `queue`, `claims`, `holds`, `ownerWaits` |
| `sessionStartOf`, `remoteSessionStartOf`, `sessionBackground` (`roadmap-loop.mjs:281-291`, the brief that tells a change session to call `devkit-session`), the `session-start`, `session-found`, `session-refused`, `session-archived`, `session-archive-later`, `session-model`, `session-model-refused` keys, the `archive-session`, `stop-own-tasks`, `wake` and `session-model` actions, `--turn` | `roadmap-loop.mjs` | none |
| `CHECK_CRON`, the `devkit-roadmap-check:` prompt, `schedule-check`, `delete-check`, `checkCmd`, the verb `check`, `--cron`, `--check-id`, `--check-refused`, `--check-deleted`, `--check-gone` | `roadmap-loop.mjs` | the scheduled task (D-5) |
| `session-next`, `session-wait`, `sessionNextCmd`, `sessionWaitCmd`, `changeSessionStopDecision`, `--change-sessions` | `roadmap-loop.mjs` | `helper-next` (D-7) |
| `sessionMode` and `started` of `runFactsOf`, the `own` entry state | `change-loop.mjs`, `roadmap-loop.mjs` | the claims and holds |
| the message keys of D-9 | `change-loop.mjs` | D-9's new keys |
| `ENTRY_SKILL`, `namesEntrySkill`, `skillEntry`, `START_LINE`, mode `skill`, `PreToolUse` `Skill` | `guard.mjs`, `hooks.json` | none |
| `plugins/openspec/skills/devkit-session/` | the skill | the tick's drive (D-7) |
| "A session per change", "Every change in this session", "The periodic check", item 1a | `skills/devkit/SKILL.md` | D-9's parts |

`placed`, `checkout`, `occupied`, `queued`, `anyway`, `waits` (its kind `session` goes, `github` stays,
`watch` is new), `holding`, `inflight`, `declared`, `announced`, `starting`, `stopping`, `asking`,
`held`, `session`, `places`, `version`, `updatedAt` stay. After the task, `grep -rn
'devkit-start:\|ticket-unknown\|devkit-roadmap-check:' plugins/` prints nothing, test files included
(the tests that held those literals are rows of D-15), and so does `grep -rln 'devkit-session'
plugins/` (today: `roadmap-loop.mjs`, `guard.mjs`, `roadmap-loop-fixtures.mjs`, `README.md`, the
devkit skill, the `devkit-session` skill and four test files, each a row above, of D-9, D-15 or D-16).

What phase 5 (`9191dc3a`) did beside the table above, as built:

- Two behaviours are new, each tested red first. `next --start-anyway` on a conducted run records in
  `anyway` the changes the load holds now (D-3 rule 5 reads `run.anyway` for the `load` hold), and a
  change held later is held again (test `upfront AC-9 next: start anyway records the changes held by
  the load now, and a change held later is held again`, `roadmap-loop-upfront-check.test.mjs`). The
  board's places taken, in a conducted run, count the run's `occupied` (the places the drives hold,
  D-3), not the change sessions (the two `upfront D-18 place` tests of
  `roadmap-loop-upfront-board.test.mjs`).
- The push action leaves `next`, with `unpushedOf` and `filesPushed`: a run with a session per change
  was the only one that got it, and the tick's drive pushes with the `push` verb itself (D-13). The
  `push` verb stays, with `--what grill|plan|open`; the three `upfront AC-12` tests of `next` are
  rewritten onto it as `upfront AC-12 push: …` (class M, D-15).
- The held end of a conducted run (`sessionDecide`'s held end, reached through `helper-next`) builds
  the state's S13 facts from the change's hold (D-2), so `changeState` reads a held change as the
  board does; the `owner` branch of the held end, which held a gate for the coordinating session,
  goes.
- `docs/openspec-flow.md` loses three Troubleshooting rows (the turn wait, the step-down, the
  host-default model), and its model paragraph and its state paragraph are rewritten without the
  change sessions (D-14, D-16).
- `scripts/test-map.json` drops the `plugins/openspec/skills/devkit-session/SKILL.md` key with the
  skill (task 5.7).

### D-13 The machines: the split by the pushed branch (ADR 0020, AC-21)

Conservative by design (`ADR 0044` decision 10 as revised; `proof/p0-delete.md`): a
machine the app reaches as an SSH host (`avel`) cannot hold a scheduled task, so it runs no
conductor. Its changes are claimed and driven by the conductor on the owner's machine through the
pushed branch, or not at all; no step ever runs on another machine from this one.

- **A tick opens every item on this machine.** In a conducted run, `open` never takes `--machine`:
  the placement of ADR 0020 decision 3 over the `machines` setting (the fewest open changes) is not
  used, and a loaded machine holds the item (the `load` hold) instead of placing it elsewhere. The
  `machines` setting is still read, for the board's machines block and for the claims on `origin`.
  `remoteSessionStartOf` goes, and the conductor no longer calls `checkout`; the verb stays for the
  owner's own use (requirements, question 2).
- **The push after open.** Right after `open` the drive's first step pushes the change's branch
  (`git push -u origin <id>`, the `push` step with `--what open`, a new value beside `grill` and
  `plan`); a failed push is said once and tried at the next tick. The claim on `origin` (ADR 0020
  decision 1) names this machine.
- **A change claimed by another machine.** An item of the queue with no local folder whose claim on
  `origin` names another machine (a change opened there by hand, or by an earlier run) gets the hold
  `elsewhere` with `recheckAt` 30 minutes, which the tick writes itself: no drive, no worktree, no
  place taken. At `recheckAt` the hook passes (D-3 rule 5) and the tick fetches and reads the claim
  again: still that machine's → a new `elsewhere` hold; released (no claim keys on the branch) or
  stale as ADR 0020 reads it → this machine claims it, fetches `origin/<id>`, runs `git worktree add
  .claude/worktrees/<id> <id>` from it (the `checkout` code's local part, `worktreeOn`, reused) and
  drives it as its own.
- **Another conductor.** A second machine that can hold a task (the owner's other desktop, where the
  owner typed `/devkit roadmap`) runs the same rules: it opens only unclaimed items and takes over a
  released or stale claim from the pushed branch; the claims on `origin` keep the two apart.
- The places of this machine are counted, for each run, over that run's file's held places (each
  run's `<n>` caps its own places, `multi-roadmaps` D-9); a change claimed by another machine fills
  none of them.

### D-14 The models of a tick (stage-models)

There is no helper agent to start on a model, so the session floor function and `helperModel` are
not written, and the step-down actions go (D-12). The tick's session runs on the model the host
starts the task's session on (the task's own setting in the app); the stages it performs itself
(`SESSION_RUN_STAGES` of `change-loop.mjs`: requirements, approval, review, delivery, retro) run on
it, and task 6.1 records which model that is (the passing firing's model); D-14 reads it from that
record, and nothing phases 2 to 5 build depends on it. Each stage agent it hands gets its stage's model from
the action, as a lone change's Loop passes it, with any `[1m]` dropped on the Agent call (ADR 0023
decision 5's retry a model up unchanged). No action of a conducted run switches a session's model.
`SESSION_RUN_STAGES`' comment stays as it is.
Phase 5 (`9191dc3a`) deleted the step-down's rows of the Troubleshooting table of
`docs/openspec-flow.md` (the step-down and the host-default model) and rewrote its model paragraph
with no step-down and no floor; `stage-models AC-1 the flow document …` and `stage-models AC-10 the
flow document Troubleshooting table has the two model rows` (`stage-models-spend.test.mjs`, class E
in D-15) pin the text left and assert the removed rows absent.

### D-15 Tests

New test files, each in `scripts/test-map.json` (`files` keys for the new modules, and the new
scripts linked; `slow` for `roadmap-loop-conductor.test.mjs`):

| File | Covers | Names start |
|---|---|---|
| `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | D-2, D-3 (with `localFacts` against `runFilePath` and `listWorktrees` on a fixture repository: a main checkout, two worktrees, one removed folder), D-5, D-6 (the end recorded, no removal call), D-7, D-8 (verbs), D-11 (the tick's stop and hand-off with `task`), D-13, D-14, D-18 to D-23, D-25 (the caps recorded, the brief sentence, the places, the train's hold of the gates) | `conductor AC-<n> ` |
| `plugins/openspec/hooks/tick-gate.test.mjs` | D-4, the unit cases of D-3's functions on fixture run files (task 2.17's interim copy, then their D-3 homes after task 2.1), and the hook run as a process with a fixture payload copied from `proof/p2-result.md` and the real firing's of `proof/run-real-2/prompt-ticks.jsonl` (D-26), on a fixture repository with a main checkout and a linked worktree, with a `PATH` whose `git` and `gh` exit 1 | `tick-gate AC-3 ` |
| `plugins/openspec/hooks/request-file.test.mjs` | D-17's shape, the refusals, the 12-line summary, the answer's parse | `request AC-14 `, `request AC-16 ` |
| `plugins/openspec/hooks/standing-answers.test.mjs` | D-8's parser: no file, empty, two sections, an unknown gate, a delegation with no quote, a closed fence, an unclosed fence | `standing AC-6 `, `standing AC-8 ` |
| `plugins/openspec/hooks/test-slots.test.mjs` | D-25's ledger and `test-run`: one whole suite at a time, the train first, the gates cap, a dead pid dropped, a broken ledger, two clones sharing the ledger, no slot outside a conducted run, the exit code and the release on a signal | `capacity AC-22 ` |

The runs of every roadmap (D-2 to D-8) are covered where each rule is: `tick-gate AC-3 ` (the hook over
`localRunFiles`: a default run with nothing ready and a named run with an item ready passes with one
note; both blocked blocks; a named run file that does not parse prints nothing; the end's reason only
when every listed run is `no-task` and one records `ended`; `localRunFiles` against `runFiles` on the
fixture repository), `conductor AC-2 ` (a second roadmap's typed `run` copies the task and prints no
`install-task`; `tick` refused as a roadmap name), `conductor AC-4 ` (the claim from the first ready
run in `runFiles` order, written in that run's file under its lock, and the run line naming it),
`conductor AC-9 ` (a run that ends while another records the task writes no `@run` line; the last
one does) and `conductor AC-18 ` (one train claim, in the default run file, for boarded changes of
two runs). D-25's live check and its hold of the merge during a train are `conductor AC-22 live-check`
and `conductor AC-22 train-merge` in `roadmap-loop-conductor.test.mjs`.

D-25's pull request whose files are all under `openspec/` is tested in the existing
`plugins/openspec/hooks/delivery-train.test.mjs` (names `train AC-22 openspec-only `; the base split
the file at `ce6a9466`, and the four tests are in `plugins/openspec/hooks/delivery-train-next.test.mjs`), on its
fixtures of a train project, and D-9's `review-change` sentence in
`plugins/core/skills/review-change/scripts/review-round.test.mjs` (names `review-round conductor `),
after a grep of that file for the "Which path runs" sentence it may pin.

`scripts/test-suite.mjs`'s ceiling (D-25) is tested in the existing
`plugins/openspec/hooks/test-suite.test.mjs` (names `suite-capacity AC-22 `), and the caps' recording,
the brief's sentence and the places' count in `roadmap-loop-conductor.test.mjs` (`conductor AC-22 `).

Every new test is written first and seen failing. Each new fixture builds its run file and folders in
the test's temporary folder (ADR 0026) and reads no git history.

The pinned tests. Rule per class: **R** the test's subject is removed (D-12): delete the test;
**M** the subject survives under the conductor (place, load, dependency, merge of the base, push,
budget, held words): rewrite it to drive `helper-next` or `tick` with the same invariant; **E** the
test builds a removed field or names removed text only in a fixture or a list: edit the fixture or
the list; **K** the grep matched `sessionTitle`, which stays for a lone change (ADR 0017): keep as it
is. Each commit that touches a test names its invariant, its layer and its suite (CLAUDE.md). A test
the implementer's own grep finds that this table lacks is classified by the same rule and added to
the table in the same commit.

`plugins/openspec/hooks/roadmap-named.test.mjs` came with the merge of `multi-roadmaps` (`89bb20fd`),
after the table's grep at `6f03a57`: 47 of its lines name a subject D-12 removes (`session-next`,
`entryDecision`, the tickets, `changeSessions`, the session starts, the `check` verb and
`checkPrompt`), among them "D-3 entryDecision refuses a ticket that is not the one the alpha run
minted" (`devkit-start:`, R), the `check` cases of "D-6 <verb> without --roadmap …" and "D-6
checkPrompt of a default run is today's prompt" (`devkit-roadmap-check:`, R; the `next` and `hold`
cases K), and "D-2 session-next holds the plan of a change of alpha for a dependency written
default/a" with its two siblings (M: rewritten onto `helper-next`, the dependency rule kept). Each is
classified by the rule above in the task that removes its subject (5.1, 5.2) and added to the table in
that commit. "D-1 isRoadmapName refuses …" gains the case `tick` (E, task 2.4).

| File | Test | Class |
|---|---|---|
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-14 check: a stale wait is killed and the newest of each kind kept | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-14 check: a freed place goes to the first queued change, and one with no live wait gets its idle line | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-14 check: its actions are only triage, archive-session, push and delete-check, and it starts no session on its event turn | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-14 check: nothing changed prints no line and no end reply | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-14 decide: an archived line with a recorded session kills its recorded waits, then gives archive-session with its reason until session-archived is reported | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-14 next: --after <id>=session-archive-later keeps the entry, asks no second archive in that decision, says the line once, and a later decision asks again | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-15 decide: the end done gives delete-check, archive-session per kept session and stop-own-tasks, and decide kills every recorded wait | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-15 decide: a stop kills only stale waits and keeps the sessions of changes that go on | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-15 lock stop: a cleanup action left refuses the end of the turn once | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | upfront AC-9 next: start anyway records the changes queued by the load now, and a change queued later is held again | M (`9191dc3a`): renamed `upfront AC-9 next: start anyway records the changes held by the load now, and a change held later is held again`; written red first: on a conducted run `next --start-anyway` records in `anyway` the changes the load holds (D-12) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-13 skill: the periodic check names CronCreate, CronList, CronDelete, archive_session and TaskStop, re-creates a missing check, and approves nothing | R (`60c65243`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-16 skill: no section before the Roadmap names a scheduling tool | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | upfront AC-4 lock agent: the coordinating session may hand requirements-triage with a brief naming an open change, and marks nothing under way | E (`9191dc3a`): renamed `upfront AC-4 lock agent: the coordinating session may hand requirements-triage with a brief naming an open change, and it is marked under way as any role of the script`; the expected record is `script-role` |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | upfront AC-4 lock agent: a helper of the requirements stage is read from the flow the change is pinned to | E |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-4 lock agent: the triage with no brief is refused own-sessions | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | upfront AC-4 lock agent: the triage for a change not open is refused not-open | E |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-4 lock agent: the coordinating session's triage for a change on flow 1 is refused own-sessions | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | remote AC-12 probe: the probe itself answers with an error and exit 3 when the pack is missing, the file unreadable or the status fails | E |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | remote AC-8 next: this machine is skipped while loaded, and a start is held only when nothing can take it | M |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | remote AC-9 next: a placed change gets a session-start with its checkout, target ssh, host and the remote cwd, only on a typed turn | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | remote AC-9 next: the run file keeps placed, which another session keeps and --fresh clears | M |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | remote AC-11 next: a freed place gives one wake per state for the first waiting change | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | remote AC-11 next: no wake without session mode | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | remote AC-12 next: a silent machine gets no change, and its placed change no session | M (`9191dc3a`): the session start and the run that waits on a machine go (D-13); the name stays |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | remote locks stop: no ssh from the stop hook, and a start only another machine could take does not refuse the stop | E |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | change-state AC-6 board parity: every entry kind of entriesOf keeps its block and its words | E |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | change-state AC-7 start: a change session starts with its state's title | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront AC-10 session-next: every held action carries the state changeState derives, and its title and icon come from it | M (`9191dc3a`): renamed `upfront AC-10 helper-next: every held end carries the state changeState derives, and its title and icon come from it`; the held end builds its S13 facts from the hold (D-12) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront AC-10 status: a held row is placed by the state's reason, in the queue with its words | M |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront AC-10 command: the state command, session-next and the board agree on a change held for a place and one held for a dependency | M |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront AC-12 next: ticks of tasks.md after the plan was pushed ask no second plan push, and an approval written again does | M (`9191dc3a`): renamed `upfront AC-12 push: the plan push carries the ticks of tasks.md, and an approval written again is pushed again`; the `push` verb in place of `next`'s push action (D-12) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-2 guard: guard.mjs skill lets another skill through without loading roadmap-loop.mjs, and refuses devkit-session when it cannot load | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-14 isWaitProcess: only a process started as roadmap-loop.mjs wait or session-wait is a wait loop | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-14 check: a live process that is not a wait loop, recorded as a stale wait, is spared and forgotten | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-15 decide: the end done spares a recorded pid that is not a wait loop and forgets it | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-9 check: a change that left the roadmap or was archived frees its place and its queue entry, and the change queued behind it takes the place | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront AC-9 next: a coordinating decision prunes the places and queue entries of lines no longer open, and a run without a session per change keeps them | M (`9191dc3a`): renamed `upfront AC-9 helper-next: a call prunes the places of changes no longer open before the place rule, and keeps the anyway` |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-14 check: a triage heading inside a fence or with words after it gives the triage action, and a plain heading does not | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-14 check: a grill of a change on flow 1 gives no triage action, and one on flow 2 does | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-9 lock stop: guard.mjs stop lets a claimed change session held for a place stop with a held log line, and refuses a session that did not claim the ticket | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront AC-9 session-next: the place is decided again on the run file as read under its lock, so of two sessions only one takes the last place | M |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront AC-1 entry: the real first message of a started session is read through its host note, background, Task line and task, refused for its hand-written task, and with the run's task put in refused for want of a start line and claimed with one | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront ADR 0021: the documents follow | E (`60c65243`, in part): of the documents it reads, `docs/coordination-design.md` only follows (its paragraph keeps a Superseded line); the status line is the next row's edit, `9191dc3a` |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront merge placement: with the machines setting set a run with a session per change opens the waiting lines with the ready ones, a loaded machine opens none | M (`9191dc3a`): renamed `upfront merge placement: with the machines setting set a loaded machine opens none and its start is held, whatever the listed machines answer` |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront merge ticket: a session start for a change opened on another machine carries no ticket and the run records none | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront merge check: the periodic check carries the machines setting it was scheduled with and refuses an unreadable one | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront D-18 place: a change session of this machine on the run's ticket takes its place from occupied only, before and after its plan push | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront D-18 place: a place of this machine frees when its change leaves the load stages, whatever its claim on origin, and nothing of it counts once archived | M (`9191dc3a`): renamed `upfront D-18 place: a place of this machine frees when its change leaves the load stages, whatever its claim on origin`; written red first: the board's places taken count the run's `occupied` in a conducted run (D-12) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | upfront D-18 place: a change of this machine whose ticket no session claimed keeps the remote-worker gate | R (`9191dc3a`, deleted) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront D-18 place: a claimed change does not wait for an unclaimed one, and the board's row then reads above the number | M (`9191dc3a`): renamed `upfront D-18 place: a change of the run does not wait for one another claimed on origin, and the board's row reads the run's places only`; written red first, as the row above (D-12) |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront D-18 docs: ADR 0021 names ADR 0020 in its Amends and a Note, ADR 0020 is amended by ADR 0021, and ADR 0010's Note and the config rule qualify the triage by flow | E |
| `roadmap-loop-followups.test.mjs` | followups AC-8 next: start anyway starts what is held now, and a change ready later is held and said again | M |
| `roadmap-loop-followups.test.mjs` | followups F-3 decide: with a session per change the coordinator hands no stage and starts each open change's session in its worktree | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | followups AC-13 run: --change-sessions is recorded, and a run without it keeps the stages in the session | R (`fbb5aa47`, deleted): `run` takes no `--change-sessions` (task 2.4); covered by `conductor AC-2 run: --change-sessions, --cron and --after task=deleted are refused as unknown` |
| `roadmap-loop-followups.test.mjs` | followups AC-13 run: a run from another session keeps the started change sessions and gives them no second session, and --fresh forgets them | E (`9191dc3a`): renamed `followups AC-13 run: a run from another session keeps the places the run holds, and --fresh forgets them` |
| `roadmap-loop-followups.test.mjs` | followups AC-13 next: a reported session start is recorded once, said once and never started again, and a change no longer open leaves the record | R (`9191dc3a`, deleted; the table said E): the session start it records is gone |
| `roadmap-loop-followups.test.mjs` | followups AC-13 decide: a change in its own session counts as under way for the end of the run, and a stop ends the run with each change staying in its session | E (`9191dc3a`): renamed `followups AC-13 decide: a change under way counts for the end of the run, and a stop ends the run with each change staying where it is` |
| `roadmap-loop-followups.test.mjs` | followups AC-13 decide: a change archived in its session frees its place, and on the event turn its report starts, the next ready line gets its line and waits for the owner's next message | M (`9191dc3a`): renamed `followups AC-13 decide: a change archived frees its place, and the next ready line gets its start` |
| `roadmap-loop-followups.test.mjs` | followups AC-13 background: the brief names the change, its worktree and branch, the coordinating session, the person's language, the title rule and the archive line, and has at least 80 characters | R (`9191dc3a`, deleted) |
| `test-fixtures.mjs` | `putRun` (`test-fixtures.mjs:790-796`, a `shared` file of `scripts/test-map.json`): its run carries `changeSessions`, `startedSessions` and `turn` | E (`9191dc3a`): `changeSessions`, `startedSessions` and `turn` leave its defaults |
| `roadmap-loop-fixtures.mjs` | `SESSION_SKILL_PATH` and `SKILL_INPUT` (`roadmap-loop-fixtures.mjs:126`, `:145`), which name `devkit-session` for the class R tests only | E (`9191dc3a`): `SESSION_SKILL_PATH`, `SKILL_INPUT` and `sessionSkillMd` leave the file with the class R tests and the E halves that read them |
| `roadmap-loop-followups.test.mjs` | followups AC-13 lock agent: in a run with a session per change every hand-off of the coordinating session is refused and nothing is marked under way | R (`9191dc3a`, deleted; the table said E): the refusal it pins was the session-per-change rule; the conducted refusal is `conductor locks` (D-11) |
| `roadmap-loop-followups.test.mjs` | followups AC-13 lock stop: a change session to start on a typed turn is refused once, and every change in its own session lets the stop through | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | followups AC-15 decide: on a turn nobody typed a start and a session start become one line each, said once, and on the owner's next turn they start | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | followups AC-15 decide: the load eases on a turn nobody typed and the held change waits for the owner's next message with its line | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | followups AC-15 next: a refused session start gives its line, records the turn as event and asks for no other start on that turn | R (`9191dc3a`, deleted; the table said E); `60c65243` had dropped its skill sentence first (E in part) |
| `roadmap-loop-followups.test.mjs` | followups AC-15 next: a start that gave no session id is reported as session-refused, the line shows once and the change starts on the owner's next typed turn | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | followups AC-15 next: --turn takes typed or event, refuses any other word (message and an empty word included) with exit 3 and the run file's bytes unchanged, and no --turn reads as event | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | followups AC-15 decide: every withheld start has its line in the same decision or an announced one | M (`9191dc3a`): rewritten as `followups AC-15 decide: a start held by the load has its line in the decision that holds it, said once, and starts when the load eases` (the one withheld start left is the load's) |
| `roadmap-loop-followups.test.mjs` | followups AC-15 lock stop: after a decision on a turn nobody typed the stop is let through | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | followups AC-15 status: a line left for the owner's next message reads so in the queue, and an open change with no session says it starts at the next message | E (`9191dc3a`): renamed `followups AC-15 status: a ready line reads ready to start in the queue, and an open change shows its stage or its gate` |
| `roadmap-loop-followups.test.mjs` | followups AC-13 skill: the session-per-change part names the tools, the list check, the session keys and the turn, and hands nothing | E (`60c65243`): renamed `followups AC-13 skill: the typed command part names the one place the owner answers in and hands nothing` |
| `roadmap-loop-followups.test.mjs` | followups AC-14 skill: a change session renames its title from the sessionTitle of each next | R (`9191dc3a`, deleted; the table said K): the change session that renamed its title is gone |
| `roadmap-loop-followups.test.mjs` | followups AC-15 skill: the turn's two words, event when in doubt or on another session's note, and next first on a typed turn | R (`60c65243`, deleted) |
| `roadmap-loop-followups.test.mjs` | followups AC-3 run file: every field the run file holds is named in ADR 0013 decision 4, and every field named there is held | M |
| `roadmap-loop-followups.test.mjs` | upfront AC-1 entry: the run's own start of the change is claimed by the first session | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-1 entry: the session that claimed the ticket is let through again | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-2 entry: another skill is let through | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-2 entry: a started session with no start line for its change is refused | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-2 entry: a ticket the run does not record is refused | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-2 entry: a ticket another session claimed is refused | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-2 entry: an unreadable transcript or run file is refused | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-2 guard: guard.mjs skill exits 2 on a refusal, 0 on a claim, 0 under DEVKIT_BYPASS=1, and logs one line under DEVKIT_HOOK_LOG | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-1 ticket: decide gives each session start a fresh ticket recorded before it prints, keeps a claimed one, and withTicket adds the start line | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-1 run file: readRun reads tickets, occupied, queued, anyway, waits, cron and check, and drops a field of the wrong type | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-1 run file: decide keeps the tickets and started sessions of an archived line, and drops those of a line that left the roadmap | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-1 skill: devkit-session is model-invocable, names its change from the start line, and keeps the title rule and the archive line | R (`9191dc3a`, deleted); `60c65243` had edited it in part (E) |
| `roadmap-loop-followups.test.mjs` | upfront AC-7 session-next: the grill, the plan approval and the retro answers are held for the coordinating session with their stage icon | M (`9191dc3a`): renamed `upfront AC-7 helper-next: the grill, the plan approval and the retro answers take no place and come back as the change loop gave them` |
| `roadmap-loop-followups.test.mjs` | upfront AC-7 session-next: every other gate stays in the change session | M (`9191dc3a`): renamed `upfront AC-7 helper-next: every other gate stays as the change loop gave it` |
| `roadmap-loop-followups.test.mjs` | upfront AC-7 session-next: the held approval goes on once approval.md is written | M (`9191dc3a`): renamed `upfront AC-7 helper-next: the plan approval waits with no place and the drive goes on once approval.md is written` |
| `roadmap-loop-followups.test.mjs` | upfront AC-8 session-next: a plan stage waits for an unarchived dependency with ⏳ | M (`9191dc3a`): renamed `upfront AC-8 helper-next: a plan stage waits for an unarchived dependency with ⏳` |
| `roadmap-loop-followups.test.mjs` | upfront AC-8 session-next: the roadmap of the main checkout says which dependency is still unarchived | M |
| `roadmap-loop-followups.test.mjs` | upfront AC-8 session-next: once the dependency is archived and not merged, the step merges the default branch | M |
| `roadmap-loop-followups.test.mjs` | upfront AC-9 session-next: an implementation step claims a place and the delivery releases it | M (`9191dc3a`): renamed `upfront AC-9 helper-next: an implementation step claims a place and the delivery releases it` |
| `roadmap-loop-followups.test.mjs` | upfront AC-9 session-next: a blocked change in its implementation keeps its place | M (`9191dc3a`): renamed `upfront AC-9 helper-next: a blocked change in its implementation keeps its place` |
| `roadmap-loop-followups.test.mjs` | upfront AC-9 session-next: the archived end releases the place | M (`9191dc3a`): renamed `upfront AC-9 helper-next: the archived end releases the place` |
| `roadmap-loop-followups.test.mjs` | upfront AC-9 session-next: no free place or a loaded machine holds the change with why place or load | M (`9191dc3a`): renamed `upfront AC-9 helper-next: no free place or a loaded machine holds the change with why place or load` |
| `roadmap-loop-followups.test.mjs` | upfront budget session-next: at the cap a change session's session-next prints the budget end and keeps its place | M (`9191dc3a`): renamed `upfront budget helper-next: at the cap the budget end is printed and the place is kept` |
| `roadmap-loop-followups.test.mjs` | upfront AC-9 session-next: a change outside a session-mode run gets the change loop's action unchanged | M |
| `roadmap-loop-followups.test.mjs` | upfront AC-10 session-next: a held change is titled ⏳ <id> and a claimed one its stage icon again | M (`9191dc3a`): renamed `upfront AC-10 helper-next: a held change is titled ⏳ <id> and a claimed one its stage icon again` |
| `roadmap-loop-followups.test.mjs` | upfront AC-1 session-next: prints devkit-run first, so runOf reads a change run | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-9 session-wait: exits with the new action when a place frees, records and clears its wait | R (`9191dc3a`, deleted; the table said M): `session-wait` is gone (D-12) |
| `roadmap-loop-followups.test.mjs` | upfront AC-9 lock stop: a claimed change session held for a place may stop | R (`9191dc3a`, deleted; the table said M): the change session's stop is gone; the tick's stop is `conductor locks stop` (D-11) |
| `roadmap-loop-followups.test.mjs` | upfront AC-9 lock stop: with its place and a stage ready the stop is refused once | R (`9191dc3a`, deleted; the table said M): as the row above |
| `roadmap-loop-followups.test.mjs` | upfront AC-9 lock stop: a session that did not claim the ticket is judged as any change run | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-9 messages: the held and base-conflict messages exist in both languages and name no stage or step | M |
| `roadmap-loop-followups.test.mjs` | upfront AC-3 decide: every pending line opens on a typed turn whatever the number, the load and the dependencies, each with its session | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-3 decide: on a turn nobody typed a pending line not open waits for the owner's next message with its line | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-3 decide: the line of a session just started names no count of places | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-3 status: the board lists every opened change, with held-place, held-load and held-after rows | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-4 decide: the grills of change sessions are asked in roadmap order, one change at a time, with their gate line | E (`9191dc3a`): renamed `upfront AC-4 decide: the grills of the run are asked in roadmap order, one change at a time, with their gate line` |
| `roadmap-loop-followups.test.mjs` | upfront AC-7 decide: a plan approval and the retro answers of a change session are asked here, and a merge left to the owner is not | E (`9191dc3a`): renamed `upfront AC-7 decide: a plan approval and the retro answers are asked here, in roadmap order, one change at a time` |
| `roadmap-loop-followups.test.mjs` | upfront AC-12 next: a passed grill not on origin gives a push, the push commits and pushes requirements.md, and a plan approved gives the push of the plan files | M (`9191dc3a`): renamed `upfront AC-12 push: the push commits and pushes requirements.md, and a plan approved is pushed with the plan files`; the `push` verb in place of `next`'s push action (D-12) |
| `roadmap-loop-followups.test.mjs` | upfront AC-12 next: after --after <id>=push the same decision asks no push, and a failed push exits 3 with its reply | M (`9191dc3a`): renamed `upfront AC-12 push: a failed push exits 3 with its reply, and a push names grill, plan or open` |
| `roadmap-loop-followups.test.mjs` | upfront AC-13 decide: with cron and no check the decision asks for one, on any turn, and none while stopping or after a refusal | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-13 decide: the check's cron expression avoids minutes 00 and 30, recurring is true and no durable field is passed | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-13 decide: every end and a stop give delete-check when a check is recorded | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-13 next: --check-id records the check, --check-refused records the refusal with its line, --check-deleted clears it, also for a job already gone | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-13 next: --check-gone clears a recorded check and the same decision asks for a new one, but not after a refusal | R (`9191dc3a`, deleted) |
| `roadmap-loop-followups.test.mjs` | upfront AC-13 run: --cron is recorded and asks for the check, and a run from another session asks for its own | R |
| `roadmap-loop-followups.test.mjs` | upfront AC-13 messages: the check's messages exist in both languages and name no mechanism | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-9 no action of the change loop has a kind that switches a session, and the loop names no session-model tool | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-9 the skill change sections name no session-model tool | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-10 with a session per change next reads no subagent folder and no transcript | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-6 a new change session starts on the model of its grill, the start input holding it beside context fresh | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-6 a change resumed at its implementation starts on sonnet, and an action with no model adds no model field | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-6 a reported session start records the model of the change stage, a reported found session records none | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-6 a session found running is the change own: no second start, no stage of its, one started line, at the three sites | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-6 a run file entry written before this change reads back as { at }, a model or a refused one is kept only when it is a model | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 a session on opus with its change at the approval gets one session-model to sonnet, on an event turn and on a typed one | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 after a reported switch the record holds the target and no switch follows, after a refused one the same target is not returned again | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 a session whose record holds no model is never switched | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 collectRoadmap reads the stage, the table and the script order of a change recorded with a model, only when asked to | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 next returns one switch for a session recorded on opus[1m] at its grill, takes the report as done and the refusal as final | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 a stopping run and the stop lock return no switch | R (`9191dc3a`, deleted) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 the session-per-change part of the skill names session-model, session-found, session-model-refused and set_session_model | R (`60c65243`, deleted) |
| `stage-models.test.mjs` (now `stage-models-spend.test.mjs`, split by the base, `ce6a9466`) | stage-models AC-10 the flow document Troubleshooting table has the four model rows | E (`9191dc3a`): renamed `stage-models AC-10 the flow document Troubleshooting table has the two model rows`; it asserts the step-down and host-default rows absent (D-14) |
| `guard.test.mjs` | upfront AC-2 guard: startedTaskOf and firstMessageOf read only the first message's started form | R (`9191dc3a`, deleted) |
| `guard.test.mjs` | upfront AC-2 guard: namesEntrySkill reads the entry skill's name from any string field and nothing else | R (`9191dc3a`, deleted) |
| `change-loop-compozy.test.mjs` | change-loop skill: the sections of D-3 to D-9 and the modes of start | E |
| `change-loop-compozy.test.mjs` | upfront AC-1 guard: a started task followed by a start line still makes a change run | R (`9191dc3a`, deleted) |
| `change-loop-compozy.test.mjs` | upfront AC-1 guard: a started task after a note of the host makes a change run | R (`9191dc3a`, deleted) |
| `change-loop-compozy.test.mjs` | followups AC-14 next: every action of change-loop next carries the icon of its stage and its session title | K |
| `change-loop-compozy.test.mjs` | followups AC-14 title: sessionTitle is the icon and the id, cut under 60 code points | K |
| `change-loop-compozy.test.mjs` | upfront AC-16 next: no action of a change run asks for a schedule | E |
| `change-loop-compozy.test.mjs` | upfront AC-5 skill: the grill skill and the devkit skill hand the triage only when the grill action's helpers name it | E |
| `change-loop-declared.test.mjs` | coordinator-loop-fixes AC-1 T12 the skills name reply waiting-pause and waiting-owner-decision, the decision never as what | E (`60c65243`): it reads the tick part (`### A tick`) for the decision request; `9191dc3a` drops the `devkit-session` half of its loop, so the devkit skill alone passes no `--param what=` |
| `change-loop-declared.test.mjs` | coordinator-loop-fixes AC-6 T81 next with the unsubstituted language gives the pt-BR reply of the same action | E |
| `change-loop-declared.test.mjs` | coordinator-loop-fixes AC-11 T82 Waiting on GitHub holds the host-monitor paragraph after its first one; devkit-session item 3 the same exception | M (`9191dc3a`): renamed `coordinator-loop-fixes AC-11 T82 Waiting on GitHub holds the host-monitor paragraph after its first one`; the session skill's item 3 half goes with the skill |
| `roadmap-loop.test.mjs` | roadmap-loop run: U4 the same session keeps what is under way and changes the number; another session or --fresh starts from empty | E (`9191dc3a`): its run file loses `tickets`, the session wait and `check` (the wait kind is `watch`), and `next` takes no `--turn` |
| `change-loop-remote-state.test.mjs` | change-budget AC-10 docs/openspec-flow.md describes the budget | K |
| `change-loop-remote-state.test.mjs` | change-state AC-4 facts: runFactsOf reads each field of the run file | E (`148827a7`): two subtests added (`conducted`; `claimed`, `hold` and `line`); the `sessionMode` and `started` subtests stay until task 5.5; `9191dc3a` drops the `sessionMode` and `started` subtests, and `waits` reads a start handed and not yet open |
| `change-loop-remote-state.test.mjs` | change-state AC-7 next: every action carries its state and its sessionTitle is the state's title | K |
| `change-loop-remote-state.test.mjs` | change-state AC-1 command: nothing is written | M (`148827a7`): its run file records `task: TASK_REC` (a conducted run) in place of `changeSessions: true` |
| `change-loop-remote-state.test.mjs` | change-state AC-4 command: a roadmap change with no session of its own is running, ready | M (`148827a7`): renamed `… a roadmap change of a conducted run is running, ready, until a tick claims it`; a recorded task replaces `changeSessions: true`, a claim replaces `startedSessions`, and a line for the owner is asserted |
| `change-loop-remote-state.test.mjs` | change-state AC-4 command: a change off the roadmap gets no ready reason in a session-per-change run | M (`148827a7`): renamed `… in a conducted run`; a recorded task replaces `changeSessions: true` |
| `change-loop-remote-state.test.mjs` | change-state AC-4 state: S1 to S8 each give their state | E (`148827a7`): gains the S10 to S13 subtests (a conducted run's line, claim, hold and plain ready); the `sessionMode` and `started` cases stay until task 5.5, which edits them again; `9191dc3a` drops S2 and S3 (the session mode) and the `sessionMode` and `started` fields of every case |
| `change-loop-remote-state.test.mjs` | upfront AC-10 facts: runFactsOf reads the change's queue entry, its place and its waitsFor, and no other change's | M (`9191dc3a`): renamed `upfront AC-10 facts: runFactsOf reads the change's hold, and no other change's` |
| `change-loop-remote-state.test.mjs` | upfront AC-10 state: outside a run with a session per change a queue entry or a waitsFor gives no held reason | M (`9191dc3a`): renamed `upfront AC-10 state: outside a conducted run a hold gives no held reason` |
| `change-loop-remote.test.mjs` | remote AC-10 next: with no free place the change ends waiting for a place, icon ⏳ | K |
| `guard.test.mjs` | upfront AC-5 skill: the grill rule of config.yaml and of the four schema files names the triage and forbids answering yourself | E: its `RULE` becomes D-9's rule; the grill skill's `- Answer a question yourself` assertion stays, the line now ending with D-9's words |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-board.test.mjs`, split by the base, `ce6a9466`) | upfront ADR 0021: the documents follow | E (`9191dc3a`): `^- Status: accepted$` becomes `^- Status: superseded by ADR `, with no number (test files are outside the citation rewrite, `CITATION_PATHSPEC`) |
| `roadmap-loop-upfront.test.mjs` (split by the base, `ce6a9466`; the test is now in `roadmap-loop-upfront-board.test.mjs`) | the test at line 1715 that reads ADR 0021's two Notes and ADR 0020 | K: the Notes stay as written |
| `roadmap-loop-followups.test.mjs` | followups ADR 0014: the documents follow | K: the new `- Amended by` lines go after the existing ones, so its line matches hold; checked by running it |
| `roadmap-loop.test.mjs` | every `roadmap-loop lock stop: RS…` and `roadmap-loop lock agent: RH…` test | K: their run files record no task, so the legacy rules hold (D-11) |
| `change-loop-compozy.test.mjs` | every test of `compozy-start`, `compozy-tick`, `compozy-state` | K (AC-13): unchanged and run in the phase 5 gate |
| `guard.test.mjs` | stage-roles gates: an approved mock-up sets result=passed with the same attempt and the current commit, and records the owner's words | K: D-19 edits the `stop-plan-approval` and `stop-retro-answers` rows, not the mock-up row it reads; grepped for `up to 200 characters` and `cron-started run` at `6f03a57`, this is the one test that reads a `ship-change` row's words |
| `roadmap-loop-followups.test.mjs` | roadmap-loop setting: the load_limit user setting | E (D-25): the `userConfig` key list becomes `['language', 'load_limit', 'machines', 'test_gates', 'test_concurrency']`, and the two new entries are asserted as `load_limit` is (type, default `2` and `4`, a title, a description naming a whole number, `gatesOf`/`concurrencyOf` of the default); the skill-uses-a-declared-key loop holds; deleted by `60c65243` in the hunk that deleted `roadmap-loop skill: background hand-offs …`, outside this table's rule: no test reads the `userConfig` keys of `plugin.json` now (task 2.14's check pattern `roadmap-loop setting:` selects only `roadmap-loop.test.mjs`'s `limitOf` test); restored verbatim in `roadmap-loop-followups.test.mjs` at the plan upkeep after phase 5 |
| `test-suite.test.mjs` | the `BLANK_ENV` of `start` (every test that runs the script) | E (D-25): `BLANK_ENV` gains `DEVKIT_TEST_CONCURRENCY: ''`, so a suite run capped from outside changes no inner run; an empty value is ignored by the ceiling's rule |
| `test-suite.test.mjs` | suite-speed AC-1 files run at the same time up to --concurrency | K: with `BLANK_ENV` blanking the ceiling, `--concurrency=2` and `=1` behave as before |
| `guard.test.mjs` | setup AC-2 records: ADR 0026 notes the two moved suite folders and is amended by the setup record | K: the new `- Amended by ADR 0044` line of ADR 0026 goes after its two lines; the test looks the setup line up among the header's lines, and the record's Amends line it matches is the setup record's |
| `release-note.test.mjs` | release-note AC-14 texts: …, its subtest "records: ADR 0022 and ADR 0025 are amended, ADR 0003, 0027 and 0030 are not" | K: its `^- Amended by <ADR 0034> \(...\)$` match is multiline over the header and finds its line among the others |
| `roadmap-named.test.mjs` | D-6 the scheduled check of an alpha run carries --roadmap alpha | R (`fbb5aa47`, deleted): `run` takes no `--cron` and schedules no check (task 2.4); replaced by `conductor AC-2 run: a second roadmap's typed command copies the task and prints no install-task, and tick is no roadmap name` and `conductor AC-2 run: --change-sessions, --cron and --after task=deleted are refused as unknown`; `checkPrompt` and its own D-6 tests stay until task 5.2 |
| `roadmap-named.test.mjs` | D-6 the scheduled check of a default run has today's prompt (guard of today, passes on the base) | R (`fbb5aa47`, deleted): as the row above; replaced by `conductor AC-2 run: the first typed command records the queue and the places and prints one install-task with the two-line prompt` |
| `roadmap-named.test.mjs` | AC-14 a default run prints, returns and writes what it did before this change (guard of today, passes on the base) | M (`fbb5aa47`): `DEFAULT_RUN_STDOUT` is compared with `decided(root, 'roadmap 2')` (the decision of `next` on the run `run` recorded), and the run file is `DEFAULT_RUN_FILE` with the conductor's fields `task`, `ended`, `queue`, `claims`, `holds`, `ownerWaits`, `train`, `liveChecked` appended and `capacity` asserted at its defaults (D-2, D-25); `9191dc3a` edits the two constants again (E): the fields D-12 removes leave `DEFAULT_RUN_STDOUT` and `DEFAULT_RUN_FILE` |
| `roadmap-named.test.mjs` | AC-1 run of alpha starts only the line of alpha and writes roadmap-run-alpha.json only | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-1 run with no name starts only the line of the default roadmap (guard of today, passes on the base) | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-1 run of the word default starts only the line of the default roadmap | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-3 run of alpha round 2 3 starts three of the four ready lines of round 2 | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-3 run of alpha 2 starts two lines of the whole roadmap, in file order | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | D-7 a round run never starts a line of another round | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | D-7 a round run does not count a change open in another round | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | D-7 a line with a dependency outside the round waits, the dependency is not started, and the line starts once it is archived | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | D-7 a round run ends done when its lines are archived while another round has unticked lines | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | D-7 the whole roadmap is not done while another round has unticked lines (guard of today, passes on the base) | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | D-7 a round of the default roadmap starts only that round's lines | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | D-7 a round title with no label belongs to the whole roadmap run and to no round run | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-8 a line after default/x waits while x is not archived and starts once it is | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-8 a line after beta/x with no beta is blocked saying so and never started | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-8 a line after beta/x with beta not listing x is blocked saying so and never started | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-8 a line after beta/x with beta listing x is not blocked by the roadmaps (it waits) | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-9 an id on two roadmaps is blocked on both runs, naming the other, and neither starts it | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-9 the blocked line is said once: the next call prints no second event | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-9 a change of the duplicated id that is already open stays open and is not announced as blocked | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-6 a load above the limit holds both runs | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-named.test.mjs` | AC-6 the number of one run caps only its own changes | M (`fbb5aa47`): its `doRun` becomes `decided()`, the file's helper that types `run` and then reads the decision of `next --turn typed` on the run `run` recorded (same roadmap, same round); the assertions on the starts, events and end stay |
| `roadmap-loop-upfront.test.mjs` (now `roadmap-loop-upfront-check.test.mjs`, split by the base, `ce6a9466`) | remote AC-6 next: a line claimed on origin is never started, and its dependent waits | M (`fbb5aa47`): `doRun(t.main, '3')` only records the run; the decision it pins is read from `doNext(t.main, ['--turn', 'typed'])` (D-5) |
| `roadmap-loop.test.mjs` | fresh-base-check 15: roadmap run fetches the base once | M (`fbb5aa47`): renamed `fresh-base-check 15: roadmap next fetches the base once`; `next` fetches the base once, and a typed `run`, which decides nothing (D-5), fetches nothing |
| `change-loop.test.mjs` (now `change-loop-guard-modes.test.mjs`, split by the base, `ce6a9466`) | change-loop lock hooks.json: Stop, SubagentStop without a matcher and PreToolUse Agent and Skill call guard.mjs | E (`148827a7`): renamed `… PreToolUse Agent, Skill and AskUserQuestion call guard.mjs`; the PreToolUse matcher list ends with `AskUserQuestion` and the header regex includes `ask`; `9191dc3a` renames it `… PreToolUse Agent and AskUserQuestion call guard.mjs` (E): the `Skill` entry goes with the entry skill, so `ask` is `PreToolUse[3]` |
| `change-loop.test.mjs` (now `change-loop-next.test.mjs`, split by the base, `ce6a9466`) | the `SAMPLE` parameter table that renders every message | E (`fbb5aa47`): gains `task: 'devkit-roadmap-tick-repo-1a2b3c4d'` for the replies that name the scheduled task |
| `roadmap-loop-followups.test.mjs` | roadmap-loop skill: background hand-offs, one change per question, and the message that ends a turn | R (`60c65243`, deleted): its rules are the tick part's, pinned by `conductor skill tick` and `conductor skill never` (`roadmap-loop-conductor.test.mjs`) |
| `guard.test.mjs` | setup AC-1 skill: the hint lists setup right after status, the description names /devkit setup, the skill stays not model-invocable, and Start sends setup to the Setup section on every driver | E (`60c65243`): the hint it matches carries `roadmap tick` (D-9) |
| `guard.test.mjs` | multi-roadmaps D-14 skill: the Roadmap section names the files, the flags, the replies and the run line | E (`60c65243`): after `run` only the `@run` line's verbs name the roadmap (`answered --change @run --gate task-left`, with `--roadmap <name>` for a named run), and no call carries `--round` |
| `roadmap-loop-followups.test.mjs` | roadmap-loop skill: every roadmap-loop command carries the person's language and the load limit | E (`60c65243`): the calls it reads are the typed command's (`run`, `next`, `status`, `draft`, `reply`, `owner-watch`, `owner-waits`, `answered`); the tick's own calls name `<pack>` and take their settings from the note |
| `roadmap-loop-followups.test.mjs` | roadmap-loop skill: the frontmatter and the start modes name the roadmap and the status | E (`60c65243`): the hint it matches carries `roadmap tick` (D-9) |
| `change-loop-declared.test.mjs` | coordinator-loop-fixes AC-10 T31 the skill's gate item and the roadmap item 3 name declare gate-red and the exit-3 fallback | E (`60c65243`): the two commands are read from the tick's `gate` item in `### A tick`, not the old roadmap item 3 |
| `change-loop-declared.test.mjs` | coordinator-loop-fixes AC-8 T61 ship-change's stop-plan-approval row writes - Plan: <next.plan>; the devkit skill names ask.action.detail.plan | E (`60c65243`): renamed `… the devkit skill names detail.plan`; the typed command part names the plan digest, `ask.action` being gone |
| `change-loop-remote-state.test.mjs` | commit-attribution AC-1 T18 the roadmap agent item of the devkit skill names the block for the commit agent | E (`60c65243`): the line it reads is the tick's own `agent` item, the one Agent call with `run_in_background: true` |
| `stage-models.test.mjs` (now `stage-models-table.test.mjs`, split by the base, `ce6a9466`) | stage-models AC-5 the skill step 2 agent item of a session of its own says the same | E (`60c65243`): it reads `### A tick` (the tick's drive) in place of `### Every change in this session` |
| `version-pin.test.mjs` | version-pin AC-1 skill: the roadmap opens with the same open command | E (`60c65243`): it reads the tick's own `start` item (`open the change, one at a time`) |
| `delivery-train-after.test.mjs` | delivery-train docs: the documents follow | E (`60c65243`): the hint it matches carries `roadmap tick` (D-9) |
| `change-loop.test.mjs` (now `change-loop-release-note.test.mjs`, split by the base, `ce6a9466`) | fresh-base-check 11: the docs and the skills state the rule of the fetch | E (`60c65243`): the flow document's sentence names `tick`, `helper-next` and `next` as the verbs that fetch the base; the merge `ce6a9466` carried the edit into the split file |
| `roadmap-loop-followups.test.mjs` | followups AC-13 name: sessionName gives the start's name, [a-z0-9-] and at most 24 characters | R (`9191dc3a`, deleted): `sessionName` went with the session starts |
| `roadmap-loop-followups.test.mjs` | upfront AC-2 entry: a session whose first message is typed is refused | R (`9191dc3a`, deleted): `entryDecision` is gone |
| `roadmap-loop-followups.test.mjs` | upfront AC-13 guard: the check's prompt reads as no typed command and the roadmap run goes on | R (`9191dc3a`, deleted): the periodic check is gone; the tick's envelope is `conductor locks` and `tick-gate AC-3 ` |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | remote AC-8 next: each ready line goes to the answering machine with the fewest open changes | R (`9191dc3a`, deleted): a conducted run opens every item on this machine (D-13) |
| `roadmap-loop-upfront.test.mjs` (split by the base into `roadmap-loop-upfront-{check,board}.test.mjs`, `ce6a9466`) | blocked-why-held AC-5 a freed place wakes no change whose hold the run file records | R (`9191dc3a`, deleted): it came with the base and asserts the session `wake` action, which D-12 removes; the merge `ce6a9466` keeps it deleted |
| `roadmap-named.test.mjs` | D-3 entryDecision claims a ticket minted in the alpha run file | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-3 entryDecision refuses a ticket recorded in no run file (guard of today, passes on the base) | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-3 entryDecision refuses a ticket that is not the one the alpha run minted | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-3 the stop of a claimed change session held for a place reads the alpha run | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-3 session-wait records and clears its wait in the change's run | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-6 check with --roadmap alpha acts on the alpha run | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-6 check with an unknown roadmap is a usage error and writes no file | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-6 check with an unknown round is a usage error and writes no file | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-6 checkPrompt of a default run is today's prompt (guard of today, passes on the base) | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-6 checkPrompt with the default roadmap named adds no flag | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-6 checkPrompt of alpha adds --roadmap alpha only | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-6 checkPrompt of a round of alpha adds both flags | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-6 checkPrompt of a round of the default roadmap adds --round only | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | AC-6 the fewest-open choice counts the open changes of the other roadmaps (otherOpen) | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | AC-6 without otherOpen the choice is today's: the tie goes to this machine, then to the other (guard of today, passes on the base) | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | AC-6 otherOpen on this machine moves the first start to the other machine, and the tie goes back to this one | R (`9191dc3a`, deleted) |
| `roadmap-named.test.mjs` | D-6 <verb> without --roadmap in a session recorded on alpha is refused naming the flag and writes no file (the loop over the verbs) | E (`9191dc3a`): its `check` case goes with the verb (R for that case); the `next` and `hold` cases stay (K) |
| `roadmap-named.test.mjs` | D-3 runFileOfChange finds an id recorded in <field> of the alpha run (the loop over `RECORDS`) | E (`9191dc3a`): `tickets` and `startedSessions` leave `RECORDS`; `claims`, `holds` and `ownerWaits` join it |
| `roadmap-named.test.mjs` | D-3 session-next of a change on the alpha run reads the alpha run: held for a place | M (`9191dc3a`): renamed `D-3 helper-next of a change on the alpha run reads the alpha run: held for a place`; the dependency or place rule is kept |
| `roadmap-named.test.mjs` | D-3 session-next of a change on the alpha run records its place in the alpha file only | M (`9191dc3a`): renamed `D-3 helper-next of a change on the alpha run records its place in the alpha file only`; the dependency or place rule is kept |
| `roadmap-named.test.mjs` | D-2 session-next holds the plan of a change of alpha for a dependency written default/a | M (`9191dc3a`): renamed `D-2 helper-next holds the plan of a change of alpha for a dependency written default/a`; the dependency or place rule is kept |
| `roadmap-named.test.mjs` | D-2 session-next holds the plan of a change of alpha for a bare dependency | M (`9191dc3a`): renamed `D-2 helper-next holds the plan of a change of alpha for a bare dependency`; the dependency or place rule is kept |
| `roadmap-named.test.mjs` | D-2 session-next does not hold a change of alpha whose dependency is archived | M (`9191dc3a`): renamed `D-2 helper-next does not hold a change of alpha whose dependency is archived`; the dependency or place rule is kept |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 stepDownOf, with every session-run stage on the stage model, gives that model only when it is cheaper than the session and not the refused one | R (`9191dc3a`, deleted): the step-down goes (D-14) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 stepDownOf with the default table never gives haiku: from opus it gives sonnet or nothing at each stage of each script, and sonnet at the unit tests and the delivery | R (`9191dc3a`, deleted): the step-down goes (D-14) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 stepDownOf gives haiku once no session-run stage ahead needs more, and nothing while one does | R (`9191dc3a`, deleted): the step-down goes (D-14) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 stepDownOf gives nothing for a null stage, a stage with no valid model, and a refused floor | R (`9191dc3a`, deleted): the step-down goes (D-14) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 stepDownOf counts the approval only in the script that has it | R (`9191dc3a`, deleted): the step-down goes (D-14) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 a session on sonnet with its change at its unit tests or its delivery gets no switch, the retro ahead being on sonnet | R (`9191dc3a`, deleted): the step-down goes (D-14) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 a session on opus at its unit tests with review on opus in the table gets no switch, and with retro on haiku at the delivery from sonnet it gets haiku | R (`9191dc3a`, deleted): the step-down goes (D-14) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 no session is switched to haiku by the default table, whichever stage its change is at | R (`9191dc3a`, deleted): the step-down goes (D-14) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 a session on sonnet with its change at its retro and retro on opus in the table gets no switch, and no upward floor gives one | R (`9191dc3a`, deleted): the step-down goes (D-14) |
| `stage-models.test.mjs` (split by the base into `stage-models-{roadmap,table,spend,retry}.test.mjs`, `ce6a9466`) | stage-models AC-7 a stopping run returns no switch | R (`9191dc3a`, deleted): the step-down goes (D-14) |
| `stage-models.test.mjs` (now `stage-models-spend.test.mjs`, split by the base, `ce6a9466`) | stage-models AC-1 the flow document says what the model of each stage is: the key, the values, [1m], the retry, the step-down and its floor, the readout | E (`9191dc3a`): renamed `… the retry, the session-run stages, the readout`; the flow document names no step-down and no floor (D-14) |
| `change-loop-remote-state.test.mjs` | upfront AC-10 state: a running change queued for a place reads held-place with its board words and the title ⏳ <id> | M (`9191dc3a`): renamed `upfront AC-10 state: a change held for a place reads held-place with its board words and the title ⏳ <id>`; the state reads the change's hold (D-2) in place of `queued` and `waitsFor` |
| `change-loop-remote-state.test.mjs` | upfront AC-10 state: a running change queued by the load reads held-load | M (`9191dc3a`): renamed `upfront AC-10 state: a change held by the load reads held-load`; the state reads the change's hold (D-2) in place of `queued` and `waitsFor` |
| `change-loop-remote-state.test.mjs` | upfront AC-10 state: a plan stage whose dependency is not archived reads held-after naming it | M (`9191dc3a`): renamed `upfront AC-10 state: a plan stage held for a dependency not archived reads held-after naming it`; the state reads the change's hold (D-2) in place of `queued` and `waitsFor` |
| `change-loop-remote-state.test.mjs` | upfront AC-10 state: a change that holds a place, or has no queue entry and no waitsFor, gets no held reason | M (`9191dc3a`): renamed `upfront AC-10 state: a change with no hold, or a claim that runs it, gets no held reason`; the state reads the change's hold (D-2) in place of `queued` and `waitsFor` |
| `change-loop-remote-state.test.mjs` | upfront AC-10 state: a change waiting for the owner, blocked or waiting on GitHub keeps its state and title over a queue entry or a waitsFor | M (`9191dc3a`): renamed `upfront AC-10 state: a change waiting for the owner, blocked or waiting on GitHub keeps its state and title while a drive claims it`; the state reads the change's hold (D-2) in place of `queued` and `waitsFor` |
| `change-loop-remote-state.test.mjs` | change-state AC-3 state: the drawn mock-up waits for the owner with its gate phrase, as an end and as a declared wait | E (`9191dc3a`): its facts lose `sessionMode` and `started` |
| `change-loop-remote-state.test.mjs` | change-budget AC-1 state: the budget end waits for the owner with its gate phrase, as an end and as a declared wait | E (`9191dc3a`): its facts lose `sessionMode` and `started` |
| `change-loop-declared.test.mjs` | blocked-why-held AC-6 the devkit and devkit-session skills declare a hold with reply blocked why=held | M (`9191dc3a`): renamed `blocked-why-held AC-6 the devkit skill declares a hold with reply blocked why=held`; the session skill's half goes with the skill |

Rows above that `fbb5aa47` (phase 2) changed: the rewritten tests now carry new names, given here
against the name each row lists. `upfront AC-8 session-next: the roadmap of the main checkout says
which dependency is still unarchived` and `upfront AC-8 session-next: once the dependency is archived
and not merged, the step merges the default branch` (`roadmap-loop-followups.test.mjs`, M) are
`upfront AC-8 helper-next: …` with the same words; `upfront AC-9 session-next: a change outside a
session-mode run gets the change loop's action unchanged` (M) is `upfront AC-9 helper-next: a stage
that is no gate, no hold and no end comes as the change loop gave it, but for its title and the cap
sentence, and writes the place`; `upfront AC-10 command: the state command, session-next and the board
agree …` and `upfront AC-9 session-next: the place is decided again on the run file as read under its
lock …` (`roadmap-loop-upfront.test.mjs`, M) read `helper-next` in place of `session-next`; `followups
AC-3 run file: …` reads `… named in ADR 0013 decision 4 as its Notes amend it, and every field named
there is held`; `followups AC-13 run: a run from another session …` (E) drops `and gives them no
second session`.

Rows above that `148827a7` (phase 3) changed: the `change-loop-remote-state.test.mjs` rows of the state
command (`facts`, `AC-1 command`, the two `AC-4 command` tests that lose `changeSessions: true`, and
`S1 to S8`) and the `change-loop.test.mjs` hooks.json row, each with the edit in its Class cell; the
`sessionMode` and `started` cases they still pin stay until task 5.5, which edits those rows once
more. The new tests of the phase (`conductor locks`, `conductor AC-6`, `conductor writers`,
`tick-gate AC-3 hooks.json` and the held-place hook case, `guard.test.mjs` and
`roadmap-loop-conductor.test.mjs` additions) belong to the new files of the first table of D-15.
Phase 3 departed from the plan in three places. `guard.mjs` keeps its own copy of the envelope parsing
and the task-id hash (`ci` mode downloads `guard.mjs` alone, so it cannot import `tick-gate.mjs`), and a
`guard.test.mjs` test holds the two copies equal to `tick-gate.mjs`'s. `sessionMode` is still read by
`runFactsOf` until task 5.5 removes it. The reply phrases of the gates `review-round` (the dispute) and
`pr-decision` (the decision) show the dispute and the decision phrases in the state's reason (`S10` to `S13`).

Rows above that `60c65243` (phase 4) changed or added: each Class cell names the edit and the commit;
the twelve tests the table lacked (the skill and document tests that read the rewritten `## Roadmap`,
the hint with `roadmap tick` and the fetch sentence) are rows of their own. Phase 4 departed from the
plan in these places: `plugins/openspec/README.md` kept its `devkit-session` and `Skill` hook rows
until task 5.4 removed the skill; the devkit skill's `Never` item about crons is rewritten as D-9
quotes it, with the items about change sessions gone; the start-anyway stays in the typed command;
`roadmap-owner-line` has one use, the typed session's line; `openspec/config.yaml`'s grill rule is
D-9's text, quoted; `docs/openspec-flow.md`'s "A session per change" paragraph is rewritten for the
conductor and kept, because `followups ADR 0014: the documents follow` reads it; and
`docs/coordination-design.md`'s paragraph "Opening every change at the start" is kept with its
Superseded line (D-16).

Rows above that `9191dc3a` (phase 5) changed: the tests it deleted are class R with `deleted`; the
ones the table classed E, M or K and the phase deleted say `the table said …` (`followups AC-13 next:
a reported session start …`, `followups AC-13 lock agent`, `followups AC-15 next: a refused session
start …`, `followups AC-14 skill`, `upfront AC-9 session-wait` and the two `upfront AC-9 lock stop`
rows of class M); the rewritten ones carry their new names. The `roadmap-named.test.mjs` tests that
the note above leaves to tasks 5.1 and 5.2, the ten `stage-models AC-7` tests of `stepDownOf` and the
session switch, and the other tests the phase deleted or rewrote are rows of their own. `decided()`
of `roadmap-named.test.mjs` and the `doNext` calls of the `fbb5aa47` rows read `next` with no
`--turn` since `9191dc3a` (the flag is gone, D-12). The conductor's own `conductor skill never` test
spells the removed skill's name in parts (`['devkit', 'session'].join('-')`), so the removal's `grep
-rln 'devkit-session' plugins/` prints nothing (task 5.5). The departures of phase 5 are under D-12.

The merge `ce6a9466` (`origin/multi-roadmaps` at its review round 1, carrying `main`) split four test
files this table names: `stage-models.test.mjs` into `stage-models-{roadmap,table,spend,retry}.test.mjs`,
`change-loop.test.mjs` into `change-loop-{next,guard-modes,release-note,open,post-merge}.test.mjs`,
`delivery-train.test.mjs` into `delivery-train-{next,boarding,depart,archives}.test.mjs` and
`roadmap-loop-upfront.test.mjs` into `roadmap-loop-upfront-{check,board}.test.mjs`, with fixture
modules beside them. A row whose test lives on names its file now beside the file it named; a row
whose test was deleted names the old file with the split. The merge's resolution kept this change's
side of each pinned test: the `train AC-22 openspec-only` tests (four) moved into
`delivery-train-next.test.mjs`, the hooks.json test of `change-loop-guard-modes.test.mjs` keeps the
`AskUserQuestion` matcher and `guard.mjs ask` with no `Skill` entry, the fresh-base-check 11 sentence
of `change-loop-release-note.test.mjs` names `tick` and `helper-next`, and the tests the phase
deleted that the base still carried (`upfront AC-4 lock agent: the coordinating session's triage for a
change on flow 1 is refused own-sessions`, the `stage-models AC-6` and `AC-7` tests of the session
model, the step-down and the switch, and `blocked-why-held AC-5`) stay deleted. Since the merge the new
modules `request-file.mjs`, `standing-answers.mjs`, `test-slots.mjs` and `tick-gate.mjs` are also
`direct` keys of `scripts/test-map.json`, each listing its own test file of the first table, and
`DIRECT_ENTRIES` of `plugins/openspec/hooks/test-suite.test.mjs` names the four.

The rows of phase 7 (the real-run fixes, D-26 to D-30, D-32 to D-35; D-36's, D-37's and D-38's rows are in those decisions themselves). No test file is added or moved. `scripts/test-map.json`
gets one edit, task 7.13's (below); before it, the map is not edited: every row's file is already a key's test for the module the
same commit edits (`guard.mjs` selects `guard.test.mjs`, `roadmap-loop-conductor.test.mjs` and
`tick-gate.test.mjs`; `roadmap-loop.mjs` selects `roadmap-loop-conductor.test.mjs` and
`roadmap-loop.test.mjs`; `tick-gate.mjs` selects `tick-gate.test.mjs` and
`roadmap-loop-conductor.test.mjs`; `docs/openspec-flow.md` selects `guard.test.mjs`; `change-loop.mjs`,
edited by task 7.5b in the commit that edits `roadmap-loop.mjs`, selects `roadmap-loop.test.mjs` and
`project-loop-rounds.test.mjs` but not the slow conductor file, which `roadmap-loop.mjs`'s key selects), and `roadmap-loop-fixtures.mjs` is edited in the commit that
edits `guard.mjs`. Tasks 7.10 and 7.11 add no file either: `guard.mjs`, `tick-gate.mjs`,
`roadmap-loop.mjs` and `change-loop.mjs` select their rows' files as above (`change-loop.mjs` also
selects `change-loop-next.test.mjs`), and the `devkit` skill's sentence of D-33 lands in the commit
that edits `roadmap-loop.mjs`. Tasks 7.12 and 7.13 add no file: their rows are in
`roadmap-loop-conductor.test.mjs`, which `roadmap-loop.mjs`'s key selects, and the export of
`OWNER_STEP` in `change-loop.mjs` lands in the commit that edits `roadmap-loop.mjs`; task 7.14 edits a
roadmap file, which selects no test. Task 7.13's whole-way test makes `roadmap-loop-conductor.test.mjs`
import `delivery-train-fixtures.mjs`, whose `files` key does not list it, and moves `bothOnTrain` and
`mergeTrain` into that module: the same commit adds `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
to the key `plugins/openspec/hooks/delivery-train-fixtures.mjs` of `scripts/test-map.json`, so a later
edit of the fixtures selects the conductor file. Task 7.15 adds no file and edits no map:
`guard.test.mjs` is already a test of the keys `guard.mjs`, `flow-check.mjs` and `change-loop.mjs`,
and `docs/openspec-flow.md` selects it too. For D-35 the pins were searched by function and by
value: `plainValue` (`flow-check.test.mjs:2062`), `unclosedQuote`, `trainUnclosed` and `liveUnclosed`
(no test by name), `trainSetting`, `liveSetting` and `readTrainSetting` (the `delivery-train config:`
tests, `guard.test.mjs:2167-2177`), and quoted values holding a backslash or a doubled quote in a
config text of a test (none). For D-34 the pins were searched by value and by field:
`why: 'boarded'` (only `roadmap-loop-conductor.test.mjs:996`), `waiting-train`
(`delivery-train-archives.test.mjs:341-350`, the loop's own end and reply; `roadmap-loop.test.mjs:543`,
`GATE_OF_WHY`'s table: both K, no row), `OWNER_STEP` (no test), `params: { why: 'train' }` and
`boardedHold` (`roadmap-loop-conductor.test.mjs`), and `train-end` with `merged`
(`roadmap-loop-conductor.test.mjs:949`, `:973`). The pins searched for each fix, by name and by field (CLAUDE.md): the header's
text and `envelopeOf`'s `header` option (`guard.test.mjs`, `roadmap-loop-conductor.test.mjs`,
`tick-gate.test.mjs`, `roadmap-loop-fixtures.mjs:240-241`); `record-delegated` and the `delegated`
hold (`roadmap-loop-conductor.test.mjs`, `tick-gate.test.mjs`, `guard.test.mjs`); a `start` action of
`helper-next` and the ids `precheck` reads (`roadmap-loop-conductor.test.mjs`); the note's text
(`tick-gate.test.mjs`, `roadmap-loop-conductor.test.mjs:223`, `guard.test.mjs`); the fetch sentence
(`change-loop-release-note.test.mjs`, `fresh-base-check 11`); for D-32, `sameRoot`, `tickRoot`,
`findRoot` with a worktree and "another root" (`roadmap-loop-conductor.test.mjs`, `tick-gate.test.mjs`,
`guard.test.mjs`: no `guard.test.mjs` test reads `roadmapRunOf` from a worktree); for D-33,
`taskIdOf`, `tickTaskId`, `task=installed:`, `task=exists:`, `task.id` and `roadmap-task-left`
(`roadmap-loop-conductor.test.mjs`, `tick-gate.test.mjs`; the `task.id` values of
`roadmap-loop.test.mjs:1676` and `guard.test.mjs:2213` are run-file fixtures no tag reader reads),
and the tests that render every message key (`change-loop-next.test.mjs`,
`project-loop-rounds.test.mjs`). A row is **new** (written first and
seen failing on the code before its task, unless the row says it pins what passes), **E** (edited, as
the class rule above) or **K** (kept, read and found to hold).

| File | Test | Decision | Kind |
|---|---|---|---|
| `roadmap-loop-conductor.test.mjs` | `conductor locks envelope run: the real first message of a firing, the tag first with no scheduler header, makes a run in roadmap tick, and so do probe 2's form and a header of other words` | D-26 | new: red on `tickRootOf`'s header test (null for `firingOf`) |
| `roadmap-loop-conductor.test.mjs` | `conductor locks envelope run: a first message whose content is a list of text blocks is read as their joined text, a list with a tool result is not, and the list form never reads a typed command` | D-26 | new: red (the array form gives no event today) |
| `roadmap-loop-conductor.test.mjs` | `conductor locks envelope run: no run without the line, with another task's tag, another root, the line outside the tag, or the text typed later` | D-26 | E: its assertion `'no scheduler header'` (`runOfTick(root, undefined, { header: 'A normal message' })` is null) goes, since a header is no longer asked for; the first new row asserts that case is a run. Invariant: a first message is a tick only through its tag and root line; layer: `guard.mjs`'s run detection; suite: the conductor tests |
| `roadmap-loop-conductor.test.mjs` | `conductor locks real firing: in a tick's session opened by the real first message, the stop with a live claim and no wait is refused once, a hand-off of each agent type round 2 recorded is judged for the claimed change, and a stage agent's stop without its file is refused once` | D-26 | new: red (each lock answers `no-run` today, as `proof/run-real-2/hook.jsonl` shows). Fixture fact: its change `a` carries `x-devkit-flow: 2` in `.openspec.yaml`, the pin `open` writes, since the hand-off rule allows `requirements-triage` only on flow 2; no lock rule changed (D-26) |
| `roadmap-loop-conductor.test.mjs` | `conductor locks envelope copies: guard's run detection and tick-gate's rootOfPrompt read the same root from the real firing, probe 2's form and the list form, and both refuse another task's tag` | D-26 | new: red on the real form and the list form for `guard.mjs` |
| `tick-gate.test.mjs` | the eight tests of the loop `for (const form of ['envelope', 'stored prompt'])`, `tick-gate AC-3 hook (<form>): …` | D-26 | E: the loop gains the form `real firing` (the `FIRING` constant), so each of the eight runs three times; the names gain `(real firing)`. It pins what passes: `rootOfPrompt` already reads the real form, so these cases pass before the task and hold the hook to the payload 28 firings showed |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-19 precheck: an id open refuses (one letter, archive) is blocked cannot-open with the name-invalid reply, its owner line and its declared entry, and its claim released, in one write` | D-27 | new: red (`precheck` answers `check: delivered` today) |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-19 helper-next: a claimed id open refuses ends blocked cannot-open with the name-invalid reply and releases the claim in the same write, whatever its dependency, and the next tick claims the next item` | D-27 | new: red (`helper-next` gives `start` today) |
| `roadmap-loop-conductor.test.mjs` | `conductor skill tick: a precheck that answers name-invalid ends the drive, with nothing more run` | D-27 | new: red (the skill's `precheck` item names `reuse`, `branch-taken` and `delivered` only); it lands in the commit that edits `roadmap-loop.mjs` (task 7.3) |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-19 precheck: a branch parked on origin that holds the change's folder is reused, one without it is branch-taken, none asks whether the base delivers it` | D-27 | E: the ids `z`, `y`, `x` become `zz`, `yy`, `xx` (one letter is now `name-invalid` for `precheck`). Invariant unchanged: reuse, branch-taken, check; layer: `precheckCmd`; suite: the conductor tests |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-19 precheck: a local branch that holds the folder is reused, and no origin reads only the local branches` | D-27 | E: the ids `z`, `w` become `zz`, `ww`, as the row above |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-21 helper-next: with this machine holding more open changes than avel the item opens here, with no machine named` | D-27 | E: the roadmap `a`, `b`, `c` becomes `aa`, `bb`, `cc` (the `start` it asserts is for an id `open` accepts). Invariant unchanged: the opening is on this machine with no machine named; layer: `openingOf`; suite: the conductor tests |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-21 helper-next: with the machines setting listing avel and this machine loaded, the item is held load and never opened for avel` | D-27 | E (found when 7.3 was built): the roadmap `a` becomes `aa`, so D-27's name test, which comes before the `load` hold, does not end the item `cannot-open`. Invariant unchanged: a loaded machine holds the item `load` and the machines setting never places it on `avel`; layer: `openingOf`; suite: the conductor tests |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-4 helper-next: an unopened line whose dependency is not archived is held after, and one on no line is blocked` | D-27 | E: the roadmap `a`, `b (after: a)` becomes `aa`, `bb (after: aa)`, since D-27's name test comes after the `not-on-roadmap` end and before the `after` hold (`zz` stays: it is on no line). Invariant unchanged: the dependency hold and the end of a line not on the roadmap; layer: `openingOf`; suite: the conductor tests |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-8 tick: a record-delegated action handed once and not carried out is not handed again before a ready item is claimed, the claim clears its mark, and the next tick hands it again` | D-28 | new: red (rule 2 hands it at every tick today) |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-8 tick: with nothing else claimable a record-delegated action not carried out is handed again, and a delegated item is never claimed` | D-28 | new: red on the second half once rule 2 skips a handed hold (rule 4 would claim the delegated item) |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-5 tick-recorded: clears the delegated hold of a change; a tick with a delegated hold and no live claim gives the record-delegated action` | D-28 | K: the printed action has no `handedAt` (it lives in the hold's `params`), and `tick-recorded` deletes the hold, so `T2` still claims `a` |
| `roadmap-loop-conductor.test.mjs` | `conductor skill tick: a record-delegated action the session does not record runs no record-delegated and no tick-recorded, and the tick runs once more` | D-28 | new: red (the skill's item has no such sentence). The `plugins/openspec/skills/devkit/SKILL.md` key does not list this slow file, so the sentence lands in the commit that edits `roadmap-loop.mjs` (task 7.4), whose key selects it |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-19 helper-next: a change its worktree archived on chore/archive-<id> after its merge, with the main checkout behind origin, is not opened again, and one whose folder is only on the fetched origin is not opened either` | D-29 | new: red (`helper-next` gives `start` today, as `proof/run-4.md` saw) |
| `roadmap-loop-conductor.test.mjs` | renamed `conductor AC-19 helper-next: a change its worktree archived on chore/archive-<id> after its merge, with the main checkout behind origin, is not opened again, and one whose folder is only on the fetched origin ends blocked base-only naming the folder, its claim released in the same write` | D-29 | E (task 7.5b, test first): the row above as written by 7.5 asserts only `kind !== 'start'` and no `request`, and lets `item-b` pass on the exit-3 error. The `item-b` half now asserts exit 2, `[out.kind, out.end, out.params.base]` equal to `['end', { state: 'blocked', why: 'base-only' }, 'main']`, the reply equal to `render('en', 'blocked', { id: 'item-b', why: 'base-only', base: 'main' })` and holding `openspec/changes/item-b` and `origin/main`, and, read once after the call, `holds['item-b']` `{ kind: 'blocked', params: { why: 'base-only' } }` (with its `at`), `ownerWaits['item-b']` a `decision` line whose question is the reply, `declared['item-b']` `{ state: 'blocked', why: 'base-only', params: { base: 'main' } }` and `claims['item-b']` undefined; then a tick claims no `item-b`. Red at 0d8c4764 (exit 3, no hold, the claim live). The `item-a` half is unchanged. Invariant: a change only the fetched base holds is never opened, and its drive ends with the claim released; layer: `helperNext`; suite: the conductor tests |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-19 helper-next: a change archived only on the fetched origin, in no checkout of the clone, ends archived and releases its claim in the same write` | D-29 | new (task 7.5b): `item-c`'s archived folder `openspec/changes/archive/2026-11-29-item-c/` pushed from another clone, the clone not fetched, `item-c` claimed; asserts exit 0, `[out.kind, out.end]` equal to `['end', { state: 'archived', why: 'archived' }]`, `holds['item-c'].kind` `archived` and `claims['item-c']` undefined. Red at 0d8c4764 (exit 3 on `no change named item-c, active or archived`) |
| `roadmap-loop.test.mjs` | `roadmap-loop replies: a blocked line renders every blocked reason in both languages` | D-29 | K: it renders every `blocked-why.` key of both tables with `BLOCKED_PARAMS`, which holds `id` and `base`, so it renders `base-only` once the key is in both tables |
| `project-loop-rounds.test.mjs` | `project-loop start: every new message key renders in both languages with no internal term` | D-29 | K: `base-only` is not one of its `NEW_KEYS`; its last assertion, the same keys in `en` and `pt-BR`, holds with the key in both tables. Both `change-loop.mjs`'s and `roadmap-loop.mjs`'s keys select it |
| `roadmap-loop.test.mjs` | `fresh-base-check 21: helper-next fetches the base once per call before it judges its change, and a fetch that fails judges from the local copy` | D-29 | new: red (`helper-next` fetches nothing today); the `gitShim` of `fresh-base-check 12` counts the fetches |
| `change-loop-release-note.test.mjs` | `fresh-base-check 11: the docs and the skills state the rule of the fetch` | D-29 | K: its sentence already names `helper-next`; the code now does what it says |
| `tick-gate.test.mjs` | `tick-gate AC-3 hook (<form>): an unset setting is left out of the tick call` | D-30 | E: renamed `tick-gate AC-3 hook (<form>): an unset setting is left out of the tick call, and the note's second line names each default the tick then uses and where to set it`; red first: it asserts the line with all three left out and with only the language left out, and the defaults equal to `normalizeLang(undefined)` and `DEFAULT_LIMIT`. Invariant: the call carries only the settings the hook got; layer: `noteOf`; suite: the hook's tests |
| `tick-gate.test.mjs` | `tick-gate AC-3 hook (<form>): an item ready, a run done and a run stopping with no live claim let the firing through with the tick's note` | D-30 | K: all three settings are set there, so the note has no second line and still ends `never ask anything.` |
| `guard.test.mjs` | `conductor docs settings: the conductor paragraph of docs/openspec-flow.md says where the tick's options are read and that a project-scope install sets them in the project's settings env` | D-30 | new: red (the paragraph has no such sentence). In `guard.test.mjs`, which the `docs/openspec-flow.md` key of the map lists (a document key lists no slow test, and `roadmap-loop-conductor.test.mjs` is slow) |
| `roadmap-loop-conductor.test.mjs` | `conductor locks envelope run: a tick's session whose hook payload's cwd is a linked worktree of the root, as after the drive's cd, is the same run, and a linked worktree of another root is not` | D-32 | new: red at 5d16c21c (`roadmapRunOf` is null from the worktree). The worktree is added with `git worktree add` under `<root>/.claude/worktrees/a`, the other root's under its own `.claude/worktrees/`; both cwd forms, the main checkout and the worktree, give `{ command: 'roadmap tick', stopping: false }` |
| `roadmap-loop-conductor.test.mjs` | `conductor locks real firing: from the claimed change's worktree, the payload's cwd after the drive's cd, the stop with a live claim and no wait is refused claim-open once and a hand-off is judged for the claimed change` | D-32 | new: red at 5d16c21c (`allow no-run`, the offline reproduction of defect 7: the same `Stop` payload from the main checkout gives `refuse claim-open`) |
| `roadmap-loop-conductor.test.mjs` | `conductor locks envelope run: no run without the line, with another task's tag, another root, the line outside the tag, or the text typed later` | D-32, D-33 | K: another root is another repository (another common dir), and `taskIdOf(other)` and `other-task-1` fail `isTaskIdOf` for `root` |
| `tick-gate.test.mjs` | `tick-gate AC-3 hook (<form>): nothing ready blocks, from the main checkout and from a worktree` | D-32 | K: `tick-gate.mjs`'s `sameFolder` is not changed (the prompt hook reads only the firing's first prompt, at the task's working directory); the prompt names the folder it is fired from |
| `roadmap-loop-conductor.test.mjs` | `conductor locks envelope copies: guard's run detection and tick-gate's rootOfPrompt both read a tag named the root's task id followed by -<n> (one to four digits, no leading zero), from the real firing and probe 2's form, and both refuse -0, -02, five digits and that suffix on another root's id` | D-33 | new: red at 5d16c21c (both readers are null for `<taskIdOf(root)>-2`) |
| `tick-gate.test.mjs` | `tick-gate AC-3 hook: a tag named the root's task id followed by -2 lets a ready firing through with the tick's note, in the envelope and the real firing, as the id itself does` | D-33 | new: red at 5d16c21c (the hook prints nothing) |
| `tick-gate.test.mjs` | `tick-gate AC-3 hook: a tag of another task's name prints nothing` | D-33 | E: renamed `tick-gate AC-3 hook: a devkit-roadmap-tick tag whose name is neither this root's task id nor it with -<n>, its line naming this root, blocks with the reason naming the task and logs task-id-unread; a tag of another task's name or a line of another root prints nothing`. Its first case, `ENVELOPE(world.main, 'devkit-roadmap-tick-other-12345678')`, now asserts the block and its reason, and, with `DEVKIT_HOOK_LOG`, the line `{ mode: 'prompt', decision: 'block', why: 'task-id-unread' }`; `some-other-task` and a `devkit-roadmap-tick-other-12345678` tag whose line names `join(world.base, 'elsewhere')` print nothing and log nothing. Red first on the block. Invariant: a firing of this project's tick envelope is never let through silently, and any other prompt prints nothing; layer: `gate`; suite: the hook's tests |
| `tick-gate.test.mjs` | `tick-gate AC-3 hook: DEVKIT_HOOK_LOG gets one JSON line per decision, none for a prompt it ignores` | D-33 | K: its prompts are the computed id's envelope and `hello` |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-2 run: --after task=installed:<taskId>-2 records the id the app gave, and the run's end names that id to delete` | D-33 | new: it pins what passes (`taskReportOf` and `runCmd` already record the reported id, and `roadmap-task-left` names `run.task.id`), seen passing at 5d16c21c, so the next rule keeps it |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-2 run: --after task=installed:<id> or task=exists:<id> with an id that is neither the action's taskId nor it with -<n> records nothing and prints the reply roadmap-task-id-unread` | D-33 | new: red at 5d16c21c (the id is recorded). Asserts exit 0, the stdout equal to `render('en', 'roadmap-task-id-unread', { id, task })` and the run file unchanged, for `devkit-roadmap-tick-other-12345678`, `<taskId>-02` and `<taskId>x` |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-2 run: typed after an end with the old task listed gives install-task, and its exists report records the same id` and the other `installed(root, …, id)` callers | D-33 | K: each reports the action's own `input.taskId` |
| `roadmap-loop-conductor.test.mjs` | `conductor skill typed: a listed task with the taskId or the taskId followed by -<n> is the run's task, and a taskId the app gives as taken is created once with the id it offers and reported as given` | D-33 | new: red (the skill's `install-task` item names only `input.taskId` and "exactly as given"). The `plugins/openspec/skills/devkit/SKILL.md` key does not list this slow file, so the sentence lands in the commit that edits `roadmap-loop.mjs` (task 7.11), whose key selects it |
| `roadmap-loop-conductor.test.mjs` | `conductor skill typed: the typed command loads the scheduled-task tools, installs the one task, watches the owner list and says the @run line once` | D-33 | K: its patterns (`--after task=exists:<id>`, `--after task=installed:<id>`, `--after task=refused`) stay in the item |
| `change-loop-next.test.mjs` | `change-loop replies: no internal term in either language` | D-33 | K: it renders `roadmap-task-id-unread` with the sample `id` and `task`; the text names no file, option, internal word or backtick, and the two languages differ |
| `project-loop-rounds.test.mjs` | `project-loop start: every new message key renders in both languages with no internal term` | D-33 | K: `roadmap-task-id-unread` is not one of its `NEW_KEYS`; the same keys in `en` and `pt-BR` hold with the key in both tables |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-18 helperEnd: the loop's boarded end, waiting-train as decide gives it for a change's boarded step and an archive's, is the boarded hold with no owner line` (was `conductor AC-18 helper-next: a boarded end is the boarded hold, not an owner line`) | D-34 | edited: red at 9fa54e09 (the hold `owner` and a line of gate `train`). The end is built by `test-fixtures.mjs`'s `run` (change-loop's `decide`) with `rowOf('boarded', { number: 7 })` at the delivery stage, and again with `archiving: true`; the test first asserts that `end.why` is `waiting-train` and equals `OWNER_STEP.boarded`, so no hand-made `why: 'boarded'` is left |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-18 tick: after helperEnd records the loop's waiting-train end in the run file, localFacts reads boarded, tickReady gives @train and the next tick claims the train, not the next item` | D-34 | new: red at 9fa54e09 (`boarded` false, the tick claims `b`). A conducted run of `[ ] a`, `[ ] b` with two places and `a` claimed; the decide-built end recorded through `helperEnd` inside `patchFile`; then `localFacts(root, …).boarded`, `tickReady(…).ready` and the tick's `claim.train` |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-18 train-end: a merged train deletes the boarded hold of every run file's changes, and the next tick claims the carried change and dispatches no train` | D-34 | new: red at 9fa54e09 (the holds stay `boarded`, the tick claims a train again). A default run and an `alpha` run, each with one change held `boarded`; `train-end --kind merged`; both holds gone, `localFacts(…).boarded` false, the tick's claim a change |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-18 train-end: a change a merged train carried is claimed by the next tick, and its drive reaches its retro, or the close of its pull request GitHub left open` | D-34 (defect 10) | new: red at af6cb407 (the next tick claims the train again). The whole way of D-34's "Defect 10's test goes the whole way": `bothOnTrain` and `mergeTrain` of `delivery-train-fixtures.mjs` on its simulated GitHub, the conducted run on `p.t.main`, `alpha` and `beta` held `boarded`, the train's claim, its merge, `train-end --kind merged`; then no `boarded` hold, the ticks claim `alpha` and `beta`, and `helper-next` prints `alpha`'s retro session (`kind` `session`, `step` and `stage` `retro`) and `beta`'s `close-boarded-pr` |
| `delivery-train-after.test.mjs` | every test that calls `bothOnTrain` or `mergeTrain` (the P3 `delivered`, P4 `trainFacts` and phase 5 tests) | D-34 (defect 10) | K: the two helpers move to `delivery-train-fixtures.mjs` (exported), unchanged apart from `bothOnTrain`'s new `roadmap` option (defaulting to `project`'s `# Roadmap`) and its new `staged` option (default `false`, passed to `addChange` and `prove`, which write the same files as before when it is off), and the file imports them; no assertion changes |
| `guard.test.mjs` | `conductor AC-18 settings: a double-quoted value reads \" as a quote and \\ as a backslash, so the train is the whole command` | D-35 | new: red at af6cb407 (`node -e \`) |
| `guard.test.mjs` | `conductor AC-18 settings: an escaped quote closes no value, so a train ending in \" is refused, and a single-quoted value reads '' as a quote` | D-35 | new: red at af6cb407 (the suite `npm test \` with no problem; `it`) |
| `guard.test.mjs` | `conductor AC-18 settings: flow-check reads with guard's plainValue, and the file's train reaches readTrainSetting and readDevkitSettings whole` | D-35 | new: red at af6cb407 (two functions; `node -e \`) |
| `delivery-train-boarding.test.mjs`, `flow-check.test.mjs`, `guard.test.mjs`, `change-loop-remote-state.test.mjs` | the `delivery-train config:` tests, `stage-roles flow settings: plainValue is the rule of the devkit block, moved to the checker`, `conductor AC-22 live setting: …` and `change-budget AC-5 a quoted value, a comment and an unclosed quote read the number` | D-35 | K: their values hold no `\"`, `\\` or `''`, so they read as before |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-18 train-end: a change left with why red is blocked with train-red and its line, and one left with why conflict is claimable again`, `conductor AC-18 train-end: a departed train holds github …` and `conductor AC-18 train-end: an owner end writes the @train line …` | D-34 | K: the drop runs before the left changes' writes, so `red` still ends `blocked` with `train-red`; `departed`, `owner` and `base-red` delete no `boarded` hold |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-18 tick: a boarded change gives a train claim before any change …` and `conductor AC-18 tick: a boarded change of alpha and one of the default run give one train claim …` | D-34 | K: their hand-written `boarded` hold is a hold kind (`run-file.mjs:145`) in the shape `helperEnd` writes after the fix |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-4 helperEnd: the loop's GitHub waits, built by decide (checks, merge, archive-merge, train, silent), are the github hold with no train mark and a recheck in ten minutes` | D-34 | new: pins what passes, seen passing at 9fa54e09. The steps `wait-checks`, `wait-merge`, `wait-merge` with `archiving: true`, `on-train`, `wait-train`, and `stop-merge-setup` with `offline: true`; each asserts `end.why` `waiting-github` and its `params.what`, then the hold's kind `github` and `params` `{}` |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-15 sweepRun: a github hold of the loop's train wait is renewed while the change still waits on GitHub and dropped once it does not, whatever the train record says` | D-34 | new: pins what passes. The hold `helperEnd` writes from the decide-built `on-train` end, swept with `waiting` true, then false, and `trainBusy` true both times |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-22 train-merge: a merge step is held while the train claim is live or its hold is github …` and `conductor AC-15 sweepRun: a github hold held for the train waits for the train, not for GitHub` | D-34 | K: `mergeGate`'s real end through `helperEnd` gives `params.why` `train`; the literal `'train'` of their fixtures is `HELD_FOR_TRAIN`'s value |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-7 helperEnd: the loop's archived ends, built by decide (an archived report, the archive's archived step), are the archived hold with no owner line` | D-34 | new: pins what passes, seen passing |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-7 helperEnd: the loop's other blocked ends, built by decide (merge-setup, previous-script, no-place), are the blocked hold naming that reason with one owner line of gate decision` | D-34 | new: pins what passes, seen passing. `merge-setup` from `rowOf('stop-merge-setup')`, `previous-script` from a report of the previous script, `no-place` from `facts.place` `{ taken: false, held: 1, places: 1, machine: 'avel' }` with a step of the implementation stage |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-20 escalation: a not-delivered end is the escalated hold, its request names it, …` | D-34 | edited: its end is the decide-built K2 end (`after` the proposal's hand-off at an earlier fingerprint, the stage pending `no-file`, as `change-loop-next.test.mjs:616` builds it) in place of `blockedAct`; pins what passes, seen passing |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-4 helperEnd: a held place, load or dependency …`, `conductor AC-4 helper-next: an unopened line whose dependency is not archived is held after, and one on no line is blocked`, `conductor AC-19 precheck: an id open refuses …` and `conductor AC-19 helper-next: a change its worktree archived … base-only …` | D-34 | K: they feed `sessionDecide`'s, `openingOf`'s, `nameInvalidEnd`'s and the stand-in's real actions already |

The pin rule for the records (D-16): before a task adds a `- Amended by` or `- Status:` line to an
ADR, it greps the test files for that ADR's file name and for anchored patterns on its header
(`^- Amended by`, `^- Status:`, a regex ending in `$`); the rows above are the result at `6f03a57`,
ADR 0022's and ADR 0026's file names included (`guard.test.mjs`, `release-note.test.mjs`,
`change-loop-declared.test.mjs`, the last citing ADR 0022 decision 8 in a fixture string only: K).
`openspec/config.yaml`'s ADR list is not edited by this change (its `amended by <n>;` entries are the
delivery's, once the record has its number), so the guard test that reads ADR 0026's entry there holds.

### D-16 The records and the docs (AC-12)

- `docs/adr/0021-a-roadmap-run-opens-every-change-at-its-start.md`: `- Status: superseded by ADR
  0044 (0044-helper-conductor.md)`.
- `- Amended by ADR 0044 (0044-helper-conductor.md)`, after the last `- Amended by` line of
  the header, in ADR 0004, 0006, 0010, 0011, 0013, 0014, 0017, 0020, 0022, 0023 and 0026 (the
  record's Amends list), and in ADR 0008 (decision 1 for a roadmap run: the review round's Workflow
  from the tick's session, D-1); ADR 0013 also
  gets D-2's Note.
  ADR 0022 is amended in decision 4 (the tick dispatches the train, D-21) and ADR 0026 in decision 1
  and its Negative consequence's mitigation (the cap, D-25).
- `docs/openspec-flow.md`: the roadmap paragraphs "Opening every change at the start", "The periodic
  check and the cleanup", "What it decides and says" and "The locks" are rewritten for the conductor
  (the task, the tick, the gate, the tick's drive, the lines, the standing answers, the end the owner
  deletes the task at); `docs/coordination-design.md`'s
  paragraph "Opening every change at the start" gets a dated line saying `ADR 0044`
  supersedes it and how a run goes now; `docs/roles.md`'s coordinator row names the tick's session
  and its drive of one claimed change; `plugins/openspec/README.md` drops the `devkit-session` rows and the `Skill` hook row and
  adds `tick-gate.mjs`, `standing-answers.mjs`, `test-slots.mjs`, the two settings of D-25 and the
  tick's drive (the hook's note, the run detection by the envelope); `docs/openspec-flow.md` also gains the test capacity (the caps, their settings, `test-run`,
  the ledger) in its roadmap part; `docs/catalog.md` is regenerated with
  `python3 scripts/gen-catalog.py`.
- No task numbers the record, bumps a version, writes `CHANGELOG.md` or moves a CI pin: `release.md`
  holds the release, and the delivery writes them at the merge (ADR 0034).

### D-17 The request files (AC-14)

`openspec/changes/<id>/requests/<n>-<slug>.md`, `<n>` counting from 1 in the folder, `<slug>` the
gate id or `decision`. Written by the helper through `roadmap-loop.mjs request --change <id> --gate
<g> --file <scratch path>` (the CLI copies a file the helper drafted in the session's scratch folder,
checks its shape and writes it), never by hand. Shape, each heading required:

```
<!-- devkit-request gate=<g> at=<ISO time> -->
# Request <n>: <one line>

## Question
## Facts
## Recommendation
```

The answer is `requests/<n>-<slug>.answer.md`: `<!-- devkit-answer by=<owner|delegated> line=<the
standing answer's line, or none> at=<ISO time> -->`, then `## Answer` and the words. It is written by
`roadmap-loop.mjs answer --change <id> --request <n> --by owner|delegated [--line <k>] --words <text>`
only: the owner's typed answer in the typed session, or a tick's delegated answer (D-8). The guard
classes `requests/*.answer.md` as main-session only, as it classes `approval.md`. `owner-wait` (D-7)
becomes `request` plus the owner line: every line for the owner names its request (`ownerWaits[id].request`),
and the grill's questions are the request's `## Question` list. A request whose gate the standing
answers delegate gets no owner line: the hold is `delegated`. A request file never leaves the
change's folder; on another machine it reaches this one only through the change's pushed branch
(the board reads it there with the claims). Parser: a request missing a heading, or with an
unclosed fence, is refused by `request` with exit 3 and the heading it lacks; an answer file that does
not parse reads as no answer.

### D-18 The sweep of a tick (AC-15)

`tick` (D-6) gains a step before its rule 2, in one call: for each id of `run.queue` with no live
claim, read its state with `change-loop.mjs`'s `changeState` (the state command's function, with the
GitHub reads the state command makes) and update its hold: a `github` hold whose wait ended is
dropped, a change archived gets `archived` (a boarded one gets `boarded` from its drive's end, D-34), a stale claim is deleted (the
change then has no hold and is claimable). Then every request with no answer whose gate is
delegated is answered (`record-delegated`, D-8). Then the claim. "Resumes one that stopped with work
left": a change with no claim, no hold and a ready next action is claimable by rule 5 of D-3.

### D-19 The plan approval's summary and its words (AC-16)

When `helper-next` reaches `stop-plan-approval`, the helper writes the request of D-17 with a
`## Summary` section in place of `## Facts`: at most 12 non-blank lines, naming what is built, the
acceptance criteria ids, the records of `decisions.md`, the files, and the risks. `request` refuses a
summary of more lines (exit 3, `summary-too-long`, the count), so the helper writes it again. The
typed session shows the summary as the approval's question; `answered` writes `approval.md` through
the `stop-plan-approval` row with the owner's words (or the delegated words of D-8) cut at 200
characters, as the row already says ("up to 200 characters"); `answer` cuts its `--words` at 200 for
the approval gate too. The `ship-change` rows `stop-plan-approval` and `stop-retro-answers` gain: "In
a conducted roadmap run the summary is the request's `## Summary`; a delegated gate is written by the
tick's session with the words `delegated to <who> in openspec/standing-answers.md:<line>:
"<quote>"`", and the row's sentence "Never write it ... from a cron-started run without the owner's
message" ends "..., except a gate the standing answers delegate by name, recorded by the tick's
session as above".

### D-20 The sibling order (AC-17)

`roadmap-loop.mjs siblings --change <id>` prints the queued changes whose `tasks.md` names, in
backticks, a repository path that `<id>`'s `tasks.md` also names (paths that exist at the base, or
under `plugins/`, `docs/`, `scripts/`, `openspec/specs/`), with the shared paths. Unterminated input:
a missing `tasks.md` names no path; an unclosed backtick ends the line's scan. When it prints any,
the approval (typed or delegated) adds one line after `- Owner's words:`: `- Siblings: <b> (<first
shared path>[, +<k> more]); order: <the owner's order, else "the second to reach its pull request
merges the base first">`, cut at 200 characters. `approval.md`'s readers (`deliver-check.mjs`, the
`approval` header check) read only the lines they name, so one more line changes no checker answer;
a conductor test pins that.

### D-21 The train's dispatch (AC-18)

`helper-next` maps the boarded end (`waiting-for-owner` with the key `waiting-train`, the loop's
`OWNER_STEP.boarded`, which it gives in a train project; D-34 corrects "the reason `boarded`" this
sentence said) to the hold `boarded`, not to an owner line. `tickReady` gives `@train`
before any change (D-3 rule 4a); `tick` then claims `train.claim` (same live and stale rules) and
prints `{ claim: { train: true, root } }`. The tick's session drives `train-loop.mjs` itself, as the
`## Train` part of the devkit skill does for `/devkit train`, up to the train's end, records it
with `train-end --kind <k> [--change <id> --why <w>]...` and releases the claim in that one
`updateRun`. The train's ends (`train-loop.mjs`'s `result` and `left`, `train-loop.mjs:346-400`):

| Train end | Recorded | Next |
|---|---|---|
| departed, its pull request's checks running | `train.hold = { kind: 'github', at, recheckAt: now + 10 min }` | the sweep (D-18) reads the pull request; its merge archives the boarded changes |
| merged | `train.hold = null`, and every `boarded` hold of the clone's run files is deleted (D-34): a carried change goes on to its retro at its next claim, and its archive boards the next train | rule 4a dispatches again only for a change boarded since, which its own drive holds `boarded` again |
| needs the owner (a `trunk` model's merge) | `ownerWaits['@train'] = { gate: 'merge', … }`, `train.hold = { kind: 'owner', at }` | `answered --change @train --gate merge` clears both, as for a change (D-8) |
| `base-red` (the base itself fails) | `ownerWaits['@train'] = { gate: 'decision', questions: ['the base is red'] }`, `train.hold = { kind: 'owner', at }` | the same; no train is dispatched while it stands |
| a change left with `why: red` (the bisection named it) | that change's `boarded` hold becomes `blocked` with `params.why: 'train-red'`, and its owner line of gate `decision` (D-7) | the others depart on the train as `train-loop.mjs` builds it |
| a change left with `why: conflict` | that change's `boarded` hold is deleted | the next tick claims it, and `helper-next` merges the base as for any change |

`readRun` keeps the `@train` key of `ownerWaits` beside the change ids; `answered` and `pushed` accept
`--change @train`. The train is the clone's, whatever runs are under way: `train` and
`ownerWaits['@train']` live only in the default run file (D-2), a boarded change of any run makes the
train ready (D-3's `facts.boarded`), and `train-end` writes the `blocked` or deleted hold of a left
change in that change's own run file (`runFileOfChange`), in its own `updateRun`. The tick
dispatches a train only while no `train.claim` is live, so "a change that boards while a train runs
waits for the next" (ADR 0022 decision 4) holds. `ADR 0044` decision 12 amends ADR 0022
decision 4 for a conducted run only: a run file with no `task` dispatches nothing, and outside a
conducted run the train departs only on a typed `/devkit train`. The train's `depart` and
`update-train` commands run inside the whole-suite slot of D-25 with the train's priority: the tick's
session runs `detail.command` as `roadmap-loop.mjs test-run --train --kind suite -- <detail.command>`, with the
Bash tool's background option as the `## Train` part says.

### D-22 The check before an opening (AC-19)

When the decided action of a queued item is its opening (`start`), the helper's first steps are
`roadmap-loop.mjs precheck --change <id>`, which runs locally `git branch --list <id>` and, with the
network, `git ls-remote --heads origin <id>`:

- A branch here or on `origin` holding `openspec/changes/<id>/` → `{ reuse: <ref> }`: the helper adds
  the worktree from it (the `worktreeOn` path) and goes on from its files; no `open` runs.
- A branch with no change folder → `{ blocked: 'branch-taken' }`, the existing blocked reason.
- None → `{ check: 'delivered' }`: the helper hands `devkit-core:codebase-researcher` the roadmap
  line's text with the brief "Does the code at the base already deliver this? Answer `delivered` with
  the file and line that show it, or `not-delivered`". On `delivered`: `roadmap-loop.mjs skip --change
  <id> --source <file:line>` records the hold `skipped` and a request with gate `decision` (the owner
  confirms, then ticks or removes the line; dependents wait for the archive, as `after:` reads only
  the archive). On `not-delivered`: `open` as today, then the push of D-13.

### D-23 The escalation's re-hand (AC-20)

When a planning stage agent ends with an escalation (the stage file not delivered, its report naming
the question, the existing `blocked` end with the reason `not-delivered`), `helper-next` records the
hold `escalated` and the helper writes the request of D-17 with gate `decision`, the escalation's
question, the facts it cites and the planner's recommendation; the hold names the request. Its answer
(the owner's, or a delegated one) is written by the answering session into the answer file and, as a
new item, into `requirements.md` under `## Reopened` (`- <question> → <answer> (source: requests/<n>-…
.answer.md)`), both in one `answer` call. `tickReady` makes the item ready once the answer file exists and
`requirements.md` holds the `## Reopened` item that names it (`ADR 0044` decision 3); the tick deletes the hold
and its helper's first call is `helper-next` with no `--after`, which hands the stage again from the
files (the loop's plain `next`, as the field fact 9 observed).

### D-24 What the host still has to show

Probe 2 (task 1.3, `proof/p2-result.md`) settled the envelope, the prompt form, the background
hand-offs, the Workflow and the run's status; the phase 3 run (task 3.6) measured headless the
blocked tick's cost and the note's arrival (`proof/p5-empty-tick.md`); the phase 6 real run (task
6.1) measures on a scheduled firing what D-1's table still leaves open: the blocked firing's cost as
the app counts it, the hook's note in a task's session, the hook's payload form, two runs at once,
the cron, the notification tool, the model of the task's session and any pause for a tool approval.
Meanwhile phases 2 to 5 build the regex with both payload forms (D-4), `*/5 * * * *` (D-5), the push
step's lookup (D-6) and no model choice for the tick's session (D-14).
Nothing else of D-17 to D-23 and D-25 depends on the host.

### D-25 The machine's test capacity (AC-22)

`ADR 0044` decision 13 (field fact 11: load 124 on a 14-core machine, from two whole
suites at concurrency 14 and four gates; field fact 12: train 22 ran two 25-minute whole suites for an
archive pull request of `openspec/` files only, ended red with no failure text while five gates
loaded the machine; field fact 13: such a pull request merged on its required checks and broke
`main`'s whole suite, because a suite test reads the live `openspec/roadmap.md`, so the rule gets a
guard, the last two bullets below). It amends ADR 0026 decision 1 and its mitigation "the runner's concurrency
follows the core count", and ADR 0022 decisions 2 and 5 for an `openspec/`-only pull request, for a
conducted run only.

- **The caps and their defaults.** `capacity = { suites: 1, gates, concurrency, at }`. `suites` is
  always 1: decision 13 fixes it, and no setting changes it. `gates`, the selective runs in flight at
  once, defaults to 2 (a whole number from 1 to 16); `concurrency`, the files at once of each run,
  whole suite and gate alike, defaults to 4 (a whole number from 1 to 64). At the defaults at most
  (1 + 2) × 4 = 12 test files run at once on the machine, below the 14 logical cores of field fact
  11's machine and about one per core on the 8-core machine `CLAUDE.md` times the suite on.
- **How the owner changes them.** Two new settings of the devkit-openspec pack beside `load_limit`, in
  `plugins/openspec/.claude-plugin/plugin.json` `userConfig`, strings as `load_limit` is:
  `test_gates` (title `Test gates at once`, description `How many selective test runs (gates) of a
  /devkit roadmap run may run at once on this machine: a whole number from 1 to 16`, default `2`) and
  `test_concurrency` (title `Test files at once`, description `How many test files each test run of a
  /devkit roadmap run may run at once (its --concurrency): a whole number from 1 to 64`, default
  `4`). `gatesOf(value)` and `concurrencyOf(value)` are exported from `run-file.mjs`, beside
  `limitOf`, which this change moves there from `roadmap-loop.mjs:68` (D-3; `roadmap-loop.mjs`
  re-exports it), and follow its rule: they give the default for anything else, an unfilled `${user_config…}` included, with no word to
  the owner. The devkit skill's `run` call carries `--test-gates ${user_config.test_gates}
  --test-concurrency ${user_config.test_concurrency}`, and the skill's settings list names both. The
  owner changes a cap in the app's plugin settings and types `/devkit roadmap` again in any session of
  the clone; `run` writes the new `capacity` and the next tick reads it. Not a run argument: the run's
  words are `multi-roadmaps`' (`<name> [round <k>] [<n>]`), and a cap is a fact of the machine, not of
  one run.
- **The slots ledger.** One per machine, not per run file, so two clones on one machine (field fact
  10's second clone) share it: `$XDG_STATE_HOME/devkit/test-slots.json`, under
  `~/.local/state/devkit/` when `XDG_STATE_HOME` is unset (`DEVKIT_STATE_DIR` names the folder instead,
  for the tests and the proofs), read and written by the new module
  `plugins/openspec/hooks/test-slots.mjs` under `withLockFile` (`change-loop.mjs`) with the lock
  `test-slots.lock` beside it, `{ stepMs: 100, waitMs: 5_000, staleMs: 60_000 }`. Shape:
  `{ version: 1, suite: { owner, pid, clone, at } | null, trainWaiting: { pid, clone, at } | null,
  gates: [{ owner, pid, clone, at }] }`, `owner` a change id or `@train`, `clone` the main root.
  Every read drops an entry whose `pid` is not alive (`process.kill(pid, 0)` throws `ESRCH`); a
  missing ledger, or one that does not parse, is an empty ledger.
- **`roadmap-loop.mjs test-run (--change <id> | --train) --kind suite|gate -- <command>`.** It reads
  the clone's run files (`runFiles`): when none records a `task`, it runs the command at once with no
  slot (a lone `/devkit change` is not capped, as decision 13 scopes the cap to a conducted run).
  Otherwise it reads `capacity` (D-25's defaults when null) from the change's run file
  (`runFileOfChange`) when that file records a task, else, and for `--train`, from the first run file
  of `runFiles` that records one, and, every 15 seconds until a slot is taken, under the ledger's
  lock:
  - `--kind gate`: takes a slot when the live gates are fewer than `capacity.gates`, no live
    `trainWaiting` is recorded and `suite` is not the train's (`suite.owner` `@train`): while a train
    departs, no gate starts on the machine (field fact 12);
  - `--train --kind suite`: takes the slot when `suite` is null and no live gate is recorded; else
    writes `trainWaiting` with its own pid, so no change's whole suite and no gate starts meanwhile,
    and waits only for the runs already started to end;
  - `--change <id> --kind suite`: takes the slot when `suite` is null and no live `trainWaiting` is
    recorded.
  Its first wait prints one line on stderr, `devkit-test: waiting for a whole-suite slot (<owner>)`,
  `devkit-test: waiting for a gate slot (<n> of <g> in flight)`, `devkit-test: waiting for the
  train's suite` (a gate or a change's suite held by the train) or `devkit-test: the train waits for
  <n> test runs to end`, and later rounds print nothing. With
  the slot taken (its entry's `pid` is `test-run`'s own, which lives as long as its child), it clears
  its `trainWaiting`, runs `sh -c <command>` in its cwd with `DEVKIT_TEST_CONCURRENCY=<concurrency>`
  added to the environment and stdio inherited, removes its entry under the lock when the child exits
  or on `SIGINT`/`SIGTERM`, and exits with the child's code (128 plus the signal's number for a
  signal). A `test-run` killed with `SIGKILL` leaves a dead pid, which the next read drops.
  Unterminated input: no `--` or an empty command is a usage error, exit 3, nothing taken.
- **The ledger module's contract** (`plugins/openspec/hooks/test-slots.mjs`, task 2.14a; the
  `test-run` verb of task 2.14 is its only caller and holds no ledger code). Every function takes
  `env` (default `process.env`) for the state folder and `alive` (default `(pid) =>` true unless
  `process.kill(pid, 0)` throws `ESRCH`) for the dead-pid drop:
  - `SLOTS_LOCK = { stepMs: 100, waitMs: 5_000, staleMs: 60_000 }` and `SLOT_STEP_MS = 15_000`.
  - `slotsPaths(env)` → `{ dir, ledger, lock }`: `DEVKIT_STATE_DIR`, else `$XDG_STATE_HOME/devkit`,
    else `~/.local/state/devkit`; `ledger` is `test-slots.json`, `lock` `test-slots.lock` in it.
  - `readSlots({ env, alive })` → the ledger, dead pids dropped; missing or not parsing →
    `{ version: 1, suite: null, trainWaiting: null, gates: [] }`. No lock, no write.
  - `tryTakeSlot({ owner, kind, clone, pid, gates, env, alive, now })`, `owner` a change id or
    `@train`, `kind` `suite` or `gate`, `gates` the cap: one round under `withLockFile` with
    `SLOTS_LOCK`, the rules of the three bullets above. It returns `{ taken: true }` with the entry
    written (and its own `trainWaiting` cleared), or `{ taken: false, wait: '<the stderr line>' }`,
    having written `trainWaiting` for `@train` `suite` when that rule says so.
  - `releaseSlots({ pid, env })`: under the lock, removes that pid's `suite`, gate and `trainWaiting`
    entries and no other; a missing ledger is no error.
  - `waitForSlot({ owner, kind, clone, pid, gates, env, alive, sleep, log, stepMs = SLOT_STEP_MS })`:
    calls `tryTakeSlot` until `taken`, `sleep(stepMs)` between rounds, and `log(wait)` on the first
    `wait` only (`log` defaults to a stderr write); it resolves when the slot is taken.
- **The ceiling in the repository's runner.** `scripts/test-suite.mjs` reads
  `DEVKIT_TEST_CONCURRENCY`: a whole number from 1 makes the run's concurrency the smaller of it and
  the `--concurrency` given (or `availableParallelism()`); any other value, the empty one included, is
  ignored. The `suite:` line already prints the concurrency used, so the evidence row shows the cap.
  A project whose runner reads no such variable gets the cap from the brief's flag alone.
- **The brief's cap.** In a conducted run, `helper-next` appends one sentence to every `agent`
  action's `brief`: `Tests on this machine are capped by its devkit roadmap run: run every test
  command through node <hooks>/roadmap-loop.mjs test-run --change <id> --kind gate -- <command>, a
  whole-suite run with --kind suite, and give the test runner at most <c> files at once
  (--concurrency=<c>).`, `<hooks>` the pack's hooks folder and `<c>` the capacity's concurrency. The
  drive's rules (D-7), the train's drive (D-21) and the tick's part of the skill (D-9) carry the
  same rule. The sentence is fixed for fixed caps, so `handOffKey` of a retried brief stays stable
  while the caps do.
- **An `openspec/`-only pull request boards no train.** In a conducted run of a project with a
  delivery train, a pull request whose every changed file is under `openspec/` (an archive, a roadmap
  edit, a change with no file outside `openspec/`) does not board: `collectState` of
  `plugins/openspec/hooks/deliver-check.mjs` leaves the `train` facts out (`deliver-check.mjs:3247`
  for the archive, `:3299` for the change) when the run is conducted and `prFiles` (`:867`, paginated)
  of the open pull request lists no path outside `openspec/`, and records `openspecOnly: true`. The
  conducted fact is `conductedOf(root)`, new in `guard.mjs`: some run file of `localRunFiles(root)`
  (D-3) parses and holds an object `task`, read with `node:fs` only; any error is `false` for that
  file, and no such file is `false` (the train path, as today). `nextStep` then takes the path of a project with no train: under `trunk-auto`,
  `enable-auto-merge` then `wait-merge`, so GitHub merges it on its required checks (`check`,
  `devkit-reviews`); under `trunk`, `archive-pr-ready` (or the change's merge step) for the owner, a
  line like any gate's. No step sends it to `update-branch` beyond what that path already does.
  `boardedSet` (`train-loop.mjs:264`) reads each pull request's step through the same `nextStep`, in a
  scratch worktree of the same clone (so `localRunFiles` finds the same run files), and never
  boards one either. Outside a conducted run nothing changes: such a pull request boards as
  ADR 0022 decision 2 says.
- **The live documents' tests pass before it merges (field fact 13).** Such a pull request merges
  off the train only once the suite test files that read live repository documents
  (`openspec/roadmap.md`, `openspec/config.yaml` and its `ADRs:` list, the ADR index) passed on its
  head, run by the conductor itself through its test slot. Its required `check` does not do it:
  `--own-files` maps no slow test to a document key (`test-map-hub-links`, `slowDocumentLinks`
  asserted empty at `test-suite.test.mjs:1146`), and every such reader is in a slow file. The command
  is the project's: a new key `delivery.live` of the `devkit` block of `openspec/config.yaml`, read as
  `delivery.train` is (`DELIVERY_KEYS`, `guard.mjs:110`, gains `live`; `parseDevkitBlock`, `:121`, applies
  the same unclosed-quote refusal; `liveSetting(block)` (`guard.mjs:219`) beside `trainSetting`, `guard.mjs:209`); a
  project without it gets no live check. This repository's value runs the 8 files a grep at
  `89bb20fd` finds reading those documents from the checkout (`grep -nE "read(Repo)?\('openspec',
  '(roadmap\.md|config\.yaml)'\)|REPO_ROOT, 'openspec', '(config\.yaml|roadmap\.md)'"` over the slow
  files of `scripts/test-map.json`; 13 tests): `live: "node scripts/test-suite.mjs
  plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-declared.test.mjs
  plugins/openspec/hooks/change-loop-remote-state.test.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs
  plugins/openspec/hooks/delivery-models-archive.test.mjs plugins/openspec/hooks/project-loop-documents.test.mjs
  plugins/openspec/hooks/roadmap-loop-followups.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-board.test.mjs"`
  (the fast readers, `guard.test.mjs` and `test-suite.test.mjs`, already run in `check`). At `89bb20fd`
  the list named `change-loop.test.mjs`, `delivery-models.test.mjs`, `project-loop.test.mjs` and
  `roadmap-loop-upfront.test.mjs`; the base split them, and after phase 5 the value names the parts the
  same grep finds (`change-loop-post-merge`, `delivery-models-archive`, `project-loop-documents`,
  `roadmap-loop-upfront-board`; the other parts read none of those documents). The test
  `conductor AC-22 live-check: every file of this repository's delivery.live command exists and is
  mapped in scripts/test-map.json` (`guard.test.mjs`) keeps the value in step with the files. In a conducted
  run, when `collectState` records `openspecOnly: true` and the next step is a merge step
  (`enable-auto-merge`, `merge`), `helper-next` hands it only when `liveChecked[id].head` is the pull
  request's head; otherwise, with `delivery.live` set, it gives the session step `live-check` (`detail.command`
  `node <hooks>/roadmap-loop.mjs live-check --change <id>`, run in the change's worktree, progress key
  `<stage>/live-check@<head>`). The new verb `live-check --change <id>` checks that the worktree's
  `HEAD` is the pull request's head (else exit 3, nothing recorded), runs `delivery.live` through
  `test-run --change <id> --kind gate` (D-25's slot and caps), and records in one `updateRun` of the
  change's run file: exit 0 → `liveChecked[id] = { head, at }`, and the next `helper-next` hands the
  merge step; any other exit → the hold `blocked` with `params.why: 'live-docs-red'` and the owner line
  of gate `decision` (D-7), the claim released. A new head (a push after the check) runs it again. The
  tests that read the documents stay where they are.
- **The conductor merges nothing while a train is under way (field fact 13).** In a conducted run,
  `helper-next` does not hand out a merge step (`enable-auto-merge`, `merge`) of a change or of an
  archive while the clone's train is under way, that is while the default run file's `train.claim` is
  live or its `train.hold` is of kind `github` (departed, its checks running, D-21): it records the
  hold `github` with `params.why: 'train'` and `recheckAt` 10 minutes, releases the claim, and the
  tick after the train's end hands the step again. A merge GitHub makes on its own (an auto-merge
  enabled before the train departed) is not the conductor's.
- **The places count test load.** The run's places already count only the changes whose stage holds
  a place (D-3's `heldPlaces`, the `run.occupied` entries of open changes, written for the parts of
  `LOAD_PARTS`: the implementation, a test stage, the evidence, the review), whether a
  helper runs or not: a change at its review waiting on GitHub with no helper holds its place, and a
  helper at a grill or a plan holds none. Decision 13 makes this count the capacity's count of
  changes; no field is added, and a conductor test pins both sides.

### D-26 A real firing's first message: the tag with no header (defect 1, coordination-locks)

Found by task 6.1's second real run (`proof/run-1.md`, "Defect 1"): every `stop`, `agent` and
`subagent-stop` line of `proof/run-real-2/hook.jsonl` in a tick's session (28 firings, 120 and more
lines) reads `decision: allow, why: no-run, change: null`, a live claim included, so the tick's stop
was never refused and no stage agent's hand-off was judged. The cause is `tickRootOf`
(`plugins/openspec/hooks/guard.mjs:1047-1056`): it returns null unless a line equal to
`SCHEDULED_HEADER` (`guard.mjs:1037`, `[SCHEDULED TASK - AUTOMATED FIRING OF A CONFIGURED PROMPT]`)
comes before the tag. Probe 2 saw that header in the first message it read (`proof/p2-result.md`,
`envelope`); a real firing has none: each of the 28 lines of `proof/run-real-2/prompt-ticks.jsonl`
starts with `<scheduled-task name="devkit-roadmap-tick-hc-scratch-8136f0e9" file=".../SKILL.md">`,
then the host's sentence, an empty line and the stored prompt, and the transcript's first `user`
line starts with the tag too. The prompt hook works because `rootOfPrompt`
(`plugins/openspec/hooks/tick-gate.mjs:36-45`) never asked for the header.

- **The rule.** `tickRootOf(content)` drops the header test: it takes the first
  `<scheduled-task name="devkit-roadmap-tick-` of the content, cuts it at the next
  `</scheduled-task>` (the rest of the content when none), and returns `rootOfTickPrompt` of that
  slice, unchanged (the tag's name is `tickTaskId` of the root that the line `devkit-roadmap-tick:
  <root>` names, at the start of a line inside the tag). A header line, when the host writes one, is
  text before the tag and changes nothing, so probe 2's form is still read. `SCHEDULED_HEADER` leaves
  `guard.mjs`. What still keeps any other message from being a tick: only the session's first user
  message is read (`opening` in `transcriptEvents`), a typed slash command is read first and wins, the
  tag's name must be the root's task id, the root line must be inside the tag, `roadmapRunOf` keeps
  the root to the session's own `findRoot(cwd)` (D-11), and the run starts only once the tick's
  `devkit-roadmap:` line follows.
- **The array form.** The transcript line of a firing's first message was read for its text, not for
  its JSON shape (`proof/run-1.md` quotes the text only). So `transcriptEvents`
  (`guard.mjs:1067-1108`) also reads an opening user message whose `message.content` is an array with
  no `tool_result` block: the `text` of its `type: 'text'` blocks, joined with `\n`, goes to
  `tickRootOf` (never to `typedOf`: a typed command stays the string form it is today, so the change
  locks of ADR 0011 read nothing new). An array with a `tool_result` block stays the tool-result
  event it is today. A later message is never read for the tag, in either form.
- **Every copy agrees.** `tick-gate.mjs`'s `rootOfPrompt` stays as it is (it already reads the tag
  with no header) and `guard.mjs` keeps its own copy (it is downloaded alone in `ci` mode, the note of
  phase 3 under D-15). The fixtures: `plugins/openspec/hooks/roadmap-loop-fixtures.mjs` gains
  `firingOf(root, { name, body })`, the real form copied from `prompt-ticks.jsonl` (its first 300
  characters) and `proof/run-1.md` ("Payload form", the rest): `<scheduled-task name="<name>"
  file="/Users/x/.claude/scheduled-tasks/<name>/SKILL.md">\nThis is an automated run of a scheduled
  task. The user is not present to answer questions. For implementation details, execute
  autonomously without asking clarifying questions.\n\n<body></scheduled-task>`, `name` defaulting to
  `taskIdOf(root)` and `body` to `promptOf(root)`. `SCHEDULED_HEADER` and `envelopeOf` stay in that
  file as probe 2's form, which the tests keep reading. `plugins/openspec/hooks/tick-gate.test.mjs`
  gains its own `FIRING` constant with the same text beside its `ENVELOPE`, and its loop of payload
  forms gains `real firing`. A new conductor test holds `guard.mjs`'s detection and `tick-gate.mjs`'s
  `rootOfPrompt` to the same root on the real form, probe 2's form and the array form, and to null on
  another task's tag.
- **What starts to apply.** With the run read, D-11's stop, hand-off and `subagent-stop` rules apply
  in a real firing for the first time. A test runs them on a transcript opened by `firingOf`, with a
  hand-off of each of the ten agent types `hook.jsonl` recorded in round 2 (`codebase-researcher`,
  `requirements-triage`, `change-planner`, `adr-author`, `plan-readiness-reviewer`, `tdd-implementer`,
  `pr-verifier`, `commit-and-pr`, `code-quality-reviewer`, `test-coverage-reviewer`) for the claimed
  change. A type the hand-off rule refuses there is a finding the implementer brings back to the
  planner, not a rule it changes.
  A fixture fact found when 7.2 was built: the test's change folder carries the flow pin
  (`openspec/changes/a/.openspec.yaml` holds `schema: devkit` and `x-devkit-flow: 2`), as `open`
  writes it today, because `requirements-triage` is a helper of flow 2 only and the hand-off rule
  refuses it for a change with no pin (flow 1). No lock rule changed; the pin makes the fixture the
  change a real run opens.
- **The record.** `ADR 0044` names the header in its context (the bullet on probe 2's envelope) and in
  decision 2 (the locks detect a tick's session by "the scheduler's header, a `<scheduled-task ...>`
  tag and ... the line"). The adr-author revised those words at `dd27f311` (task 7.1 has the
  adr-reviewer pass that revision): the decision itself,
  the first message read for the tag and the root, holds.

### D-27 An item whose id `open` refuses is blocked, its claim released (defect 2, D-7, D-22)

Found by the same run (`proof/run-1.md`, "Defect 2"): with the roadmap ids `a`, `b`, `c` the first
claim on `a` ended `declared blocked cannot-open` with the reply `name-invalid` (its English text: `a cannot be a change name: use lowercase letters,
digits and dashes.`), and the claim stayed live, so the next
three firings were blocked `helpers-full` until `helper-release --change a` was run by hand. The
queue, the claims and the locks take any `isChangeId` (`guard.mjs:1837`,
`/^[A-Za-z0-9][\w.-]*$/`); `open` takes only `NAME` (`plugins/openspec/hooks/change-loop.mjs:2246`,
`/^(?=.{2,48}$)[a-z0-9]+(?:-[a-z0-9]+)*$/`) and not `archive` (`change-loop.mjs:2433`, the
refusal `name-invalid`). The session's own `reply blocked` writes `declared` and releases nothing.

- **Where it is checked.** The first steps of a drive for a change not open yet: `precheck --change
  <id>` (D-22, `roadmap-loop.mjs` `precheckCmd`), which the skill's drive runs right after the claim
  and before any hand-off, and `openingOf` (the `helper-next` part for a change not open, D-13), for a
  drive that reaches `helper-next` without it. Both test `!NAME.test(id) || id === 'archive'`, the
  rule `open` uses, with `NAME` imported from `change-loop.mjs`, before anything else: in
  `precheckCmd` before its branch reads, in `openingOf` right after the `not-on-roadmap` end and
  before the `after` and `load` holds, so an id `open` refuses never opens whatever its dependencies.
- **What is written, in one `updateRun` of the item's run file.** The hold `blocked` with `params: {
  why: 'cannot-open' }`, `declared[id] = { state: 'blocked', why: 'cannot-open', params: { error:
  <the name-invalid reply> } }` (the board's `blocked-why.cannot-open`, "it could not be opened
  (<error>)"), the owner's line `ownerWaits[id] = ownerLine('decision', now, { questions: [<the
  name-invalid reply>] })`, and `claims[id]` deleted. `openingOf`'s end goes through `helperEnd`'s
  `blocked` row (D-7), which writes the hold, the line and the release; `helperNext` adds the
  `declared` entry in the same write. `precheck` prints `{ version: 1, change, blocked:
  'name-invalid', reply }` and exits 0; the skill's drive ends there (the claim is released, nothing
  else is run): the `precheck` item of the skill's "A tick" part gains that answer. The reply is in the run's language (`--lang`). The `blocked` hold is never ready
  (D-3's default row), so the next firing goes on to the next item; the owner's answer (rename the
  line) is the `answered --gate decision` of D-7.
- The roadmap-conductor delta's new requirement "An item whose id cannot be a change name is
  blocked at once" states it.
- **Why not in `isChangeId` or in the tick's claim.** `isChangeId` is the parse of every id the run
  file, the status line and the locks read (`run-file.mjs:110-233`, `status-line.mjs:149`), and the
  suite's fixtures use one-letter ids throughout: narrowing it drops entries of existing run files
  and rewrites hundreds of tests for no gain. The tick's claim is one rule for every item (D-6 rule
  4); the drive's first step is where the item's opening is decided and where the claim is released
  today for every other end. The cost is one passing firing for such an item, once.

### D-28 A sweep action the session did not carry out does not starve the queue (defect 3, D-6)

Found by the same run (`proof/run-3.md`, "Defect 3"): a `delegated` hold of `item-b`'s plan approval,
its delegation written by the proof session and not by the owner, was handed as `record-delegated`
by the 12:51, 12:56 and 13:01 firings; each tick's session refused it ("the delegation in the
standing answers was written by an agent session, not by you") and ended, and since D-6 rule 2 comes
before the claim, no other item was claimed from 12:47 to 13:06 (`item-c` waited).

The smaller design that keeps D-6's order: rule 2 still comes first, but hands each delegated hold
once until the queue gets a claim. No new field of the run file is parsed: the mark lives in the
hold's `params`, which `readRun` keeps as an object (`run-file.mjs:163`).

- **Rule 2.** A `delegated` hold with no live claim and no `params.handedAt` → in one `updateRun` of
  that run's file, `params.handedAt = now`; print the `record-delegated` action as today. A delegated
  hold with `handedAt` set is passed over by rule 2.
- **Rule 4.** The claim loop skips every item whose hold is `delegated` (before this decision rule 2
  returned first, so rule 4 never met one; `holdReady` keeps `delegated` ready for the hook, D-3).
  The `updateRun` that writes a claim (a change's, or the train's of rule 4a) deletes
  `params.handedAt` from every `delegated` hold of that run file, so the next tick hands those gates
  again.
- **Rule 4b (new, before rule 5).** No claim was given and some run holds a `delegated` hold with no
  live claim (each one handed already) → hand the first one again (rule 2's write and print). So a
  queue with nothing else to do retries the gate at each firing, as before this decision.
- **The skill.** The `record-delegated` item of the "A tick" part (`plugins/openspec/skills/devkit/SKILL.md`)
  gains one sentence: a delegation the session does not record (it judges the standing answer is not
  the owner's) is left as it is, with no `record-delegated` and no `tick-recorded` call, and the
  session runs the tick once more, which goes on to the queue; if that tick hands the same action
  again, the session ends its turn.
- The roadmap-conductor delta's requirement "A delegated gate is recorded with the quoted standing
  answer" gains the rule and its scenario.
- `tick-recorded` deletes the hold as today, `handedAt` with it. A tick's session that records the
  gate is unchanged.

The other design weighed, rule 2 moved after rule 4 (claim first, sweep only when nothing is
claimable), is rejected: it starves the delegated gate itself behind the whole queue, and it moves
the sweep after the claim, against `ADR 0044` decision 3 ("Before the claim, a tick that is not empty
sweeps the queue"). The kept design hands the sweep first on its first look and after every claim;
the adr-author's revision at `dd27f311` (reviewed by task 7.1) adds that a sweep action not carried
out waits for the next claim.
- **A refused delegation leaves the owner no line**: the tick's session has no way to turn a
  `delegated` hold into an owner line (`owner-wait` is the grill's exit only), so none is written, the
  hold shows on `/devkit status`, and the owner corrects the standing answer; no behaviour changes, so
  no test row.

### D-29 `helper-next` judges its change from a freshly fetched base (defect 4, roadmap-coordination)

Found by the same run (`proof/run-4.md`, "Possible defect 4"): after `item-a`'s pull request merged,
the tick's session wrote the retro and ran `openspec archive` in `item-a`'s worktree on
`chore/archive-item-a` (the folder moved under `archive/`, not committed), then `helper-next --change
item-a` answered `start`: it would have opened a delivered change again. The cause, read in
`helperNext` (`roadmap-loop.mjs`, the function under "`helper-next --change <id> --session <tick
session>`"): `opening` is decided by `localFacts(start, emptyRun(), env).open`, the active change
folders of the main checkout and the worktrees (`run-file.mjs:221-249`); the worktree's folder had
moved under `archive/`, the main checkout had not been brought to `origin/main` (where `item-a`'s
folder is), and `openingOf` classified the line `ready`. `helper-next` also calls `nextAction` with no
`fetchBase`, while `docs/openspec-flow.md` already says `tick`, `helper-next` and `next` fetch the
base (the sentence `fresh-base-check 11` reads).

- **The fetch.** `helperNext` makes one `baseFetches()` record per call and runs `refreshBase(mainRoot(start),
  defaultBase(mainRoot(start)), { env, memo })` (`change-loop.mjs:1553-1572`, imported) before it
  judges whether its change is open; the same record goes to `nextAction` as `fetchBase`, so the
  delivery part's checkers read the same fetched base and the base is fetched at most once per call.
  A failed fetch judges from the local copy, as the requirement says, and the action carries the
  failed fetch as `next`'s does.
- **What counts as open or done.** `opening` is computed only when none of these holds: the id is in
  `localFacts(...).open`; `knownChange(start, id)` (`change-loop.mjs:2045`, the checkout holding the change
  as a folder, active or archived, or on `chore/archive-<id>`) is not null; `git ls-tree -d
  --name-only refs/remotes/origin/<base> openspec/changes/<id>` prints the folder; the id is in
  `archivedOnDefault(start, ...)` (read after the fetch, so from the fresh `origin/<base>` too).
  When a checkout holds the change (the id is in `open`, or `knownChange` is not null), the change
  loop's `nextAction` answers for it as for any open one (the archive's steps on
  `chore/archive-<id>`, or the archived end), and `helper-next` records its end by D-7's table.
- **A change no checkout of the clone holds** (task 7.5b, found when 7.5 was built). `nextAction` and
  `unplacedAction` read checkouts only: `unplacedAction` (`change-loop.mjs:2055`) returns null when
  `knownChange` is null, and `nextAction` then throws `no change named <id>, active or archived`
  (`flow-check.mjs:307`, through `collectFlow`), so `helper-next` exits 3 and the claim stays live:
  the starvation of defect 2 again. So when the id is not in `open` and `knownChange(start, id)` is
  null, `helperNext` calls no `nextAction` and no `sessionFacts`, and builds one of two stand-ins,
  recorded as the opening's hold is (through `helperEnd` in the call's one `updateRun`, no
  `sessionDecide`):
  - the base archived it (`archivedOnDefault(start, ...)` has the id, read after the fetch): the
    archived end `{ kind: 'end', end: { state: 'archived', why: 'archived' }, params: { id }, reply:
    render(l, 'archived', { id }) }`, the stand-in `stateEntries` already gives such an id
    (`archivedStandIn`, `change-loop.mjs:2111`). `helperEnd`'s `archived` row writes the hold
    `archived` and releases the claim; `helper-next` exits 0. The archive is checked first, so an id
    whose archive and active folder are both on the base is done, as the board reads it.
  - else the fetched `origin/<base>` holds the active folder `openspec/changes/<id>`: the blocked end
    `{ kind: 'end', root: <main checkout>, branch: null, end: { state: 'blocked', why: 'base-only' },
    params: { id, base: <base> }, reply: render(l, 'blocked', { id, why: 'base-only', base }) }`.
    `helperEnd`'s `blocked` row writes the hold `blocked` with `params: { why: 'base-only' }`, the
    owner's line `ownerWaits[id] = ownerLine('decision', now, { questions: [<reply>] })` and deletes
    `claims[id]`; `helperNext` adds `declared[id] = { state: 'blocked', why: 'base-only', params: {
    base } }` in the same write, as D-27 does for `cannot-open`, so the board lists it blocked with
    the same words. `helper-next` exits 2 (`exitCodeOf` of a blocked end).
  - Why blocked, not done: the spec delta counts a change as open when the fetched base holds its
    folder and as done when it holds its archive ("The roadmap's decisions are judged from a freshly
    fetched base"). An active folder on the base is a change merged and not yet archived, or one whose
    archive has not reached the base: it is open, so ending it `archived` would drop an undelivered
    change from the run, and opening it again is what D-29 forbids. The loop reads a change only in a
    checkout, and D-29 does not move the main checkout, so the drive cannot go on here; the owner
    brings the main checkout to the base (or says what to do), and the `answered --gate decision` of
    D-7 clears the hold.
  - The reason's text, a new key of `MESSAGES` in `change-loop.mjs` in both languages:
    `'blocked-why.base-only': 'its folder openspec/changes/{id} is only on origin/{base}, in no checkout of this clone: bring the main checkout up to {base}, then go on'`,
    and its pt-BR twin, `'a pasta dela, openspec/changes/{id}, está só em origin/{base}, em nenhum checkout deste clone: atualize o checkout principal para {base} e siga'`.
    The pins of a new `blocked-why.` key, searched by key name (CLAUDE.md): `roadmap-loop replies: a
    blocked line renders every blocked reason in both languages` (`roadmap-loop.test.mjs`) renders
    every `blocked-why.` code with `BLOCKED_PARAMS`, which holds `id` and `base`, and
    `project-loop start: every new message key renders …` (`project-loop-rounds.test.mjs`) asserts
    the two languages have the same keys; both hold with the key in both tables (K rows of D-15).
  - The case of a folder only in another checkout (`unplacedAction`'s `wrong-branch`) is not changed:
    `knownChange` is not null there, and `docs/openspec-flow.md` states that `helper-next` exits 3
    for it.
- **The main checkout is not moved.** A fast-forward of the main checkout is a write to the owner's
  checkout from a tick (dirty files, a branch other than the base, an editor open on it), which no
  other step of the conductor makes; reading `refs/remotes/origin/<base>` after the fetch is what the
  fresh-base rule does elsewhere. The coordinator's either-or leaves the choice to the plan.
- The roadmap-coordination delta's requirement "The roadmap's decisions are judged from a freshly
  fetched base" names `helper-next` beside `run`, `next`, `tick` and `wait`, for the opening judgement
  as well as the delivery part.

### D-30 Where the pack's options are read, and the defaults the note shows (defect 5, D-4)

Found by the same run (`proof/run-1.md`, "The passing firings, the note and the pack settings"): with
the packs installed at project scope and no option set in the user's config, the first two firings'
notes carried no `--lang`, `--load-limit` or `--machines`; the tick then used the load limit 80 and
held `item-a` for load. From the third firing the flags were there, because the proof session had put
`CLAUDE_PLUGIN_OPTION_LANGUAGE`, `CLAUDE_PLUGIN_OPTION_LOAD_LIMIT` and `CLAUDE_PLUGIN_OPTION_MACHINES`
in the `env` of the project's `.claude/settings.local.json`. A host fact, not a defect of the pack;
the decision is documentation and one visible line, no host fix.

- **Where they are read.** The tick's options reach the conductor only through the prompt hook's
  process environment: `noteOf` (`tick-gate.mjs:50-55`) copies `CLAUDE_PLUGIN_OPTION_LANGUAGE`,
  `CLAUDE_PLUGIN_OPTION_LOAD_LIMIT` and `CLAUDE_PLUGIN_OPTION_MACHINES` into the tick's call as flags,
  and the hook's own `localFacts` reads `CLAUDE_PLUGIN_OPTION_LOAD_LIMIT` for its limit
  (`run-file.mjs:248`). `roadmap-loop.mjs tick` and `helper-next` read only their flags
  (`settingsOf`, `roadmap-loop.mjs:1088`); with no flag each takes its default: the language
  `normalizeLang(undefined)`, `pt-BR` (`change-loop.mjs:195`), the load limit `DEFAULT_LIMIT`, 80
  (`run-file.mjs:36`), no other machine (`[]`).
- **The note's line.** When one or more of the three is unset or empty in the hook's environment,
  the note gains a second line, after its first one, naming each one left out with the default the
  tick then uses and where to set it, in English as the note is: `devkit tick note: defaults used, not
  in this hook's environment: <list>. With a project-scope install, set them in the env of the
  project's .claude/settings.json or .claude/settings.local.json (docs/openspec-flow.md, "The
  conductor").`, `<list>` being, joined with `, `, those of `language pt-BR
  (CLAUDE_PLUGIN_OPTION_LANGUAGE)`, `load limit 80 (CLAUDE_PLUGIN_OPTION_LOAD_LIMIT)` and `machines
  none (CLAUDE_PLUGIN_OPTION_MACHINES)` that are left out. With all three set the note is as before.
  The line names no flag (`--lang`, `--load-limit`, `--machines`), so the call on the first line stays
  the only place the session reads flags from. The defaults are literal in `tick-gate.mjs` (it imports
  nothing before the envelope matched, D-4); a test holds them equal to `normalizeLang(undefined)` and
  `DEFAULT_LIMIT`.
- **The docs.** `docs/openspec-flow.md`'s paragraph "The conductor" gains two sentences: the tick's
  options come from the pack's settings as the prompt hook's process gets them
  (`CLAUDE_PLUGIN_OPTION_LANGUAGE`, `CLAUDE_PLUGIN_OPTION_LOAD_LIMIT`,
  `CLAUDE_PLUGIN_OPTION_MACHINES`); with a project-scope install the host may pass none, so set them
  in the `env` of the project's `.claude/settings.json` (or `.claude/settings.local.json`), and a
  note that used a default says so in its second line.
- D-4's note bullet and the Assumption on the pack settings (Implementation plan) are read with this
  decision; the roadmap-conductor delta's new requirement "The tick's note says which pack settings
  it did not get" states it.

### D-31 The real-run recipe for the re-run of 6.1 to 6.4 (round 3)

Round 2 (`proof/run-1.md` to `proof/run-4.md`) left AC-7, AC-8, AC-14, AC-16, AC-17 and the typed
command's own parts unproven for reasons of the recipe, not of the code:

- The scratch project's `openspec/config.yaml` said `schema: devkit-lite`, so the tick chose the short
  script for `item-a` and `item-c`, which has no plan approval: AC-7 and AC-8 need items on the full
  script (`schema: devkit`).
- The delegation line of `openspec/standing-answers.md` was written by the proof session, and the
  tick's session rightly refused to record it (`proof/run-3.md`): AC-8 needs a delegation line the
  owner writes on his own typed turn.
- The ids `a`, `b`, `c` are refused by `open` (D-27): the ids are `item-a`, `item-b` (after `item-a`)
  and `item-c`, which `NAME` accepts.
- `stop_session` stopped only the session's turn and the running stage agent returned and woke it
  (`proof/run-2.md`, "A real mid-stage stop"): ending a drive mid-stage needs the stage agent's
  process or the session's process killed.
- The loop was started by a script call: the typed `/devkit roadmap 1` (twice), the typed session's
  watch and the `@run` line need the owner's typed command.

`proof/real-run-recipe.md` is rewritten for round 3 with each of these, in this revision (task 7.7
brings its pack versions to the branch as built after phase 7): the scratch config
on `schema: devkit` checked before the first firing; the roadmap `item-a`, `item-b (after: item-a)`,
`item-c`, with `item-a` and `item-c` sharing `README.md`; the owner types `/devkit roadmap 1` twice
and answers `item-a`'s plan approval in the typed session (AC-7); the owner writes the delegation line
of the plan approval for `item-c` himself, committed on his typed turn, before `item-c` reaches it
(AC-8, AC-16, AC-17), and a grill question delegated to a request file (AC-14); the first firings
run with no `CLAUDE_PLUGIN_OPTION_*` in the project's `env`, to see D-30's line, which are then put
there; the mid-stage end of `item-b` kills the stage agent's process or the tick session's process
(`kill <pid>`, the pid read from `ps`), never `stop_session` alone; and the stop line of D-26 is
looked for in `hook.jsonl` (a `stop` line with `decision: block` in a tick's session). Tasks 6.1 to
6.4 keep their text; they run on this recipe after phase 7, their ids `a`, `b`, `c` read as
`item-a`, `item-b`, `item-c`.

### D-32 A tick's session is the root's from its change's worktree too (defect 7, coordination-locks, D-11)

Found by the owner's Mac running round 2's recipe again on `5d16c21c` (phase 7's tasks 7.1 to 7.7
built; defects 1 and 5 seen gone): once the tick's drive runs `cd <root>/.claude/worktrees/<change>`,
as every drive does to work in the change's worktree, the hook payload's `cwd` is that worktree, and
every later `stop`, `agent` and `subagent-stop` line of the session reads `allow no-run` while the
claim is live. The cause is `roadmapRunOf` (`plugins/openspec/hooks/guard.mjs:1485`): it keeps a tick
event only when `sameRoot(findRoot(input.cwd), event.tickRoot)`, and `findRoot` of a path in the
worktree stops at the worktree (it holds `openspec/changes`), whose real path is not the root the
tag's line names. Reproduced offline: a `Stop` payload with `cwd` the main checkout gives `refuse
claim-open`; with `cwd` `<root>/.claude/worktrees/item-d` it gives `allow no-run`.

- **The rule.** The tick event is the session's own when the session's root and the tick's root are
  the same folder or two checkouts of one repository: `sameClone(a, b)` in `guard.mjs`, true when
  `sameRoot(a, b)` holds, or when `a` is not null, `commonDirOf(a)` is not null and
  `sameRoot(commonDirOf(a), commonDirOf(b))` holds. `roadmapRunOf` calls `sameClone` where it calls
  `sameRoot` today; nothing else of the run detection changes (the first message only, the tag's
  name, the root line inside the tag, the `devkit-roadmap:` line after it, D-26).
- **Why `commonDirOf`.** It is already in `guard.mjs` (`guard.mjs:1906`, D-3): it reads `<root>/.git`
  with `node:fs` only, a folder giving itself and a linked worktree's file `gitdir: <path>` giving
  `<path>/commondir` resolved against `<path>`. So the check starts no process, which keeps the
  locks' cost where it is on every hook call, and needs no sibling module: `guard.mjs` is also
  downloaded alone in `ci` mode and loads no sibling at the top (D-26). `mainCheckout`
  (`guard.mjs:1896`) would run `git rev-parse` on every `stop`, `agent` and `subagent-stop` call of
  every session, and `run-file.mjs`'s readers are a sibling; neither is used. The run files the locks
  then read are the common dir's already (`runFilePath`, `run-file.mjs:64`, through
  `strictRunFile`), so a lock judged from the worktree reads the same run file as from the main
  checkout.
- **What stays apart.** A worktree of another repository has another common dir, and so does a
  submodule (its `.git` file names `<super>/.git/modules/<name>`, with no `commondir`): neither is
  the root's. A root with no readable `.git` (no git checkout) falls back to `sameRoot` alone, as
  today. The scenario "Another scheduled task, or another project" of the coordination-locks delta
  holds unchanged.
- **The other places of the same shape.** `tick-gate.mjs`'s `gate` compares `findRoot(payload.cwd)`
  with the prompt's root through `sameFolder` (`tick-gate.mjs:72`, `:83`). It is not changed: the
  prompt hook reads only the firing's own prompt, which is the session's first, at the working
  directory the task was created from (`proof/p1-hooks.md`, `start_cwd`), before any drive's `cd`;
  no later prompt of the session carries the tag. Its test `tick-gate AC-3 hook (<form>): nothing
  ready blocks, from the main checkout and from a worktree` is kept. `roadmap-loop.mjs` compares no
  tick root with a `cwd`: its lock decisions (`roadmapStopDecision`, `roadmapAgentDecision`,
  `roadmapSubagentStopDecision`) read the run file through `strictRunFile(input.cwd)`, git's common
  dir, and its verbs work from `mainRoot(start)` (`change-loop.mjs:1512`), so neither needs the fix.
- **The record.** `ADR 0044` decision 2 says the line names `<root>` "for the session's own root"; a
  linked worktree of the project is a checkout of that root (decision 3 has the tick's session drive
  the change "in the change's own worktree"), so this decision reads the record and does not change
  it. The coordination-locks delta's requirement "A roadmap run is known from the session's own
  record" names the worktree and gains two scenarios.

### D-33 The scheduled task's id is the one the app gave (defect 8, D-5, D-4, coordination-locks)

Found by the same run: a scheduled task the owner deleted in the app leaves its folder in
`~/.claude/scheduled-tasks/<id>/`, so the app does not create the same id again and offers
`<id>-2`. The session created `<taskId>-2`; then `taskIdOf(root)` (`tick-gate.mjs:25`) is not the
tag's name, so `rootOfPrompt` (`tick-gate.mjs:36-45`) returns null and the prompt hook prints nothing
for every firing, with nothing logged, and `guard.mjs`'s `rootOfTickPrompt` (`guard.mjs:1041-1046`,
`tickTaskId(line[1]) === tag[1]`) reads no tick either. The run file records the id the session
reported: `run`'s `--after task=installed:<id>` already writes `task.id` as given
(`roadmap-loop.mjs:1204`, `taskReportOf` at `:1118-1126`).

- **The rule both readers use: the computed id or that id with `-<n>`.** A tag's name `name` is the
  task of the root `r` its line names when `name === taskIdOf(r)`, or when `name` is `taskIdOf(r)`
  followed by `-` and a whole number of one to four digits with no leading zero (`-2`, `-17`; not
  `-0`, `-02`, `-12345`). `isTaskIdOf(name, root)` is exported by `tick-gate.mjs`, used by its
  `rootOfPrompt` and imported by `roadmap-loop.mjs`; `guard.mjs` keeps its own copy beside
  `tickTaskId` for `rootOfTickPrompt` (downloaded alone in `ci` mode, D-26), and a conductor test
  holds the two copies to the same answers.
- **Why it is safe.** The computed id ends in the first 8 hexadecimal digits of the root's SHA-256;
  a suffix comes after them, so another root's tag matches only through a hash collision, as today.
  A suffix of one to four digits is never 8 characters long, so `<id>-<n>` is never another root's
  computed id. The tag must still hold the line `devkit-roadmap-tick: <root>` of this project and
  the session's root must be that root (D-11, D-32).
- **Why not the recorded `task.id`.** Reading the run files' `task.id` to accept a tag would make
  both readers read files before they know the prompt is a tick (D-4: `tick-gate.mjs` imports and
  reads nothing before the raw match) and would make a tick of a run file someone edited or lost
  unreadable. The rule is a pure function of the prompt; the recorded `task.id` stays what names the
  task to the owner (`roadmap-task-left` at the run's end, D-5) and what `run`'s report check below
  refuses when it is outside the rule.
- **The install step takes the id the app gave.** The `install-task` item of the skill's typed
  command (`plugins/openspec/skills/devkit/SKILL.md`, "The typed command") gains: a listed task whose
  id is the action's `input.taskId` or `input.taskId` followed by `-<n>` is the run's task
  (`--after task=exists:<that id>`); when the app does not create `input.taskId` because the id is
  taken and offers or uses `input.taskId` followed by `-<n>`, the session creates the task once with
  that id as `taskId` (the one field changed) and reports `--after task=installed:<the id the app
  gave>`; any other id is reported `--after task=refused` with the app's reply said. In `runCmd`
  (`roadmap-loop.mjs`), a report `installed` or `exists` whose id fails `isTaskIdOf(id, start)`
  records nothing and prints the reply `roadmap-task-id-unread`, exit 0, as `task=refused` does.
- **The reply's text**, a new key of `MESSAGES` in `change-loop.mjs` in both languages:
  `'roadmap-task-id-unread': 'The app gave the run\'s scheduled task the id {id}, which the hooks do not read as this project\'s task ({task}, or {task} followed by a dash and a number): nothing was started; delete that task in the app and type /devkit roadmap again.'`,
  and its pt-BR twin,
  `'O app deu à tarefa agendada da rodada o id {id}, que os hooks não leem como a tarefa deste projeto ({task}, ou {task} seguido de um traço e um número): nada foi começado; apague essa tarefa no app e digite /devkit roadmap de novo.'`
  The pins of a new key, searched by key name and by the tests that render every key (CLAUDE.md):
  `change-loop replies: no internal term in either language` (`change-loop-next.test.mjs`, renders
  every key with its sample parameters, `id` and `task` among them) and `project-loop start: every
  new message key renders …` (`project-loop-rounds.test.mjs`, the same keys in both tables); both
  hold with the key in both tables (K rows of D-15).
- **A firing never silently ignored.** In `tick-gate.mjs`'s `gate`, a prompt whose
  `<scheduled-task name="devkit-roadmap-tick-…">` tag holds the line `devkit-roadmap-tick: <root>`,
  whose name fails `isTaskIdOf(name, root)`, and whose root is the payload's own root (`findRoot` of
  its `cwd`, `sameFolder`) in an opted-in project, is blocked: `logDecision(env, session, 'block',
  'task-id-unread')` when `DEVKIT_HOOK_LOG` is set, and `{ decision: 'block', reason: 'devkit
  roadmap: this scheduled task is <name>, which is not this project\'s task (<taskIdOf(root)>, or it
  followed by -<n>); delete it in the app and type /devkit roadmap again' }`. A block costs no model
  call (task 3.6) and its reason is the one channel a firing has besides the note, as the run's end
  uses it (`devkit roadmap: the run is over; delete its scheduled task in the app`). A tag whose name
  does not start with `devkit-roadmap-tick-`, or whose line names another root, prints nothing as
  today (another task, another project). `rootOfPrompt` keeps its answer (the root, or null); the
  unread case is found by a second reader, `unreadTaskOf(prompt)` (`{ name, root }` or null), called
  only after `rootOfPrompt` gave null and the raw match held. `guard.mjs` needs no unread case: such
  a firing never reaches the model, so its session has no hook calls to judge.
- **AC-3 read with it.** AC-3's "any other prompt … gets no output" is read as before: a firing whose
  tag and line are this project's is a tick's envelope, not another prompt; the bare stored prompt,
  another task's tag and another root's line still print nothing.
- **The record.** `ADR 0044` decision 2 describes the tag as `<scheduled-task
  name="devkit-roadmap-tick-...">`, which holds `<id>-<n>`, and decision 1 names one task of the
  project with no id rule; D-5 is the plan's, so no record changes. The roadmap-conductor delta's
  new requirements "The run's scheduled task is the id the app gave" and "A firing is read by its
  task's id or that id with the app's suffix" and the coordination-locks delta's "A roadmap run is
  known from the session's own record" state it, each with its scenarios.

### D-34 A boarded change's end holds it boarded, and a merged train lets its changes go on (defects 9 and 10, D-21, D-7, AC-18)

Found by the owner's Mac re-running task 6.4 on the recipe of round 3 (the coordinator's report): a
change reached 8/8 and `deliver-check` said `boarded: waiting for the next train`; the run file then
held `holds.<id> = { kind: 'owner' }` and an owner line of gate `train`, and the next tick claimed
another item instead of dispatching the train. Read again at `9fa54e09`:

- **The cause.** The `boarded` step (`deliver-check.mjs:3148` for a change, `:2743` for an archive)
  is an owner end in the loop's table (`change-loop.mjs:1122`), whose key is `OWNER_STEP.boarded`,
  `waiting-train` (`change-loop.mjs:1150`); the end is `waiting('waiting-for-owner', OWNER_STEP[step],
  …)` (`change-loop.mjs:1485`), and `waiting` passes its key as the end's `why`
  (`change-loop.mjs:1242`, `finish` at `:1238-1240`). So the loop's end is `{ state:
  'waiting-for-owner', why: 'waiting-train' }`. `helperEnd` tests `why === 'boarded'`
  (`roadmap-loop.mjs:1438`), a value the loop never emits, and falls through to the owner gate:
  `GATE_OF_WHY['waiting-train']` is `train` (`change-loop.mjs:869`), so it writes the owner line and
  the `owner` hold (`roadmap-loop.mjs:1445-1447`). No `boarded` hold is written, so `facts.boarded`
  (`run-file.mjs:247`) stays false and rule 4a (`trainReady`, `run-file.mjs:287-288`) never gives
  `@train`; the `owner` hold is not ready while its line stands (`run-file.mjs:280`), so the tick claims
  the next item. Reproduced offline: change-loop's own `decide` (the `run` of `test-fixtures.mjs`) with
  the row `boarded` gives that end, and `helperEnd` on it writes `{ kind: 'owner' }` and a line of gate
  `train`. The test `conductor AC-18 helper-next: a boarded end is the boarded hold, not an owner line`
  (`roadmap-loop-conductor.test.mjs:995`) passes only because it hand-makes `why: 'boarded'`, and
  D-21's sentence "with the reason `boarded`" is the plan's own error, which this decision corrects.
- **The rule.** `helperEnd` compares the end's `why` with the key the loop emits:
  `why === OWNER_STEP.boarded`. **The shared name: `OWNER_STEP` is exported** from `change-loop.mjs`,
  frozen (`Object.freeze`), and imported by `roadmap-loop.mjs` beside `GATE_OF_WHY`
  (`roadmap-loop.mjs:40-51`). The loop builds the end from that table, so a renamed key moves the
  reader with it. Not a literal `'waiting-train'` in `roadmap-loop.mjs`: it can drift again with no
  test failing, which is how defect 9 came about. Not the gate (`safeGate(action) === 'train'`):
  `GATE_OF_WHY` maps keys to gates many to one (three keys give `merge`), so a later wait mapped to
  `train` would board a change by accident; the step's key is the fact. Not a new `TRAIN_WAIT`
  constant: one more name for a value the table already holds. The tests build the end with
  `decide`, so they read the same table as the code.
- **The GitHub wait of a train, checked too.** The branch `why === 'train'` of the `github` hold
  (`roadmap-loop.mjs:1433`) is reached: `mergeGate` (`roadmap-loop.mjs:1469`) emits `{ state:
  'waiting-on-github', why: 'train' }` for a merge step held while the clone's train is under way
  (D-25), and `conductor AC-22 train-merge: a merge step is held …` (`roadmap-loop-conductor.test.mjs:1340`)
  feeds that real end to `helperEnd` and reads `params.why` `train`. The loop's own train waits, the
  steps `on-train` and `wait-train` (`TRAIN_WAITS`, `change-loop.mjs:1060`; `deliver-check.mjs:2739`,
  `:2742`, `:3049`, `:3147`), end `why: 'waiting-github'` with `params.what: 'train'`
  (`change-loop.mjs:1471`): a change carried by a train, or left at its head by one, whose pull
  request is open. Their hold stays a plain `github` hold on purpose: the sweep's `waiting(id)`
  (`roadmap-loop.mjs:1310-1312`) reads the change's next action again, which stays
  `waiting-on-github` while that pull request is open, so the hold renews, and drops once it merged.
  Marking them `train` would make the sweep read the run's `train` record instead, which knows only
  a train a tick dispatched, not one the owner sent with a typed `/devkit train`. So nothing changes
  there but the name: the mark's literal becomes one module constant of `roadmap-loop.mjs`,
  `HELD_FOR_TRAIN = 'train'`, used where it is written (`mergeGate`, `helperEnd`) and read
  (`sweepRun`, `roadmap-loop.mjs:1278`), all three in that file.
- **A merged train lets its changes go on: defect 10** (found while following defect 9's path to the
  train's end, then reported by the Mac's round 2 on a real train as defect 10: after `train-end
  --kind merged` the change the train delivered kept its `boarded` hold for good, so no tick claimed
  it again for its retro, its archive pull request or its `live-check`). `train-end --kind merged`
  sets `train.hold` to null (`roadmap-loop.mjs:1900`) and leaves every `boarded` hold: `trainEndCmd`
  (`roadmap-loop.mjs:1887`) deletes one only for a change passed with `--why conflict`
  (`roadmap-loop.mjs:1912`); the sweep gives `archived` only to a change the base archived
  (`roadmap-loop.mjs:1274-1275`), and a train's merge delivers a change whose retro and archive
  follow (`docs/openspec-flow.md`, "Delivered by a train": `close-boarded-pr`, then the retro; the
  archive boards the next train). A `boarded` hold is never ready (`run-file.mjs:282`), so once the
  rule above writes it, a carried change would never be claimed again for its retro, and
  `facts.boarded` would stay true, rule 4a claiming a train at every firing. D-21's row "merged:
  the boarded changes get `archived` from the sweep" holds only for an archive's boarding. **Rule:**
  `train-end --kind merged` deletes the `boarded` hold of every change in each run file of the clone
  (`runFiles(start)`, the list the tick reads, `roadmap-loop.mjs:1303`), each file in its own
  `updateRun`, before the writes of the changes the train left (`--change <id> --why red|conflict`),
  so a `red` change still ends `blocked` with `train-red` and its line. A change that boarded after
  the train departed loses its hold too: its next drive reaches `boarded` again and holds it again,
  one drive's cost and no wrong merge, since its pull request was not on the merged train. Not
  `--carried <id>` ids passed by the tick's session from the train's record: an id the session leaves
  out keeps that change stuck as today, where dropping every hold fails safe. `departed`, `owner`
  and `base-red` keep their writes (the carried changes wait while the train is under way).
- **Defect 10's test goes the whole way** (task 7.13), not only to "the hold is deleted": a real
  train carries two changes and merges, and the test follows them from the `boarded` hold through
  `train-end --kind merged` and the next ticks to each drive's next step. On `delivery-train-fixtures.mjs`'s
  simulated GitHub, `bothOnTrain` (moved there from `delivery-train-after.test.mjs`, with a new
  `roadmap` option passed to `project` and a new `staged` option, both passed as
  `bothOnTrain('trunk-auto', { roadmap: roadmapOfIds('alpha', 'beta'), staged: true })`) departs a
  train of `alpha` and `beta` with green checks. **The `staged` option** is opt-in and defaults to
  `false`, so every existing caller of `bothOnTrain`, `addChange` and `prove` builds the same files
  as before: `bothOnTrain` passes it to `addChange` for each change, and `addChange` writes
  `requirements.md`, `specs/s/spec.md` and `tasks.md` each under a stage header of result `passed`
  (`test-fixtures.mjs`'s `head`, commit `none`) and passes it to `prove`, which writes
  `evidence.md` under its stage header and a `review.md` (`Consensus: PASS (round 1/2)`) under its
  own, both at the change's head. Without them a change of the devkit-lite flow has no stage file
  past the proposal, so its drive's next step is the grill, and `helper-next` never shows the
  retro or `close-boarded-pr` the test asserts; the
  conducted run is typed on `p.t.main` with the words `2` and its task recorded, as `conducted` does
  (`doRun`, then `installed`), over the roadmap `roadmapOfIds('alpha', 'beta')`; both changes are
  held `boarded` (the hold the fixed `helperEnd` writes, D-34's rule); the first tick claims the
  train; `mergeTrain` (moved with it) merges the train, GitHub marking `alpha`'s pull request merged
  and leaving `beta`'s open; `train-end --kind merged` records the end. Then: no hold of the run
  file is `boarded` and `localFacts(…).boarded` is false; the next tick claims `alpha` (`claim.change`,
  not `claim.train`) and the one after it `beta`; `helper-next --change alpha`, given the simulated
  GitHub's `env` and `gh`, prints the retro session (`kind` `session`, `step` and `stage` `retro`,
  the shape `change-loop-declared.test.mjs:861` reads as `isRetro`), and `helper-next --change beta`
  prints `close-boarded-pr` (`kind` `session`, `stage` `delivery`), the step before a carried
  change's retro when GitHub left its pull request open (`delivery-train-after.test.mjs`, `delivery-train
  P3 delivered: a pull request GitHub left open …`). Seen red at `af6cb407`: the next tick claims the
  train again (`claim.train` true), since both holds stay `boarded`.
- **Every value `helperEnd` and its callers branch on**, against what `change-loop.mjs` (and
  `roadmap-loop.mjs`'s own actions) emit, at `9fa54e09`:

| Value branched on | Branch | Emitted at | Matches | Fix |
|---|---|---|---|---|
| `held.why` `after` (its `recheckAt`); `load`, `place` kept as the hold's kind | `roadmap-loop.mjs:1425-1427` | `roadmap-loop.mjs:879`, `:894-896` (`sessionDecide`'s `held`), `:1536` (`openingOf`'s `held`) | yes | none |
| `end.state` `waiting-on-github` | `roadmap-loop.mjs:1433` | `change-loop.mjs:1471` (`what` `checks`, `train`, `archive-merge`, `merge`), `:1253` (`silent`); `roadmap-loop.mjs:1469` (`mergeGate`) | yes | none |
| `end.why` `train` (then `params.why` of the hold) | `roadmap-loop.mjs:1433` | `roadmap-loop.mjs:1469` (`mergeGate`) | yes | the literal becomes `HELD_FOR_TRAIN` |
| `params.what` `train` (not branched on: a plain `github` hold) | none; the sweep's `waiting(id)`, `roadmap-loop.mjs:1310-1312` | `change-loop.mjs:1471` with `TRAIN_WAITS`, `:1060` | yes, by design (above) | none |
| hold `params.why` `train` | `roadmap-loop.mjs:1278` (`sweepRun`) | `roadmap-loop.mjs:1433` (`helperEnd`'s write) | yes | `HELD_FOR_TRAIN` |
| `end.state` `archived` | `roadmap-loop.mjs:1434` | `change-loop.mjs:1318`, `:1474`; `roadmap-loop.mjs:1572` (the stand-in, D-29) | yes | none |
| `end.state` `blocked` with `why` `not-delivered` | `roadmap-loop.mjs:1435` | `change-loop.mjs:1274` (K2, through `blocked`, `:1241`) | yes | none |
| `end.state` `blocked`, any other `why` | `roadmap-loop.mjs:1436` | `change-loop.mjs:1241` (`blocked`), `:1473` (`BLOCKED_STEP`, `:1147`), `:1315` (`previous-script`), `:1429` (`no-place`); `roadmap-loop.mjs:1516` (`cannot-open`), `:1537` (`not-on-roadmap`), `:1573` (`base-only`) | yes | none |
| `end.why` `boarded` | `roadmap-loop.mjs:1438` | nowhere: the `boarded` step's end is `OWNER_STEP.boarded`, `waiting-train` (`change-loop.mjs:1150`, `:1485`) | **no** | `why === OWNER_STEP.boarded`, `OWNER_STEP` exported frozen |
| `end.state` `waiting-for-owner`, any other `why`, through `gateOf` | `roadmap-loop.mjs:1439-1447` (`safeGate`; `GATE_OF_WHY`, `change-loop.mjs:865-871`) | `change-loop.mjs:1479` (approval), `:1485` (`OWNER_STEP`), `:1283` (budget) | yes: every `OWNER_STEP` value and both approval keys and the budget key are `GATE_OF_WHY` keys | none |
| `opening.hold.end.why` `cannot-open` | `roadmap-loop.mjs:1589` | `roadmap-loop.mjs:1516` (`nameInvalidEnd`), returned at `:1538` | yes | none |
| `onBase` `folder` (the `base-only` entry of `declared`) | `roadmap-loop.mjs:1585` | `roadmap-loop.mjs:1570-1573`, the same call | yes | none |
| `end.why` `previous-script` (`isPrevious`) | `roadmap-loop.mjs:164`, read at `:641`, `:2251` | `change-loop.mjs:1315` | yes | none |
| `end.why` `no-place` | `roadmap-loop.mjs:2060` (`statusJson`) | `change-loop.mjs:1429` | yes | none |
| hold kind `boarded` (`facts.boarded`, rule 4a) | `run-file.mjs:247`, `:287-288` | `roadmap-loop.mjs:1438`, never reached today | **no** | the rule above |
| a `boarded` hold after the train merged (defect 10) | `run-file.mjs:282` (never ready) | `roadmap-loop.mjs:1900` (`train-end merged` keeps it; only `--why conflict` deletes one, `:1912`) | **no** | `merged` deletes every `boarded` hold |

  A `no-place` end reaches `helperEnd`'s blocked branch only for a change whose claim names a machine
  and its places (`placeFacts`, `change-loop.mjs:1705-1716`), which a conducted opening never writes
  (D-13: `open` with no `--machine`); it stays as it is.
- **The tests feed the real ends.** Task 7.12's rows build each end with `decide` (the `run` of
  `test-fixtures.mjs`, with `rowOf(<step>)` at the delivery stage, `archiving`, `offline`, `after` and
  `place` as the loop's own tests give them), or take `mergeGate`'s, `sessionDecide`'s, `openingOf`'s
  and the stand-in's real output; no row hand-makes an end's `why`.
- **Migration.** A run file a fixed pack finds with the old `owner` hold and a line of gate `train`
  keeps it until the owner answers it (`answered --change <id> --gate train` deletes both,
  `roadmap-loop.mjs:1789-1791`); the next drive then holds the change `boarded`. The re-run of 6.4
  starts from a new scratch project (the recipe's step 2), so it meets none.
- **The two smaller findings of the same run, out of scope.** Each is outside `roadmap-conductor`:
  a lone `/devkit change` meets it the same way. Task 7.14 writes their follow-up lines.
  - (a) The planner writes phase tasks whose check reads `origin/main...HEAD`, which shows only
    committed work, while the tdd-implementer never commits (`plugins/core/agents/tdd-implementer.md:13`);
    the check cannot pass inside its own stage, so a small `devkit-lite` item ends `blocked
    no-progress` (`change-loop.mjs:1269`, K1) when the stage is handed again with nothing changed.
    It lives in the planner's task rules (`plugins/core/agents/change-planner.md`, the `tasks`
    instruction of `plugins/openspec/schemas/devkit-lite/schema.yaml`) and the implementer's
    contract, the `change-stages` capability.
  - (b) The merge setup is judged at the item's branch head: `mergeSetup`
    (`plugins/openspec/hooks/merge-setup.mjs:134-149`) checks that the reviews workflow is committed
    at `HEAD` (`:147`, `committedAtHead` at `:127-129`, `git cat-file -e HEAD:<path>` in the item's
    worktree), read by `deliver-check.mjs:3223` and given as `stop-merge-setup` (`:2693`, `:2965`),
    so a `/devkit setup` done on `main` while an item is open blocks it `merge-setup` until its branch
    merges `main`. The coordinator asks to read the file from the base, or to say why not. **Not
    from the base, because a base that holds the file is not yet a pull request that can use it:**
    the ruleset `/devkit setup` writes requires the `devkit-reviews` check with
    `strict_required_status_checks_policy: true` (`merge-setup.mjs:164`), so GitHub merges the item
    only once its branch holds the base, and the file with it; and the workflow runs `on:
    pull_request` (`plugins/openspec/skills/devkit/templates/devkit-reviews.yml:2-3`), from the pull
    request's merge commit, which GitHub does not build while the branch conflicts with the base, so
    then the required check never reports. Read from the base, the preflight would pass and the item
    would then wait on a merge GitHub refuses as behind, or on a check that never comes, with no step
    that names the cause. The file has to be in the branch before the merge, so the check stays at
    the head. **The better answer** is the next step, not the place of the read: when the file is
    missing at `HEAD` and present on `origin/<base>`, the delivery checker gives `update-branch` (the
    step it already gives a pull request behind its base, `deliver-check.mjs:3078`) instead of
    `stop-merge-setup`, so the drive merges the base and goes on; the other three items of the
    preflight read the repository's settings and stay blocking. That step is the delivery checker's
    (`change-delivery`), which a consumer's CI also downloads (the template's `curl` lines), so it is
    the follow-up line below, not this change.
  - The lines, appended by task 7.14 to `openspec/roadmaps/coordinator.md` under a new round heading
    `## Round <next free label>: follow-ups of helper-conductor's real run`:
    - `- [ ] lite-task-checks-before-commit (after: helper-conductor) — found by helper-conductor's real run (2026-11-29): the planner writes phase tasks whose check reads origin/main...HEAD, which shows only committed work, while the tdd-implementer never commits, so the check cannot pass inside its own stage and a small devkit-lite item ends blocked no-progress. Make the planner's checks read the working tree (git diff origin/main, git status), or say in the implementer's contract how a check that needs a commit runs, with a test on the planner's or the schema's tasks instruction.`
    - `- [ ] merge-setup-at-base (after: helper-conductor) — found by helper-conductor's real run (2026-11-29): mergeSetup (plugins/openspec/hooks/merge-setup.mjs) checks the reviews workflow at the change branch's HEAD, so a /devkit setup done on main while an item is open blocks that item merge-setup until its branch merges main. Reading the file from the base is not the fix: the strict ruleset merges the item only once its branch holds the base, and the pull_request workflow runs from the merge commit, which a conflicting branch does not get. When the file is missing at HEAD and present on origin/<base>, give update-branch (merge the base, as for a branch behind it) instead of stop-merge-setup; the other three items read the repository's settings and stay blocking. With a deliver-check test.`
- **The record.** `ADR 0044` decision 12 says the tick dispatches the train when a change has
  boarded and names no reason key or hold; this decision builds it and changes no record. The
  roadmap-conductor delta's requirement "A boarded change gets its train dispatched" gains two
  SHALL sentences (a boarded end is recorded boarded with no owner line; a merged train's carried
  changes no longer wait as boarded) and the scenario "A boarded change's end holds it boarded", and
  its scenario "A merged train" says a next tick claims a carried change and its drive's next step is
  its retro (first the close of its own pull request when GitHub left it open), or the change is
  recorded archived when the train carried its archive, instead of "are recorded archived".

### D-35 A quoted settings value is read to its unescaped closing quote (finding (a), D-25, delivery-train, AC-18)

Found by the owner's Mac in round 2 on a real train (the coordinator's report): the project's
`openspec/config.yaml` held `train: "node -e \"…\""` and the settings were read as `node -e \`. Read
again at `af6cb407`:

- **The reader.** Every key of the `devkit:` block (and of a change's own block) is read by
  `parseDevkitBlock` (`plugins/openspec/hooks/guard.mjs:121`), which takes each value through
  `plainValue` (`guard.mjs:93-101`, called at `:137`), and `delivery.train` and `delivery.live` (D-25's
  key) also through `unclosedQuote` (`guard.mjs:104-108`, called at `:141-142`). `plainValue` ends a
  quoted value at the next quote of its kind (`text.indexOf(quote, 1)`, `guard.mjs:97`), so
  `"node -e \"process.exit(0)\""` ends after `node -e \` and the rest of the line is dropped;
  `unclosedQuote` finds that second quote and calls the value closed, so `trainSetting`
  (`guard.mjs:209-215`) gives `{ suite: 'node -e \\', problem: null }` and nothing refuses it: the
  train would run a cut command. Reproduced offline at `af6cb407` with `parseDevkitBlock` and
  `trainSetting`. Every reader of the train gets that value: `readDevkitSettings`
  (`plugins/openspec/hooks/change-loop.mjs:122`, the train at `:139`), `deliveryConfig`
  (`deliver-check.mjs:182`), the base's read (`deliver-check.mjs:3754`), `readTrainSetting`
  (`guard.mjs:232`; `conduct-check.mjs:742`, `:767`) and `readLiveSetting`. `flow-check.mjs:101-109`
  holds a copy of `plainValue` for the tests' commands (`readTestSettings`, called at `:140`), with
  the same cut. A single-quoted value is cut the same way at a doubled quote: `'it''s'` reads `it`.
  YAML, which the OpenSpec CLI reads the same file with, decodes `\"` and `\\` inside double quotes
  and `''` inside single quotes.
- **The rule: the reader is fixed, the value is not refused.** A quoted value is read up to its
  closing quote as YAML reads it: inside double quotes `\"` is a quote and `\\` a backslash, and
  neither ends the value; inside single quotes `''` is a quote; a backslash before any other
  character is kept as written, both characters. A value whose opening quote no unescaped quote of
  its kind closes is still an unclosed quote, whose text is the rest of the line read the same way
  (as today, with the escapes now decoded): `unclosedQuote` reads the same scan, so `train: "npm
  test \"` is refused as an unclosed quote is today, the reply `setting-unknown` with the setting
  `delivery-train` and the accepted `a command whose quotes are closed` (`change-loop.mjs:151`). No
  message key is added to either `MESSAGES` table, and no reason key changes. **The shape:** one
  scan, `quotedValue(text)` in `guard.mjs`, returns `{ value, closed }` for a text that starts with a
  quote; `plainValue` returns its `value` (then, as today, nothing after the closing quote is read,
  a trailing `# comment` included), and `unclosedQuote` returns `!closed`. The copy in
  `flow-check.mjs` is replaced by guard's: `plainValue` is added to the file's existing
  `import { … } from './guard.mjs'` line (`flow-check.mjs:10`) and exported again with
  `export { plainValue }`. A bare `export { plainValue } from './guard.mjs'` binds no local name, so
  `readTestSettings`, which calls `plainValue` in that file, would not find it. The tests' commands
  are read by the same rule and `FC.plainValue` stays exported for its test
  (`flow-check.test.mjs:2062`).
- **Why the fix, not a refusal.** The reader is one this change already edits (`guard.mjs`: D-26,
  D-32, D-33), and it reads this change's own key `delivery.live` (D-25) through the same two
  functions. The fix is one function of about fifteen lines in place of two. A refusal would make the
  owner rewrite a valid YAML value into one the reader takes (single quotes around a command with
  double quotes, which fails again for a command holding both), would add a refusal of a value the
  file's other reader, the OpenSpec CLI, reads whole, and would need its reason key in both tables.
  The train setting is the one AC-18's real run needs (task 6.4). A YAML parser is not added: the
  block is read by indentation with no dependency (`guard.mjs:112-120`, delivery-models D-1), and only
  the quoting is wrong.
- **The limit, documented.** The other escapes of a YAML double-quoted value (`\n`, `\t`, `\u…`) are
  not decoded: a backslash before any other character stays as written, where YAML would decode it or
  refuse it. `docs/openspec-flow.md` ("The delivery train", the paragraph on the key's refusals at
  line 731) gains one sentence: inside double quotes `\"` is a quote and `\\` a backslash, inside
  single quotes `''` is a quote, any other backslash is kept as written, and a command that needs a
  newline or a tab is a script the key runs.
- **What reads differently.** Only a quoted value that holds `\"`, `\\` or `''`, the values cut
  today; every other value reads as before. The K rows pin that: the `delivery-train config:` tests
  of `delivery-train-boarding.test.mjs` (an unclosed double or single quote refused, a quoted command
  keeping its `&&` and `#`), `stage-roles flow settings: plainValue is the rule of the devkit block,
  moved to the checker` (`flow-check.test.mjs:2062`), `conductor AC-22 live setting: liveSetting reads
  the key, an unclosed quote is refused, no key gives none` (`guard.test.mjs:2167`) and `change-budget
  AC-5 a quoted value, a comment and an unclosed quote read the number`
  (`change-loop-remote-state.test.mjs:568`).
- **The tests (task 7.15)**, three new ones in `plugins/openspec/hooks/guard.test.mjs` beside the live
  setting's test, each seen red at `af6cb407`:
  - `conductor AC-18 settings: a double-quoted value reads \" as a quote and \\ as a backslash, so the train is the whole command`:
    `GUARD.plainValue` on `"node -e \"process.exit(0)\""` (with and without a trailing `# note`)
    gives `node -e "process.exit(0)"`, on `"a\\b"` gives `a\b`, on `"a\nb"` gives the four
    characters `a\nb`; `trainSetting` of a trunk-auto block with that train gives `{ suite: 'node -e
    "process.exit(0)"', problem: null }` and `liveSetting` the same command. Red: `node -e \`.
  - `conductor AC-18 settings: an escaped quote closes no value, so a train ending in \" is refused, and a single-quoted value reads '' as a quote`:
    `trainSetting` of `train: "npm test \"` is `{ suite: null, problem: { kind: 'unknown', setting:
    'delivery-train', value: 'npm test "' } }`, `liveSetting` of the same value has the problem
    `delivery-live`, and `plainValue` on `'it''s'` gives `it's`. Red: the suite `npm test \` with no
    problem, and `it`.
  - `conductor AC-18 settings: flow-check reads with guard's plainValue, and the file's train reaches readTrainSetting and readDevkitSettings whole`:
    `FC.plainValue === GUARD.plainValue`; a temporary project whose `openspec/config.yaml` holds
    `schema: devkit`, `model: trunk-auto` and the escaped train gives that whole command from
    `GUARD.readTrainSetting(root)` and from `readDevkitSettings(root).train.suite`
    (`change-loop.mjs`). Red: two functions, and `node -e \`.
  No test file is added: `guard.test.mjs` is already a test of the `files` keys `guard.mjs`,
  `flow-check.mjs` and `change-loop.mjs` in `scripts/test-map.json`, so `--own-files` selects it.
- **The spec.** The `delivery-train` capability's requirement "The train is switched on by one
  setting" gains the SHALL sentence of the quoting and the scenario "A command with escaped
  quotes"; its requirement "A train setting the model cannot carry is refused" says that an escaped
  quote closes nothing, with the scenario "An escaped quote at the end"
  (`specs/delivery-train/spec.md`, a new delta of this change). No ADR decision names the reader's
  quoting, so no record changes.
- **The real run.** The recipe's step for task 6.4 sets the train to a command with escaped quotes
  and copies the settings' train and the train record's command into `proof/run-4.md`.

### D-36 The board's row of a named roadmap's change, joined with the conducted run (the merge of `origin/main` at `e1a8a7b`, AC-7, AC-10)

The merge of `origin/main` at `e1a8a7b` (`round-29-link-and-criteria-fixes`, its design D-5 and
AC-4, archived at `openspec/changes/archive/2026-11-29-round-29-link-and-criteria-fixes/`) brought
into `plugins/openspec/hooks/roadmap-loop.mjs` a rule that now shares one condition with this
branch's conducted run. Main's side: on the board (`collectRoadmap` with `wheres: 'board'`, the
`status` verb's only caller), each open change a named roadmap lists and this roadmap does not is
recorded in `heldBy` (its roadmap's name), `otherActions` (its own `nextAction`) and `otherRuns`
(that roadmap's `readRun(runFilePath(start, name))`); `boardRows` then puts its row in its state's
block (since the merge of `9542659a`, `boardPlaces` places it and `boardRows` only renders the
places, D-40), through `stateRow`, with the text `{where} · roadmap {name}` (`status-roadmap-row`), and keeps
it under "Outside the roadmap" when no roadmap lists it, its action cannot be read, or it began
under the previous script. Its invariant (round-29 AC-4): the change takes its state from that
roadmap's own run file, never from the board's own run. The branch's side, inside the same call: the
conducted test in `stateRow` (helper-conductor D-2 and D-8), `f.run?.task`, which reads the claims,
holds and owner line from `f.run` and adds `· status-owner-here` to an owner row.

- **The joined condition.** `boardRows` (`boardPlaces` since the merge of `9542659a`, D-40) hands `stateRow` the object `{ ...f, ...f.otherRuns?.[name],
  actions: f.otherActions }`. The spread replaces the top-level `task`, `claims`, `holds` and
  `ownerWaits` with the named roadmap's, but `f.run` stays the board's own run. So: (a) the board's
  run not conducted and the named run conducted reads the named run's facts through the spread, as
  both sides mean; (b) the board's run conducted reads the named roadmap's change from the board's
  own `task`, `claims`, `holds` and `ownerWaits`, against main's invariant (a hold the default run
  records for that id moves the named change, a change with nothing recorded reads "the next tick"
  from the wrong task). The rule: a named roadmap's change is judged from that roadmap's run file
  alone, conducted or not, whichever roadmap's run is conducted. The fix, made only if task 7.16's
  rows show (b) red: the object also sets `run: f.otherRuns?.[name] ?? {}`, so the conducted test and
  its facts read the same file the spread reads (task 7.16 made it; on the merge of `9542659a` it
  sits in `boardPlaces`' row of a `heldBy` change, D-40). Main's `roadmap-loop.test.mjs` fixtures pass
  `otherRuns: { alpha: {} }`, whose `task` is absent, so their rows do not change.
- **The options main's block leaves out.** Main's `nextAction(start, id, { env, lang: l, openspec,
  gh })` carries no `after`, `handOffs` or `fetchBase`, where this branch's own lines carry them. That
  is right on the board: its one caller (`statusCmd`, `roadmap-loop.mjs:2148`) passes no `after`, no
  `retry` (so no `handOffs`) and no `fetchBase` ("`status` and the locks leave it out", the comment of
  `collectRoadmap`), so the options are the defaults the branch's own lines get on the same call.
  Nothing is added.
- **The keys the merge dropped.** Main's `collectRoadmap` also computed `waitsFor` (a plan-stage
  change's first dependency not archived) and `unpushed` (an own change's unpushed work) and returned
  them, both only under `run.changeSessions`, and main's `boardRows` read `f.unpushed`. This branch's
  phase 5 (commit `9191dc3a`, D-12) removed `changeSessions`, `startedSessions` and the session-mode
  rows of the board (AC-10); the merged file has no reader of either key (`f.unpushed`, the
  `waitsTurn` and `sessionMode` rows are gone), and `readRun` no longer reads `changeSessions`, so the
  block was dead on the merged base. Dropping both keys removes no behaviour the branch did not
  already replace. The merge of `9542659a` brought main's session-mode rows back in their new place,
  `boardContext` and `boardPlaces` (`sessionMode`, `waitsTurn` and its `queue.turn` row, the
  `changeSessions` term of `noMachine`, a held-after change's `waitsFor` read from `f.waitsFor`), and
  they were removed there for the same reason (D-40). A conducted run's change that waits for a dependency is held `after` by the tick
  (D-7, `line.cls === 'waiting'` in the claim) and shown in the queue block by the line's own
  `waitsFor`, and unpushed work is the tick session's own (D-7), not a board row. A line's own
  `waitsFor` field of `classifyLines` is not touched: it is a different key.

**The rows of D-36** (`roadmap-named.test.mjs`, suite roadmap-named, through `status` on a project
with the default roadmap and `alpha`, the helpers `openOnAlpha`, `writeRunAt`, `alphaFile`,
`statusOf`, `blockOf` and `rowsOf` of the `round-29 AC-4` tests):

| Test | Expected on the merge commit |
|---|---|
| `conductor AC-7 board: a conducted default run judges an alpha change from the alpha run file, not from its own task, holds and owner line` (the default run records a `task`, a `holds.a1` and an `ownerWaits.a1`; the alpha run nothing: `a1` is under "Waiting for you" from its own action, its row ends `· roadmap alpha` and carries no `status-owner-here`) | red (case (b)) |
| `conductor AC-7 board: with both runs conducted, an alpha change reads the alpha run's hold, not the default run's` (each file records a `task`; the default run's `holds.a1` is `place`, the alpha run's `load`: `a1`'s row is the `load` hold's text in the queue block, naming the roadmap) | red (case (b)) |
| `conductor AC-7 board: a conducted alpha run's owner line puts its change in "Waiting for you", answered in the session the run was typed in` (the alpha run records a `task` and an `ownerWaits.a1`; the default run nothing: the row holds `status-owner-here` and ends `· roadmap alpha`) | passes (case (a)), seen passing |
| `conductor AC-10 board: the board's facts carry no waitsFor or unpushed map (the session-per-change facts removed)` (`collectRoadmap(root, { wheres: 'board' })` on the same project: neither key is own) | passes, seen passing |

Main's side stays covered unchanged: the six `round-29 AC-4` tests of `roadmap-named.test.mjs` and
the three named-roadmap rows of `roadmap-loop.test.mjs` (`a named roadmap's open change is a row of
its state's block`, its Brazilian Portuguese row, `a change no roadmap lists stays outside`); task
7.16 runs them with its own rows. No spec delta changes: the rule is round-29 AC-4's, which the
conducted run now keeps too, and `ADR 0044` names no board row, so no record changes.

### D-37 The Mac round-2b defect table, row by row (defects 11, 13 and 14 of that table, AC-22, change-coordination)

The owner's Mac ran round 2b on the packs of `9fa54e09` (tasks 7.10 and 7.11 built), 2026-11-29
17:08 to 17:44 UTC, with two `devkit-lite` items, `item-i` and `item-j` (`proof/run-real-3.md`,
section "Round 2b", its data in `proof/run-real-3/round-2b/`). Its one table numbers fourteen
defects its own way: 1 to 6 are round 1's, 7 to 14 its own, and the column "relay 7/8" names this
branch's defects 7 and 8 (D-32, D-33). Its rows 8 to 10 were fixed on this branch after the packs
it ran (`b6837969`), so it reports them "not re-tested".

| Its # | Its defect | This branch | The commit, or why not | Status, and the recipe step (`proof/real-run-recipe.md`) |
|---|---|---|---|---|
| 1 | `tickRootOf` needs the scheduler's header | defect 1, D-26, task 7.2 | `0d8c4764` | fixed; round 2 and 2b show the change on the `agent` and `stop` lines |
| 2 | one-letter ids | defect 2, D-27, task 7.3 | `0d8c4764` | fixed (`name-invalid`, no live claim) |
| 3 | a refused sweep starves the queue | defect 3, D-28, task 7.4 | `0d8c4764` | fixed; the extra `tick` calls per firing are D-28's accepted cost (Risks, "A delegated gate the tick's session never records") |
| 4 | the archive leaves the main checkout behind | defect 4, D-29, tasks 7.5 and 7.5b | `0d8c4764` (7.5), `50d79b2d` (7.5b) | not re-exercised (no archive pull request in round 2b): section 6 (task 6.4), the archive pull request's bullet, which this revision makes read `helper-next` after the archive's merge with the main checkout left as it is |
| 5 | the pack options are not in the note | defect 5, D-30, task 7.6 | `0d8c4764` | fixed as to the note (it names each default used). That a project-scope install gets no `CLAUDE_PLUGIN_OPTION_*` is out of scope: it is the host's, and D-30 has the docs say where to set them; no roadmap line, nothing in the packs can change it |
| 6 | the default schema `devkit-lite` (no plan approval) | the recipe fault of round 2, D-31 | the recipe rewritten at `2c9bc358`, brought to the packs by task 7.7 at `5d16c21c` | not re-exercised as such (round 2b set `schema: devkit` by hand for 6.1): section 2, its `grep -n '^schema:' openspec/config.yaml` check. `/devkit setup` offering `devkit-lite` and that script having no plan approval are by design |
| 7 (relay 7) | the guard loses the run in a worktree cwd | defect 7, D-32, task 7.10 | `9fa54e09` | fixed (0 `no-run` of 41 lines; the replay names the change) |
| 8 | a boarded change recorded as an owner wait | defect 9, D-34, task 7.12 | `b6837969` | not re-exercised (round 2b ran `9fa54e09`): section 6, the boarded bullet (`holds.<id>.kind` is `boarded`, no `ownerWaits.<id>`) |
| 9 | the settings reader cuts a value at `\"` | finding (a), D-35, task 7.15 | `b6837969` | not re-exercised: section 6, its first bullet (`readTrainSetting` prints the whole command, the train record's `Suite:` line names it) |
| 10 | a merged train's change keeps its `boarded` hold | defect 10, D-34, task 7.13 | `b6837969` | not re-exercised: section 6, the boarded bullet after `train-end --kind merged` (no `boarded` hold, the next tick claims the carried change) |
| 11 | `test-run` mis-splits an inline command | new: D-37 (a), task 7.17 | not built yet | open until 7.17; section 3, step 4's `test-run` lines (added by this revision) |
| 12 (relay 8) | the task id with the app's `-<n>` suffix; the task folder left | defect 8, D-33, task 7.11 | `9fa54e09` | fixed for the suffix. The folder a deleted task leaves under `~/.claude/scheduled-tasks/` is out of scope: it is the app's, and D-33 reads the id the app then gives; no roadmap line, nothing in the packs can change it |
| 13 | the planner's phase 2 needs a commit | D-34's smaller finding (a), its line `lite-task-checks-before-commit` written by task 7.14 at `4e9e9734`; now D-37 (c), tasks 7.18 and 7.19 | not built yet | open until 7.18 and 7.19, which deliver the roadmap line, so 7.19 ticks it; section 6's `tasks.md` read of a `devkit-lite` item (added by this revision) |
| 14 | `no-progress` on a re-hand with the work done | new: D-37 (b), task 7.18 | not built yet | open until 7.18; section 6's same read, and a re-hand of an item whose only open task is a mis-written gate (added by this revision) |

**What round 2b's items actually held** (read with this branch's `readPhases` on the files as the
Mac copied them; this branch then fenced six copied files, these two among them, so that the
language check reads their Portuguese and their links as a quotation, each line kept):
`item-i`'s plan had two phases, each with a well-formed `Gate:` task, and no check that reads a
commit (its 1.3 compares `git diff --name-only origin/main` and the untracked files, the working
tree); its second implementer was still running phase 2, the validation, when the run was stopped.
`item-j`'s plan had the same two phases, but its gates read `- [ ] 1.9 Gate (no test command is
declared; ...): ...`: the description starts with `Gate (`, not `Gate:`, so `parseTasks`
(`deliver-check.mjs:636-651`) reads an ordinary task and `readPhases` gives phase 1 `open: ['1.9']`
and `gate: null`. The implementer ticked 1.1 to 1.3, left 1.9 as a gate (its contract, "Never tick a
task whose text starts with `Gate:`", `plugins/core/agents/tdd-implementer.md`, "Stop at the phase
gate", read loosely), the delivery checker handed `implement` phase 1 again, nothing changed, and
`decide`'s guard ended the run `no-progress` (`change-loop.mjs:1271`). So the Mac's row 14 is a
mis-written gate, not a check that needs a commit; the commit case (row 13, round 2's `item-c`) is
real too and has no other way out. Both are fixed below.

**(a) `test-run` keeps a command's words (its 11, task 7.17).** `testRunCmd`
(`roadmap-loop.mjs:2018-2054`) joins every argument after `--` with one space (`:2020`) and runs the
result under `sh -c` (`:2045`). A command given as words loses its quoting: `test-run --change a
--kind gate -- sh -c 'printf "%s\n" a | grep a'` runs `sh -c printf "%s\n" a | grep a`, whose inner
shell gets `printf` alone (`printf: usage`), and `-- node -e 'process.exit(5)'` gives `sh` the text
`node -e process.exit(5)`, a syntax error (both reproduced under `sh` while planning).
- **The rule.** Exactly one argument after `--`: it runs under `sh -c <that argument>`, as today, so
  a pipe, `&&` or a redirection written in one quoted string works (`liveCheckCmd`, `:1525`, passes
  `delivery.live`'s command as one string; so do the `test-slots.test.mjs` tests at `:237`, `:260`,
  `:268`, `:274`). Two or more: `spawn(args[0], args.slice(1))`, no shell, so each word reaches the
  program as written. An empty first word, or a single argument that is empty once trimmed, is the
  usage error it is today (exit 3, nothing taken). The rest is unchanged: `detached: true`, the group
  kill on a signal, `DEVKIT_TEST_CONCURRENCY`, the exit code (`127` when the program is not found,
  the `error` event).
- **The test that relied on the join.** `capacity AC-22 test-run: no run file, or no task in any run
  file, runs the command at once with no slot` (`test-slots.test.mjs:224-232`) passes `'echo', 'ran',
  '>', <file>`: four words that work only because they are joined into one shell line, the defect
  itself. Its invariant (no run file, or no task: the command runs at once with no slot taken) is the
  verb's, its layer the verb as a process on a fixture clone, its suite test-slots; the edit gives it
  the one string `` `echo ran > ${file}` ``, and nothing else in it changes. A carve-out (join when a
  word is a shell operator) is rejected: it guesses at the caller's meaning, and a word `>` that is a
  real argument (a `grep` pattern) would be read as a redirection.
- **The texts.** The usage line (`roadmap-loop.mjs:1030`) reads `test-run (--change <id> | --train)
  --kind suite|gate -- <command> | -- <program> <arg>...`; `capSentence` (`:1490`) keeps its words
  up to `(--concurrency=${caps.concurrency}).` and adds `Give the command as one quoted argument to
  run it under sh -c (a pipe, && or a redirection), or as separate words to run that program with no
  shell.`; the `devkit` skill's step 5 of "A tick" (`plugins/openspec/skills/devkit/SKILL.md:309`)
  gains the same sentence, and its train item (`:307`) says `detail.command` goes as one quoted
  argument; `docs/openspec-flow.md` ("The test capacity", `:378`) says "runs the command, one quoted
  argument under `sh -c`, several words as that program with no shell". The pins searched by text
  and by name: `roadmap-loop-conductor.test.mjs:1420` matches the cap sentence's end with a regex
  ending in `$` (edited: the new last sentence), `:1895` and `:1940` match `test-run --train --kind
  suite -- <detail\.command>` and `test-run --change <id> --kind gate -- <command>` in the skill (K:
  both literals stay), and no test pins the usage line or the docs' sentence.
- **The roadmap-conductor delta** gains the requirement "The run's test command keeps a command's
  words", with the scenarios "An inline command" and "An empty first word".

**(b) A re-hand that changed nothing, read by its open tasks (its 14 and 13, task 7.18).** Today the
guard of `decide` (`change-loop.mjs:1267-1279`) ends the run `no-progress` whenever the action's
progress key (`${stage}/${step}@${fingerprint}`, `:1257`; the fingerprint is `flow-check.mjs`'s
`fingerprint`, `:157-171`: the head, the status, the diff and the untracked files' bytes) equals the
previous one. For an `implement` hand-off that is right only when the implementer could have done
something. Which open tasks it cannot do:
- **A `Conductor:` task** never reaches this guard: the delivery checker gives `conductor-task`
  when such a task leads the phase and stops an `implement` hand-off before the first one (`stopAt`,
  `deliver-check.mjs:3035-3046`, the change-delivery requirement "A task marked for the conducting
  session is not the implementer's"), so the handed tasks hold none, and the session's step has
  another progress key. Pinned as it passes.
- **The next phase** is already named: the row carries `phase: <n>` and the brief `step implement
  {"phase":<n>}`; going from phase 1 to 2 ticks phase 1's tasks and gate in `tasks.md`, which moves
  the fingerprint, so the key differs and the hand is not judged no-progress. Pinned as it passes.
- **A task whose check reads a commit.** The implementer never commits (`tdd-implementer.md`, "You
  don't commit"), so a check that reads `origin/<base>...HEAD` cannot pass in its stage. Recognised by
  the task's text alone, observable and simple: `needsCommit(text)` (exported, pure) is true when the
  text holds `...HEAD` or `..HEAD`, `HEAD~` or `HEAD^`, or `origin/<name>..` / `origin/<name>...` with
  nothing after the dots (the range git ends at `HEAD`): the regex
  `/\.\.\.?HEAD\b|\bHEAD[~^]|\borigin\/[\w./-]+?\.\.\.?(?![\w.\/-])/`. `git diff origin/main`,
  `git status` and `git ls-files --others` read the working tree and are not matched.
- **A task that reads as a gate and is not one**: its description starts with the word `Gate` but
  not with `Gate:` (`/^Gate\b(?!:)/`), as `item-j`'s 1.9. The implementer leaves it, as a gate; the
  checker hands it as work. Widening `parseTasks` to take `Gate (…):` as a gate is rejected: the gate
  form is change-delivery's contract (its scenarios read `Gate:`), and a consumer's CI downloads
  `deliver-check.mjs`; the plan names the mis-written task instead, and 7.19's schema sentence keeps
  planners from writing one.

The rule, in the guard, only for the `implement` step and only when `after` equals the action's key
(every other step, the gate's session step of `change-loop-compozy.test.mjs:2248` included, keeps
today's rule): `facts.handed` (below) lists the tasks the hand-off gave the implementer. When none
is plain work (every one `needsCommit` or gate-like):
1. one gate-like task among them: the run ends `blocked` with the new reason `gate-form`, naming the
   first such task (`blocked-why.gate-form`: en `{stage} cannot finish task {task}: it reads as a
   gate, but its text does not start with "Gate:", so the plan needs that task fixed`; pt-BR
   `{stage} não consegue concluir a tarefa {task}: ela parece uma verificação de fase, mas seu texto não começa com "Gate:", então o plano precisa corrigir essa tarefa`);
2. else (every one needs a commit) with uncommitted paths outside `openspec/` (`facts.handed.dirty`,
   the delivery checker's `state.dirty`): the hand-off of the delivery's own `commit` step
   (`agent('delivery', 'commit-and-pr', 'commit', …)`, the `ROWS.commit` role and the ship-change
   `commit` row's commit-and-push with no pull request), with `detail: { paths: <dirty>, phase,
   tasks: <the handed ids> }`; after it the head moves, the next `implement` hand-off has a new key,
   and the implementer runs the checks on the commit and ticks them;
3. else (nothing to commit): `no-progress`, as today.
With one plain task among them, `no-progress` as today. The facts: `nextAction` reads them only when
the row's step is `implement` and an `after` is given (no other caller pays the read):
`facts.handed = { tasks: [{ id, text }], dirty }`, the tasks being `parseTasks` of the change's
`tasks.md` in the row's phase, open, not a gate, before `stopAt` when the row carries one;
`parseTasks` gains the field `text` (the description; its callers read fields by name, so no pin
moves: `deliver-check-items.test.mjs:496` and `deliver-check-records.test.mjs:505` map `id`,
`isGate`, `command`, `isConductor`). With no `facts.handed` (`decide`'s own tests, the CompozyOS
view) the guard is today's.

The change-coordination delta modifies "The loop does not repeat a stage that made no progress"
(copied whole from `openspec/specs/change-coordination/spec.md`, its two scenarios kept) with the
sentence and four scenarios. The message tables gain one key, so the pins by key were searched: the
`change-loop replies` tests of `change-loop-next.test.mjs` render every key and every `blocked-why.`
code of both tables (`renderings`, `:84-100`, its `SAMPLE` already has `task` and `stage`) and refuse
a hyphenated id in a text (`:105-111`): the new text holds none; `BLOCKED_OF` (`:1045`) maps a
stage agent's failure and is not involved.

**(c) The planner's tasks instruction (its 13, task 7.19).** The `tasks` instruction of
`plugins/openspec/schemas/devkit-lite/schema.yaml` (`:244-327`), and its copy
`openspec/schemas/devkit-lite/schema.yaml`, gains after "End each group with a gate task, e.g. …":
`A small item is one phase: use as few phases as the work needs, since every phase is a separate
agent run, and split only where one part must be green before the next can start.` The full script's
instruction (`plugins/openspec/schemas/devkit/schema.yaml:400-410` and its copy) already has the
phases sentence. All four gain: `The implementer never commits, so every task's check passes on the
uncommitted working tree: no check reads a commit or a range ending at HEAD (origin/<base>...HEAD,
HEAD~1); compare with git diff origin/<base> and git status instead. A gate task's description starts
with exactly Gate: and then its command in backticks; any other first word makes it an ordinary
task.` `openspec/config.yaml`'s `rules.tasks` (`:60-64`, "One "## N." group per phase, each ending
with a gate task that names the test command") is left as it is: it is this repository's rule for
its own changes, which always declare a test command and are rarely small, and it does not contradict
the schema (one group is one phase, and a small item has one). The schema text is pinned only by
`change-loop-declared.test.mjs` (T69's `SCHEMA_SENTENCE`, which stays, and `guard.test.mjs`'s
grill rule, another stage); the new sentences get their own test beside T69. Then the line
`lite-task-checks-before-commit` of `openspec/roadmaps/coordinator.md` (Round 30) is delivered by
this change: 7.19 ticks it `- [x]` and ends it with ` Delivered by helper-conductor (design D-37,
tasks 7.18 and 7.19).`, the roadmaps' convention for a done line (`openspec/roadmaps/train.md:4-5`);
`merge-setup-at-base` stays open.

**The `place` holds (its observation, not a defect).** With `places 1`, `item-i` and `item-j` were
held `place` until the run was given `places 9`. That is by design: a change takes a place on
entering a stage that loads the tests and frees it on leaving that stage (`ADR 0044` decision 13, its
last sentence; decision 9 keeps the count), whether a helper runs for it or not (the
roadmap-conductor delta, "A run's places count the changes that load the tests", scenario "Places
count test load"); the code is `LOAD_PARTS` (`roadmap-loop.mjs:865`), `sessionDecide`'s claim and
release (`:919-928`) and `localFacts`' `heldPlaces` (`run-file.mjs:240`). The run file before the stop
(`round-2b/run-file-before-stop.json`) records `occupied` for `item-c` and `item-h`, older items
waiting for the owner at a load stage, so the one place was taken twice over; the "seven
owner-waiting items" of the report are the run's owner lines, of which those two hold places. A
change waiting for the owner at its review resumes at once on the answer, and freeing its place
would let the answered change and a new one load the machine together, which the places exist to
prevent. It stays, with no follow-up line; the recipe's round 3 starts from a new scratch project
(section 2), which holds no old occupied item.

**The rows of D-37** (no test file is added or moved, so `scripts/test-map.json` is not edited:
`roadmap-loop.mjs`'s key selects `test-slots.test.mjs` and `roadmap-loop-conductor.test.mjs`;
`change-loop.mjs`'s selects `change-loop-next.test.mjs` and `change-loop-declared.test.mjs`;
`deliver-check.mjs`'s and the schemas' select `change-loop-declared.test.mjs`; the roadmap file
selects no test):

| Test file | Test | Task | Expected before the task |
|---|---|---|---|
| `test-slots.test.mjs` | `capacity AC-22 test-run: a command given as several words runs as that program with no shell, each word whole` (`-- sh -c 'printf "%s\n" a > <out>'` leaves `a` and a newline in `<out>` and exits 0; `-- <node> -e 'process.exit(5)'` exits 5) | 7.17 | new, red (`printf: usage`, exit 1; a syntax error, exit 2) |
| `test-slots.test.mjs` | `capacity AC-22 test-run: one argument after -- runs under sh -c, its pipe and redirection kept` (`'printf "%s\n" a \| grep a > <out>'`) | 7.17 | new: pins what passes, seen passing |
| `test-slots.test.mjs` | `capacity AC-22 test-run: no run file, or no task in any run file, runs the command at once with no slot` | 7.17 | edited: the one string `echo ran > <file>` (invariant, layer and suite above) |
| `test-slots.test.mjs` | `capacity AC-22 test-run: no -- or an empty command exits 3 with nothing taken, and so does a missing kind` | 7.17 | edited: one more case, `-- '' true` (an empty first word), exit 3; red (today it runs ` true`) |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-22 helper-next: every agent action carries the cap sentence with its --concurrency, and a lone change's next brief does not` | 7.17 | edited: its regex ends with the new last sentence; red until `capSentence` has it |
| `change-loop-next.test.mjs` | `change-loop decide: K1 an implement re-hand whose handed tasks all read a commit, with work left uncommitted, hands the commit` | 7.18 | new, red (no-progress) |
| `change-loop-next.test.mjs` | `change-loop decide: K1 an implement re-hand whose handed tasks all read a commit, with nothing uncommitted, still ends no-progress` | 7.18 | new: pins what passes, seen passing |
| `change-loop-next.test.mjs` | `change-loop decide: K1 an implement re-hand with one plain task among the handed ones still ends no-progress` | 7.18 | new: pins what passes, seen passing |
| `change-loop-next.test.mjs` | `change-loop decide: K1 an implement re-hand whose open task starts with Gate but not Gate: ends blocked gate-form, naming the task` | 7.18 | new, red (no-progress) |
| `change-loop-next.test.mjs` | `change-loop decide: K1 a conductor-task row, or an implement row of the next phase at a new fingerprint, after an implement hand-off is not no-progress` | 7.18 | new: pins what passes, seen passing |
| `change-loop-next.test.mjs` | `change-loop needsCommit: ranges and ancestors of HEAD read a commit; git diff origin/main, git status and the untracked files do not` | 7.18 | new, red (no export) |
| `change-loop-declared.test.mjs` | `helper-conductor D-37 next --after on a phase whose one open task reads origin/main...HEAD, with an untracked product file, hands the commit` (a `devkit-lite` git fixture, `gitRepo`, phase 1's other tasks ticked, `next --after implementation/implement@<fingerprint>`) | 7.18 | new, red (no-progress) |
| `change-loop-declared.test.mjs` | `helper-conductor D-37 the four schemas' tasks instruction: checks on the uncommitted tree, the exact Gate: form, and the lite one phase` | 7.19 | new, red |
| `change-loop-declared.test.mjs` | `coordinator-loop-fixes AC-9 T69 …` | 7.19 | K: `SCHEMA_SENTENCE` stays word for word |
| `change-loop-compozy.test.mjs` | `change-loop compozy handed key: next --view compozy with the key of the gate and nothing changed is still blocked with no-progress` (`:2248`) | 7.18 | K: a gate is a session step, not `implement` |
| `change-loop-next.test.mjs` | `change-loop decide: K1 the same action back with nothing changed ends blocked` (`:600-610`) | 7.18 | K: no `handed` fact, today's rule |


### D-38 The Mac round 3's three defects: a clean train pull request, the retro's proposals, a refused write (defects 15 to 17, AC-18, D-21, D-28, coordination-locks)

The owner's Mac ran round 3 on the packs of `55c1c467` (devkit-openspec 0.55.0), 2026-11-29 17:46 to
18:20 UTC, with one `devkit-lite` item, `item-k`, written to dodge the known defects: one phase, the
gate a script file (`proof/run-real-4.md`, its data in `proof/run-real-4/`, brought into this branch
from `origin/helper-conductor-mac-proof-4`; `item-k-tasks.md` is fenced as D-37 fenced round 2b's
copies, so the language check reads its links as a quotation). Defects 8 and 10 are fixed there, the
train ran, and the archive was not reached: three new defects stand. None is fixed by `913fb492`
(tasks 7.17 to 7.19): each cite below is read at that head.

**(a) A clean train pull request strands the train (defect 15, tasks 7.20a, 7.20 and 7.20b).**
What the run shows: the tick claimed the train at 18:01:46 (`r3-before-manual-train-merge.json`:
`train.claim.session` `97e5c0b5…`, its heartbeat never renewed), the suite passed, `train/2` was
pushed, pull request #11 opened with its one required check already green, and `gh pr merge 11
--auto --merge --match-head-commit <head>` was refused by GitHub ("clean status": GitHub enables
auto-merge only on a pull request it cannot merge yet). Three gaps in `913fb492` made that refusal a
two-hour stall:
- `train-loop.mjs:556-561`: in `trunk-auto`, an open train pull request with green checks, a current
  record and the merge setup gives `enable-auto-merge` whenever `autoMergeRequest` is null, whatever
  its `mergeStateStatus`; nothing in the packs handles "auto-merge refused because the pull request
  is already mergeable" (a search of `--auto`, `clean` and `mergeStateStatus` over `plugins/` finds
  `deliver-check.mjs:2807` and `:3224` and `project-loop.mjs:256`, which give `enable-auto-merge` the
  same way, and no merge step). Run again with `--after`, the same step ends `train-blocked`, "was
  done and changed nothing" (`train-loop.mjs:603-606`).
- The train's ends have no complete map to `train-end`'s kinds: `trainEndCmd` takes
  `departed|merged|owner|base-red` (`roadmap-loop.mjs:1911`, `:1920-1950`) and the `devkit` skill's
  "A tick" step 3 (`plugins/openspec/skills/devkit/SKILL.md:307`) says only "at the train's end
  record it", so a `blocked` end of `train-loop.mjs` (`train-blocked`, `unreadable`, a gate's why)
  maps to no kind and the claim stays.
- Nothing releases a train claim whose session ended: `conductedStop` reads only `state.claims`
  (`claimOfSession`, `roadmap-loop.mjs:723`, `:727-737`), so the train session's two `stop` lines
  read `allow no-claim` while it held the train claim (`hook.jsonl` lines 39 and 40); and every
  reader of the train claim asks only `liveClaim`, two hours (`run-file.mjs:287-291` `trainReady`,
  `:315` `tickReady`'s `stopping-busy`; `roadmap-loop.mjs:1219` the stop's end, `:1344` the sweep's
  `trainBusy`, `:1379` the tick's claim, `:1498` `mergeGate`). The firings of 18:06 and 18:11 blocked
  `nothing-ready` until the coordinator merged #11 by hand and ran `train-end --kind merged`.

The rules:
1. **A clean train pull request is merged directly, within five bounds (task 7.20).** The
   coordinator approved this rule under the owner's delegation on 2026-11-29 with the five bounds
   below, each written into the code's rule and each proven by its own row of the table that
   follows; on the same day, choosing option C of the plan's escalation, the coordinator replaced
   bound 4's record in the train file by the merge commit's body. In `nextAction`
   (`train-loop.mjs`), `trunk-auto`, after the checks, the record and the merge setup pass exactly as
   today, an open train pull request with no `autoMergeRequest` whose `mergeStateStatus` is `CLEAN`
   gives one step, read from the same `gh pr list` fields the loop reads now (`trainPrs`,
   `train-loop.mjs:190`), so no new GitHub call: the new session step `merge-train`, `{ n, number,
   head, command: ['gh', 'pr', 'merge', <number>, '--merge', '--match-head-commit', <head>,
   '--body', <body>] }`, where `<head>` is the pull request's `headRefOid` and `<body>` is exactly

   ```text
   devkit train <n>: direct merge. GitHub reported pull request #<number> CLEAN at <head> (every required check passed, no conflict), where auto-merge is refused or not needed.
   ```

   with `<n>`, `<number>` and the full `<head>` filled in (the text holds no backtick, no `$`, no
   quote and no newline, so the skill runs it as given in Bash). `gh pr merge --body` sets the body
   of the merge commit GitHub writes on the base, so the record of the direct merge and its reason
   lands on `main` with the merge itself. Nothing is written in the train's checkout and nothing is
   pushed before the merge: the head the pull request held when GitHub reported it `CLEAN` is the
   head merged (`--match-head-commit` refuses any other), and the required checks do not run again.
   `openspec/trains/<n>.md` is not edited for it, and `writeTrainRecord`, `parseTrainRecord` and
   `depart --update` (`updateTrain`) are not changed. A refusal of `--auto` that races a check
   finishing (read `BLOCKED`, `CLEAN` when the command runs) needs no rule of its own: the next
   `next --after` reads `CLEAN` and gives `merge-train`, whose progress key differs from
   `enable-auto-merge`'s. After the merge the existing steps follow (`close-boarded-pr`,
   `clean-train`, then `train-nothing`). `merge-train` joins the `## Train` part's list of session
   steps run alone in Bash ("Never add a flag to it"); `ship-change`'s "never merges directly" is
   the change's own pull request's and is not touched. `deliver-check.mjs`'s `enable-auto-merge` (a
   change's own pull request, an archive's) is not changed: see "Not widened" below. The simulated
   GitHub of the tests (`test-fixtures.mjs`'s `pr merge` without `--auto`) is extended in two ways,
   so the rows below can read what GitHub does: a direct merge refuses a `--match-head-commit` that is
   not the head's tip (as its `--auto` branch already does), and a `--body` becomes the body of the
   merge commit it writes (`Merge pull request #<number>`, a blank line, the body); with neither
   option the sim merges as today. The bounds, each with the row of the table below that proves it:

   | Bound | The rule in the code | Its test (D-38's rows below) |
   |---|---|---|
   | 1. Only a train's own pull request is merged directly, never a change's own | `merge-train` comes only from `nextAction`'s `open`, a pull request of `trainPrs` (head `train/<n>`); `deliver-check.mjs` gives a change's own pull request `enable-auto-merge` with `--auto` as today, or boards it in a train project | `helper-conductor D-38 bound 1: a change's own pull request GitHub reports CLEAN ...` (a change's pull request in the `CLEAN` state still gets `enable-auto-merge` with `--auto`, or boards, and the train loop names no `merge-train` for it) |
   | 2. Only when GitHub reports it `CLEAN` (every required check passed, no conflict), where auto-merge is refused or not needed for that reason | `merge-train` only under `mergeStateStatus === 'CLEAN'`, after the failing-checks, record and merge-setup reads | `helper-conductor D-38 trunk-auto: a clean train pull request ... gives merge-train ...`, the race row, and `helper-conductor D-38 bound 2: ... BLOCKED, BEHIND, UNSTABLE, DIRTY, UNKNOWN or HAS_HOOKS, or a check pending ...` (each keeps auto-merge, or `update-train` for `BEHIND`, and the wait) |
   | 3. Only `gh pr merge <n> --merge --match-head-commit <head>` (with bound 4's `--body <body>`), never `--admin`, never `--auto`, never a force | `merge-train`'s `detail.command` is that literal array with the record's `--body` (bound 4) and nothing else; the skill runs it as given | `helper-conductor D-38 bound 3: ... exactly gh pr merge <number> --merge --match-head-commit <head> --body <text> ...` (`deepEqual` on the argv, the body's text compared whole; no element `--admin`, `--auto` or one starting `--force`) and the whole-way row's `calls.log` (one `pr merge` call with that argv, no call holding `--admin` or `--auto`) |
   | 4. The direct merge is recorded, with its reason, in the merge commit's body on the base | the `--body <body>` of `merge-train`'s argv, the text above; no commit is added to the train branch for it | `helper-conductor D-38 bound 4: ...` rows: no commit on the train branch before the merge (its head equals `--match-head-commit`'s value and the pull request's `headRefOid`, the checkout's `HEAD` unchanged by `next`), and on the whole way `git log -1 --format=%B` of `origin/main`'s merge commit holding the body, no `push-train` between the `CLEAN` read and the merge, `origin/main`'s `openspec/trains/<n>.md` the record the departure wrote; after an automatic merge no such body |
   | 5. Anything not `CLEAN` keeps the old path, auto-merge and the wait | every other `mergeStateStatus` reaches the code of `913fb492` unchanged (`update-train` for `BEHIND` before the checks, then `enable-auto-merge`, then `train-checks`) | the bound 2 row, and the six edited reads below (each `BLOCKED` before the read) |
2. **Every train end has its `train-end` kind (task 7.20b).** `train-end` gains the kind `blocked`
   with `--question <text>` (required with it, refused with any other kind): it writes
   `ownerWaits['@train'] = ownerLine('decision', now, { questions: [<text>] })` and `train.hold =
   { kind: 'owner', at: now, recheckAt: null }` and releases the claim, so `answered --change @train
   --gate decision` clears it as it clears the others (D-21's table). The skill's "A tick" step 3
   maps each end of `train-loop.mjs` to its kind: `train-auto-merge-on`, `train-checks` and
   `train-running` to `departed`; `train-ready` to `owner`; `train-nothing` to `merged` (nothing is
   boarded any more, so no boarded hold should outlive the drive, D-34); the departure's
   `result: base-red` to `base-red`; its `left` changes to `--change <id> --why red|conflict`; and
   every `blocked` end (`train-blocked`, `unreadable`, the train setting's own refusal) to `blocked
   --question "<the end's reply>"`.
3. **A train claim left by its session has a next step (task 7.20b).** Two parts:
   - The stop lock: `conductedStop` also finds a live train claim of the session
     (`train.claim.session === input.session_id`, read from the default run file whichever roadmap
     the session's run names): with no train hold recorded and no background task, the stop is
     refused once (why `train-claim-open`), its reason naming `train-loop.mjs next` and the `train-end` kinds of rule 2; on a
     repeat with nothing changed it is let through, as for a change's claim (`refuseOnce`). The hook
     is the `Stop` entry, `guard.mjs stop` (`roadmapStopDecision`).
   - The idle claim: the run proved a stop line is not always seen (the train session's last `stop`
     line is 18:03:16, before the refusal), so the queue does not depend on it. `run-file.mjs` gains
     `trainClaimBusy(train, facts, now)`: true while the claim is live and either its heartbeat is
     younger than `TRAIN_IDLE_MS` (15 minutes; `DEVKIT_TRAIN_IDLE_MS`, a whole number from 1000 up,
     replaces it, as `claimStaleMs` reads `DEVKIT_CLAIM_STALE_MS`) or `facts.trainAtWork` holds.
     `trainAtWork` is read from files only (the hook starts no process, `ADR 0044` decision 2): the
     departure's lock `<git common dir>/devkit/train.lock` younger than `LOCK_STALE_MS`
     (`train-loop.mjs:39`, `:153-163`), or the machine's test ledger (`readSlots`,
     `test-slots.mjs:58`) holding a live `suite` of owner `@train` or a live `trainWaiting`. Every
     reader cited above asks `trainClaimBusy` instead of `liveClaim` for the train, so a train claim
     whose session ended with no departure at work is claimed again by the first tick 15 minutes
     after its heartbeat; that tick's session drives `train-loop.mjs next`, which re-reads git and
     GitHub and starts no second departure (the `## Train` part's step 3, the lock of
     `takeLock`). A change's claim keeps D-2's two hours.
   - The train claim's heartbeat: `test-run --train` renews `train.claim.heartbeat` in the default
     run file when its slot is taken and when its command ends, so a long whole suite never reads
     idle (its ledger entry already keeps it busy; the renewal also covers the minutes between the
     suite's end and the next step).
4. **The record (task 7.20a).** Rule 1 amends ADR 0022 decision 9 ("in `trunk-auto` GitHub merges
   the train's pull request") for a pull request GitHub already reports mergeable, and stands beside
   ADR 0002's rejected alternative "the skill merges directly at 8/8": that option was rejected
   because the session's word would be the gate; here the ruleset still gates the merge and the
   step is taken only when GitHub says the pull request can merge now. Rule 3 amends `ADR 0044`
   decision 12's "the same live and stale rules as a change's claim" for an idle train claim. Both
   are the adr-author's revision of `ADR 0044` (its Amends line and decision 12), reviewed by the
   adr-reviewer agent, before the plan's re-approval is recorded, as task 7.1 was. The revision
   names rule 1's five bounds; the uncommitted revision of 2026-11-29 already names bounds 1 to 5,
   and its bound 4 now names the merge commit's body (`gh pr merge --body`, the text of rule 1)
   instead of the train file, with bound 5 literal: anything not `CLEAN` keeps auto-merge and the
   wait.

**Not widened.** The same refusal can meet `deliver-check.mjs`'s `enable-auto-merge` on a change's
or an archive's pull request whose checks already passed. In a train project a change's own pull
request boards and never gets auto-merge (ADR 0022 decision 10), and a conducted run's
`openspec/`-only archive pull request is handed its merge step right after it opens, its checks
still running, unless `delivery.live` runs first (`mergeGate`, `roadmap-loop.mjs:1496-1509`). That
path is ADR 0002's Decision for every project, not this change's, so it is not edited here; the
recipe's round 4 records the archive pull request's `mergeStateStatus` at its merge step, and a
refusal there becomes a follow-up line in `openspec/roadmaps/coordinator.md`, not a silent widening.

**(b) A conducted tick cannot write the retro's proposals (defect 16, task 7.21).** The hook is the
`PreToolUse` entry of `Write|Edit|MultiEdit|NotebookEdit` and of `Bash`, `guard.mjs edit` and
`guard.mjs bash`; the rule is `writerViolation` (`guard.mjs:1566-1582`) with `delegatedOf`
(`guard.mjs:1555-1561`): in a tick's session (`inTick`), `openspec/changes/<id>/retro.md` is gate
`retro`'s file, written only after the transcript shows the loop's `record-delegated` action for
`<id>` and `retro` (`recordedDelegation`, `:1545-1552`). The `retro` row of `ship-change`
(`plugins/openspec/skills/ship-change/SKILL.md:74`) has that same session write `retro.md` with the
proposals, no `- Answer:` line and the header `result=pending`; the owner's gate is the answers,
`stop-retro-answers` (`:75`), which `ADR 0044` decision 6 keeps the owner's ("Plan approval and retro
answers"). `913fb492` does not touch either. The run: `retro-guard-refusal.txt` (the tick's own
words: the guard refused `openspec/changes/item-k/retro.md`).

The rule: a tick's session writes `retro.md` with no `record-delegated` action when all of these hold:
- it holds the live claim of that change: a run file of the clone (`localRunFiles`, which reads
  every roadmap's file from the common git directory, D-32) has `claims.<id>.session` equal to the
  hook input's `session_id`, with a heartbeat younger than the claim bound. `CLAIM_STALE_MS` and
  `claimStaleMs` move from `run-file.mjs` into `guard.mjs` and `run-file.mjs` exports them again
  (`run-file.mjs` already imports `guard.mjs`; `guard.mjs` imports no module of the pack);
- the tool shows the text it writes: `Write` (`tool_input.content`), `Edit` (`old_string` and
  `new_string`) or `MultiEdit` (each edit's two strings);
- none of that text holds an answer: no line matching `^\s*-\s*Answer:` and no `devkit-stage retro`
  header with `result=passed`.
Anything else keeps today's refusal: a session that does not hold the claim (no claim, another
session's, a stale one, the claim of another change), a text that writes or removes an `- Answer:`
line or passes the header, a write through the shell (the guard does not see its text; the refusal
then says to write the proposals with the Write tool), `approval.md`, and an answer file
(`requests/<n>-<slug>.answer.md`). After `record-delegated` the session writes the answers as today.
The claim gives no other write: `openspec/standing-answers.md` stays the owner's file (`ADR 0044`
decision 6; the guard's `standing` kind, `guard.mjs:663`), so neither the tick's session holding the
claim nor a stage agent writes a delegation of the retro; a delegation reaches `retro.md` only
through `record-delegated`, which quotes a line the owner wrote. The coordinator's bounds of
2026-11-29, each with its row: the answers refused (the `Answer line` row), `result=passed` refused
(the same row), a session that does not hold the claim refused (the `no claim, another session's
claim` row), and a delegation an agent writes still refused (the `standing-answers.md` row).
The `devkit` skill's "A tick" step 2 gains: the retro's `retro.md` is written with the Write tool,
proposals only.

**(c) A refused write read as `no-progress` (defect 17, task 7.22).** With (b), the retro's write is
let through, and the retro goes on to `stop-retro-answers`, an owner gate (or a delegated one). That
alone fixes round 3's stop, but not the verdict: a stage whose write the guard refuses still returns
the same action, and `decide`'s guard (`change-loop.mjs:1292`) ends it `no-progress`, "came back
with nothing changed"; D-37 (b)'s `handedOutcome` (`:1278-1287`) reads only an `implement` row. The
guard writes its refusals only to stderr (`block`, `guard.mjs:72-75`), and `DEVKIT_HOOK_LOG` records
only the locks' decisions (`logDecision`, `:1697-1707`), never an edit's refusal, so the loop cannot
tell a refused write from no work. A re-hand is not the answer: the guard is deterministic, so the
same write is refused again, and the run would spend a tick per re-hand before the same end. The
loop is told instead:
1. **The guard records a tick's refusals.** Every refusal `guardEdit` and `guardBash`'s `judge` give
   a session `inTick` reads also appends one JSON line `{ at, session, file, reason }` (the file
   relative to its root, the refusal's text) to `<git common dir>/devkit/tick-refusals.jsonl`. It is
   written only in a tick's session, so a typed session and a session in no run write nothing new; a
   write that fails is ignored and never changes the refusal.
2. **`helper-next` names it.** `helperNextCmd` passes `--session` to `helperNext`
   (`roadmap-loop.mjs:1633-1638` parses it and drops it today). When the change loop's action is the
   `blocked` end `no-progress` and the file holds a line of that session at or after the claim's
   `at`, the newest such line turns the end into `blocked` `write-refused`, its reply rendered from
   the new key `blocked-why.write-refused` with `{stage}` and `{error}` (the refusal's text, which
   names the file): en `{stage} came back with nothing changed because the guard refused a write of
   this session ({error})`, and its counterpart in `MESSAGES['pt-BR']` with the same two parameters,
   in that table's words. `helperEnd` records it as any blocked end (the hold `blocked`,
   `params.why: 'write-refused'`, and the owner's line of gate `decision` naming the file and the
   rule). `tick` drops the file's lines older than the claim bound when it writes a claim.
3. **The drive waits for its own write.** The tick's own error at the retro
   (`retro-guard-refusal.txt`, line 193: it sent `helper-next --after` in the same message as the
   write) becomes one sentence of the skill's "A tick" step 2: an action is reported with `--after`
   only after its last tool call has returned, never in the same message.
No more is needed: (b) removes the one refusal a drive's own row asked for; (c) makes any other
refusal (a row the session read wrongly, a gate file before its `record-delegated`) an end that
names its cause; and an `implement` re-hand keeps D-37's reading.

**Spec deltas.** `delivery-train`: "The train's pull request merges with a merge commit" (MODIFIED,
copied whole from `openspec/specs/delivery-train/spec.md`) gains the clean pull request and its
scenario, and its scenario "Trunk with automatic merge" now names a check still running.
`roadmap-conductor` gains three ADDED requirements, so no existing requirement's text grows: "Every
end of the train's drive releases the train's claim" (scenarios "A train pull request GitHub can
merge now", "A train the loop blocks", "A train claim its session left"), "A tick writes the
retro's proposals of the change it holds" ("The retro's proposals in a tick") and "A stage whose
write the guard refused ends naming the refusal" ("A write the guard refused").
`coordination-locks` gains "A tick's session holding the train's claim stops as a change's claim
does" ("A train claim with no end").

**Messages.** One key, `blocked-why.write-refused`, in both tables of `change-loop.mjs`
(`MESSAGES.en` beside `blocked-why.no-progress`, `:406`; `MESSAGES['pt-BR']`, `:719`); it takes
`{stage}` and `{error}`, which `change-loop-next.test.mjs`'s `SAMPLE` and `roadmap-loop.test.mjs`'s
`BLOCKED_PARAMS` already hold, so neither sample table is edited; the two tests that render every key
(`change-loop replies: no internal term in either language`, `roadmap-loop replies: a blocked line
renders every blocked reason in both languages`) render it. No reply key is added to `train-loop.mjs`
(`merge-train`, like `enable-auto-merge`, has no reply), so the key list of
`delivery-train-after.test.mjs:178` is not edited.

**The tests that change** (searched by the step, the field and the key, not only by the literal
output): six reads reach `enable-auto-merge` on the sim's default `mergeStateStatus` `CLEAN`
(`test-fixtures.mjs:485`) with green checks, which rule 1 now merges. Their invariant: auto-merge is
enabled, pinned to the train head, while GitHub cannot merge the train yet; layer: `train-loop.mjs`'s
`next` on the simulated GitHub; suite: the `delivery-train-*` files. Each sets the train pull
request `BLOCKED` (the state GitHub gives while a required check runs) before the read, with the
sim's `setPr(number, { mergeStateStatus: 'BLOCKED' })` (`delivery-train-next.test.mjs:116` uses it
for `BEHIND`); the three whole-way cases also leave the checks pending at that read:
`delivery-train-next.test.mjs:212-222` (N8), `delivery-train-depart.test.mjs:70`,
`delivery-train-after.test.mjs:722`, `:907`, `:965` and `:996`. `deliver-check`'s
`enable-auto-merge` rows (`delivery-train-next.test.mjs:403-460`,
`delivery-train-archives.test.mjs:300`, the `mergeGate` rows of `roadmap-loop-conductor.test.mjs:1446-1489`)
are another step and stay; the `mergeGate` rows with a live train claim stay true (a fresh heartbeat
is busy).

**The rows of D-38** (no test file is added or moved, so `scripts/test-map.json` is not edited:
`train-loop.mjs`'s key selects the four `delivery-train-*` files; `test-fixtures.mjs`, edited for
rule 1's sim, is a `shared` key, so `--own-files` selects every test file that imports it; `roadmap-loop.mjs`'s and
`run-file.mjs`'s select `roadmap-loop-conductor.test.mjs`, `roadmap-loop.test.mjs`,
`tick-gate.test.mjs` (`run-file.mjs`) and `guard.test.mjs`; `guard.mjs`'s selects `guard.test.mjs` and
`roadmap-loop-conductor.test.mjs`; `change-loop.mjs`'s selects `change-loop-next.test.mjs`):

| Test file | Test | Task | Expected before the task |
|---|---|---|---|
| `delivery-train-next.test.mjs` | `helper-conductor D-38 trunk-auto: a clean train pull request with green checks, a current record and no auto-merge gives merge-train, not enable-auto-merge, and no record-direct-merge or push-train step comes before it` (bound 2) | 7.20 | new, red (`enable-auto-merge`) |
| `delivery-train-next.test.mjs` | `helper-conductor D-38 bound 3: a clean train pull request gives merge-train, its command exactly gh pr merge <number> --merge --match-head-commit <head> --body <text>, with no --auto, no --admin and no --force` (`deepEqual` on `detail.command`, the body's text written out whole in the test with `<n>`, `<number>` and `<head>` filled in; no element `--admin`, `--auto`, or one starting `--force`) | 7.20 | new, red (`enable-auto-merge`) |
| `delivery-train-next.test.mjs` | `helper-conductor D-38 bound 4: merge-train adds no commit to the train branch: the train branch's head before the merge equals the --match-head-commit value and the pull request's headRefOid, and the checkout's HEAD and origin's train/<n> are unchanged by next` | 7.20 | new, red (`enable-auto-merge`, no `--match-head-commit` value to read) |
| `delivery-train-next.test.mjs` | `helper-conductor D-38 bound 2: a train pull request GitHub reports BLOCKED, BEHIND, UNSTABLE, DIRTY, UNKNOWN or HAS_HOOKS, or with a check pending, keeps the old path: update-train for BEHIND, enable-auto-merge with --auto pinned to its head for every other: auto-merge already on ends train-auto-merge-on, CLEAN included` (bounds 2 and 5, one `setPr` per status) | 7.20 | new: pins what passes, seen passing |
| `delivery-train-next.test.mjs` | `helper-conductor D-38 bound 1: a change's own pull request GitHub reports CLEAN gets deliver-check's enable-auto-merge with --auto on the path of a project with no train (a conducted run's openspec-only change) and boards with a file outside openspec/, and train-loop's next names its number in no merge-train` | 7.20 | new: pins what passes, seen passing |
| `delivery-train-next.test.mjs` | `helper-conductor D-38 trunk-auto: enable-auto-merge refused for clean status, then next --after it gives merge-train, not train-blocked` (read `BLOCKED`, the status set `CLEAN` before the second read) | 7.20 | new, red (`train-blocked`) |
| `delivery-train-next.test.mjs` | `helper-conductor D-38 trunk-auto: a clean pull request with a failing check, a stale record or no merge setup still ends blocked and is not merged` | 7.20 | new: pins what passes, seen passing |
| `delivery-train-next.test.mjs` | `delivery-train P9 N8: trunk-auto with auto-merge off enables it with --merge, pinned to the train head` | 7.20 | edited: the pull request `BLOCKED` (invariant, layer and suite above) |
| `delivery-train-depart.test.mjs`, `delivery-train-after.test.mjs` | the five reads named above | 7.20 | edited: the pull request `BLOCKED`, the checks pending in the whole-way cases |
| `delivery-train-after.test.mjs` | `helper-conductor D-38 bound 4: the whole way in trunk-auto with the checks green at the read: depart, push-train, open-train-pr, merge-train, the close and clean steps, train-nothing; calls.log holds one pr merge with exactly --merge --match-head-commit <head> --body <text>, no --auto and no --admin; the drive's steps hold no push-train between the CLEAN read and the merge, origin's train/<n> just before the merge is <head>; git log -1 --format=%B of origin/main's merge commit holds the body, and origin/main's openspec/trains/<n>.md is the record the departure wrote` (bounds 3 and 4; the sim's `--match-head-commit` and `--body` of rule 1) | 7.20 | new, red (`enable-auto-merge`) |
| `delivery-train-after.test.mjs` | `helper-conductor D-38 bound 4: the whole way in trunk-auto with a check running at the read: enable-auto-merge, GitHub's merge, and origin/main's merge commit body holds no direct-merge line` (bound 5) | 7.20 | new: pins what passes, seen passing |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-18 train-end: a blocked end writes the @train line of gate decision with its question, releases the claim, and answered clears it; --question is refused with any other kind and needed with blocked` | 7.20b | new, red (usage error) |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-18 train claim: a live claim whose heartbeat is older than the idle bound, with no train lock and no @train entry in the ledger, is claimed again by the next tick` (`DEVKIT_TRAIN_IDLE_MS`) | 7.20b | new, red (`nothing-ready`) |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-18 train claim: an idle-old heartbeat with the train lock live, a live @train suite or trainWaiting in the ledger, or a fresh heartbeat, keeps the claim busy` | 7.20b | new: pins what passes, seen passing |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-18 train claim: mergeGate, the sweep and the stop's end read an idle train claim as no train under way` | 7.20b | new, red (still held for the train) |
| `tick-gate.test.mjs` | `tick-gate AC-18: a firing with a boarded change and an idle train claim passes with why train` | 7.20b | new, red (`nothing-ready`) |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-22 test-run --train renews the train claim's heartbeat when its slot is taken and when its command ends` | 7.20b | new, red (heartbeat unchanged) |
| `roadmap-loop-conductor.test.mjs` | `conductor locks stop: a tick's session holding the live train claim with no train hold and no background task is refused once, naming train-loop next and train-end; the repeat is let through` (the default run file's claim, from a named roadmap's session too) | 7.20b | new, red (`allow no-claim`) |
| `roadmap-loop-conductor.test.mjs` | `conductor locks stop: a train claim with a recorded train hold, a background task, or another session's claim lets the stop through` | 7.20b | new: pins what passes, seen passing |
| `roadmap-loop-conductor.test.mjs` | `conductor skill tick: step 3 maps every train-loop end to its train-end kind` (each why of rule 2 and `--kind blocked --question` in the skill's text) | 7.20b | new, red |
| `guard.test.mjs` | `conductor writers delegated: a tick's session holding a's live claim writes a's retro.md proposals with Write, Edit or MultiEdit before any record-delegated action` | 7.21 | new, red (refused) |
| `guard.test.mjs` | `conductor writers delegated: with a's claim, a text holding an Answer line, a passed retro header, or an Edit removing an Answer line is refused` | 7.21 | new: pins what passes, seen passing |
| `guard.test.mjs` | `conductor writers delegated: retro.md stays refused with no claim, another session's claim, a stale claim, b's claim, or a shell write, and approval.md and an answer file stay refused with the claim` | 7.21 | new: pins what passes, seen passing |
| `guard.test.mjs` | `conductor writers delegated: with a's live claim, the tick's session and a stage agent still cannot write openspec/standing-answers.md, so no agent writes a delegation of a's retro, and an answer in a's retro.md stays refused until the record-delegated action for a and retro` | 7.21 | new: pins what passes, seen passing |
| `guard.test.mjs` | `conductor writers delegated: a tick's session writes approval.md, retro.md or an answer only after the record-delegated action for that change and gate` (`:2415`) | 7.21 | K: no claim in its run file, so every refusal stays |
| `guard.test.mjs` | `conductor writers delegated: the typed session and a session in no run write them as before, and an unreadable transcript lets the write through` | 7.21 | K |
| `guard.test.mjs` | `conductor writers refusals: a refusal in a tick's session appends one line with the session, the file and the reason; a typed session's or a no-run session's refusal appends nothing` | 7.22 | new, red (no file) |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-7 helper-next: a no-progress end after this session's refused write since its claim ends blocked write-refused naming the file, with the owner's line` | 7.22 | new, red (`no-progress`) |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-7 helper-next: a refusal of another session, or one older than the claim, leaves the no-progress end as it is` | 7.22 | new: pins what passes, seen passing |
| `roadmap-loop-conductor.test.mjs` | `conductor AC-7 tick: a claim drops the refusal lines older than the claim bound` | 7.22 | new, red (lines kept) |
| `roadmap-loop-conductor.test.mjs` | `conductor skill tick: the retro's retro.md is written with the Write tool, proposals only` | 7.21 | new, red |
| `roadmap-loop-conductor.test.mjs` | `conductor skill tick: an action is reported with --after only after its last tool call returned` | 7.22 | new, red |
| `change-loop-next.test.mjs`, `roadmap-loop.test.mjs` | the two tests that render every key (named above) | 7.22 | K: render the new key with the samples they hold |
| `change-loop-next.test.mjs` | `change-loop decide: K1 the same action back with nothing changed ends blocked` (`:600-610`) | 7.22 | K: the change loop's own end is unchanged; only `helper-next` reads a refusal |


### D-39 The Mac round 4: the guard refuses the conducted train's own pull request (defect 18, AC-18, D-21, D-38 (b), coordination-locks)

The owner's Mac ran round 4 (recipe section 6b) on the packs of `a3d7347b` (tasks 7.20 to 7.22
built, devkit-openspec 0.55.0), 2026-11-29 19:52 to 20:17 UTC, with one `devkit-lite` item, `item-m`,
in the scratch project of rounds 2 to 3 (`proof/run-real-5.md`, its data in `proof/run-real-5/`,
brought into this branch from `origin/helper-conductor-mac-proof-5` at `5e07434c`; no copied file
needs a fence: its one Markdown file, `run-real-5.md`, is English with no broken link, and
`scripts/check.py` reads no JSON or text file). No hand step was taken
after the line was pushed. `item-m` boarded (`holds.item-m.kind` `boarded` at 20:04:22, PR #13), the
next firing claimed the train (20:06:48), the suite passed and `train/3` was pushed
(`ls-remote-train.txt`: `13cc233c`), and the train's `gh pr create` was refused by the guard
(`train-session-guard-refusal.txt`, the tick's transcript lines 179 to 191, the command exactly as
`open-train-pr` gives it, typed twice):

```text
devkit guard: several active OpenSpec changes (item-g, item-k); name the branch after the change before opening the PR.
```

The drive did the right thing with it: it did not go around the guard, recorded `train-end --kind
blocked --question <text>` (D-38 (a)2) and released the claim (`run-file-at-stop.json`: `train.claim`
null, `train.hold` `owner`, `ownerWaits['@train']` of gate `decision` with the question), and the
later firings blocked `nothing-ready`. So `merge-train`, the retro and the archive were not reached.

**The round's table, row by row** (its "Results for defects 15 to 17"; its numbers are this branch's):

| Its # | Its result | This branch | Status, and the recipe step (`proof/real-run-recipe.md`) |
|---|---|---|---|
| 15 `merge-train` | not reached (no train pull request) | D-38 (a)1, task 7.20, `a3d7347b` | built and proven on the simulated GitHub; its real run is round 5 (section 6c), after task 7.23 |
| 15b every train end releases the claim | seen for the blocked end (20:08:18) | D-38 (a)2 and (a)3, task 7.20b, `a3d7347b` | the blocked end is proven; the idle claim and the stop lock stay to round 5's second train (section 6c, its last paragraph) |
| 16 the tick writes `retro.md` | not reached | D-38 (b), task 7.21, `a3d7347b` | round 5 |
| 17 `blocked: write-refused` | not reached (no `tick-refusals.jsonl`) | D-38 (c), task 7.22, `a3d7347b` | round 5; this round's refusal was a `gh pr create` segment, not a write, so (c)'s file rightly holds nothing |
| 7 the guard in the worktree cwd | still fixed (0 `no-run` of 37 lines) | D-32, task 7.10 | nothing to do |
| 8 boarded | still fixed | D-34, task 7.12 | nothing to do |
| (finding) the guard refuses the train's `gh pr create` | new | defect 18, this decision, task 7.23 | fixed by the rule below; round 5 seeds two active change folders on `main` so the case is met again |
| (finding) the roadmap line's own pull request refused with the same words (opened with `gh api`) | new | not the conductor's: the typed owner's pull request on a branch named after no change, with several change folders active | a follow-up line in `openspec/roadmaps/coordinator.md` (task 7.23), with the same refusal of a typed `/devkit train` (below); round 5's fresh project has no leftover folder at that step |

**What the code does.** The `PreToolUse` `Bash` hook is `guard.mjs bash`; `guardBash`
(`guard.mjs:1766-1782`) judges every `gh pr create` segment: a slice's pull request by the slice
contract (`archivedSliceOf`, `sliceProblems`), and anything else by `prViolation(root, changeAt(root))`
(`:1036-1046`), where `resolveChange` (`:315-331`) picks the change from the checkout's branch
(`DEVKIT_BRANCH`, `GITHUB_HEAD_REF`, else `git symbolic-ref`): the branch's last segment, a contained
id, or the only active change; with two or more and no match it is `{ ambiguous }`, refused with the
words above. A train has no case: `train/3` names no change, so with two active change folders on the
base (here `item-g` and `item-k`, merged and not archived because rounds 2 and 3 never reached their
retro; in a project that runs several changes at once, normal) every train pull request is refused,
and with exactly one it is judged by that unrelated change's reviews and evidence (round 3's train
passed only because `item-k`'s were approved). No script of the pack opens a pull request:
`train-loop.mjs` spawns `gh` only to read (`trainPrs`' `pr list`, `:195`; `boardedSet`, `:273`;
`readContents`, `:490`; the boarded pull requests, `:582`), and every GitHub or push write is a
`session` action whose `detail.command` the session runs alone in Bash: `push-train` (`:538`),
`open-train-pr` (`:551`), `merge-train` and `enable-auto-merge` (`:570-571`), `close-boarded-pr`
(`:588`), `clean-train` (`:594-595`), as the `## Train` part of the `devkit` skill says
(`plugins/openspec/skills/devkit/SKILL.md:173`). A typed `/devkit train` and a conducted train are
therefore already one path, through the guard. This repository's own trains (train 21, PR #162) pass
the hook only because `main` holds no active change folder (`git ls-tree origin/main
openspec/changes/` at `2e8d2639` lists only `archive`), so `resolveChange` returns null: not because a
script spawns `gh` outside the hook.

**The choice: (B), the guard recognises the train the session holds.** Option (A), the script opens
the pull request, has no precedent to follow ("as `train-loop.mjs` does elsewhere" finds no place: it
writes to GitHub nowhere), and costs more for less: `train-loop.mjs` would gain a GitHub write seam
(`makeGh` reads), its own error and progress rules (today the step's exit and `next --after` decide),
the skill's list of session steps and every test that drives `open-train-pr` as a session step
(`delivery-train-depart.test.mjs:63`, `delivery-train-next.test.mjs:98`,
`delivery-train-after.test.mjs:932-1053`) would change for both paths, and it would still not meet the
constraint: a session typing `gh pr create --head train/<n>` would keep today's rule, so the guard
needs a train rule anyway. (B) is that rule alone, beside the exception D-38 (b) already reads from
the same run files (`holdsClaim`, `:1596-1608`), and keeps the one path both trains take. `ADR 0044`
decision 12 ("its session drives the train's loop as `/devkit train` does") is what (B) makes true
in a project with several active changes; no decision of the record changes, so there is no
adr-author pass for D-39.

The rule (task 7.23), in `guardBash`'s `gh pr create` loop, after the slice's case and before
`changeAt`:
1. **The head.** The segment's head is the value of `--head` or `-H` (`--head=<v>` too), cut after a
   `<owner>:` prefix; with neither, the branch `resolveChange` reads for the segment's root
   (`DEVKIT_BRANCH`, `GITHUB_HEAD_REF`, else `git symbolic-ref`). A head that matches `^train/\d+$`
   (`TRAIN_BRANCH` of `deliver-check.mjs`, copied as a literal: `guard.mjs` imports no module of the
   pack) is a train's pull request; any other head, or a head the guard cannot read (a quoted word the
   sanitizer blanks), keeps today's rule unchanged.
2. **The holder.** The session holds the train when the default run file of the clone
   (`localRunFilePath(root)`, the only file that holds `train`, D-2 and D-21) has `train.claim.session`
   equal to the hook input's `session_id`, with a heartbeat younger than the claim bound
   (`claimStaleMs`, D-2's two hours, as `holdsClaim` reads a change's claim; the idle bound of D-38
   (a)3 decides only when another tick may take the claim over, and a take-over writes its own
   session), and the call has no agent type (`role(input)` empty: the tick's own session drives the
   train, never a stage agent). Files only; a run file that cannot be read holds no claim.
3. **The judgement of a train's pull request.** The holder's `gh pr create` is let through whatever
   changes are active: the train carries only heads that each opened their own pull request through
   this hook's change rule before they boarded, the departure committed its record
   (`openspec/trains/<n>.md`) before the train was pushed (`push-train` is given only for a local
   train whose record exists, `train-loop.mjs:534-538`), and the base's required checks still gate
   the merge. Refused, with
   `the pull request of train/<n> is opened only by the tick's session that holds the train's live
   claim; this session does not hold it`: any other session or an agent while a live train claim
   exists, and a tick's session (`inTick`) while none does (a released claim, a stale one, a claim
   never taken, a tick holding only a change's claim), whatever changes are active, none included.
4. **Outside a conducted train.** No live train claim and a session that is not a tick's (a typed
   `/devkit train`, this repository's own trains): today's rule, unchanged. That keeps this
   repository's trains as they are; the same refusal of a typed `/devkit train` with several active
   change folders, and of the owner's roadmap-line pull request, is the follow-up line, not a silent
   widening.

After the owner answers round 4's `@train` line (`answered --change @train --gate decision`), the next
tick claims the train again and `train-loop.mjs next` gives `open-train-pr` for the pushed `train/3`
again; under the rule the holder's command passes. The skill is not edited: the `## Train` list
already says to run the command alone and let its exit decide, and a refusal of a holder would be a
`train-blocked` end that 7.20b records.

**Spec delta.** `roadmap-conductor` gains one ADDED requirement, "The tick's session that holds the
train's claim opens the train's pull request" (scenarios "The train's pull request with several
active changes" and "A train's pull request typed by a session that does not hold the train"); no
existing requirement's text changes. Docs: the gate table of `docs/openspec-flow.md` (the `gh pr
create` row) and its "The conductor" part say the train's case in one sentence each.

**The tests that change** (searched by the step `open-train-pr`, the words `several active OpenSpec
changes` and `name the branch after the change`, the field `train.claim` and the helper `holdsClaim`):
the ambiguity refusals of `guard.test.mjs` run on change branches or `main` with no run file, and
`deliver-check-items.test.mjs:148` and `project-loop-start.test.mjs:348-470` on change and slice
branches; none has a `train/<n>` head, so none is edited. No message table gains a key (the refusal
is the guard's literal, as every `prViolation` text is).

**The rows of D-39** (`guard.test.mjs`, the section of D-38 (b)'s claim helpers, `lkProject`,
`putClaims` with a `train` field, `tickWith`; on real git, as the whole file is and as CONTRIBUTING.md
keeps the guard's git readings, since rule 1 reads the checkout's branch through the seam; no test
file is added, so `scripts/test-map.json` is not edited: `guard.mjs`'s key selects `guard.test.mjs`):

| Test file | Test | Task | Expected before the task |
|---|---|---|---|
| `guard.test.mjs` | `conductor train pr: the tick's session holding the live train claim opens train/<n>'s pull request, the command exactly as open-train-pr gives it, with two active changes on the base, and with one active change that has no review` | 7.23 | new, red (`several active OpenSpec changes (a, b)`, then `review not approved`) |
| `guard.test.mjs` | `conductor train pr: the head is read from --head, --head=, -H and <owner>:train/<n>, and from the checkout's branch train/<n> with no --head` (the branch case: `git checkout -b train/3` in the fixture, a real git reading) | 7.23 | new, red (the ambiguity refusal) |
| `guard.test.mjs` | `conductor train pr: train/<n>'s pull request is refused to another session and to an agent of the holder while the train claim is live, and to a tick's session with no train claim, a released one, a stale one or only a change's claim, with no active change too, naming the train's live claim` | 7.23 | new, red (passes with no active change; the ambiguity words with two) |
| `guard.test.mjs` | `conductor train pr: with no live train claim, a session that is no tick's keeps today's rule for train/<n>: refused naming the two active changes, judged by the one active change's reviews, let through with none` | 7.23 | new: pins what passes, seen passing |
| `guard.test.mjs` | `conductor train pr: a change branch's pull request is judged by its change's reviews and evidence as before while the train claim is live, the holder's included` | 7.23 | new: pins what passes, seen passing |

### D-40 The merge of `origin/main` at `9542659a`: the board `coordination-panels` rewrote, joined with the conducted run (AC-7, AC-10)

The merge of `origin/main` at `9542659a` brought `coordination-panels` (ADR 0042, archived at
`openspec/changes/archive/2026-11-29-coordination-panels/`) and `compozy-driver-gaps` (ADR 0043,
archived at `openspec/changes/archive/2026-11-29-compozy-driver-gaps/`). `coordination-panels`
rewrote the board of `plugins/openspec/hooks/roadmap-loop.mjs` around one placing (its D-2):
`boardContext(f)` reads what both boards need, `boardPlaces(f)` gives each line and each unfinished
change its text block and its JSON group, and `boardRows` (the text board) and `boardJsonOf` (the
JSON board of `status --board`) only read those places. Its D-22 gave the JSON board's in-progress
rows the state command's entry through `stateFactsOf` of `plugins/openspec/hooks/change-loop.mjs`.
Main wrote all of it against a run that may hold a session per change (`changeSessions`), which this
branch's phase 5 removed (D-12, AC-10). The rules joined, each with a test of each side, all in
`plugins/openspec/hooks/roadmap-board.test.mjs` (suite roadmap-board, on `conductedWorld`, the
builder that replaces main's `sessionWorld`/`sessionModeWorld`) unless named otherwise:

- **The owner lines of a conducted run.** Main: every place has one text block and at most one JSON
  group, the groups list the roadmap's changes. Branch: the train's line `@train` and the run's end
  line `@run` sit in the owner block (D-8). Joined: `boardPlaces` places them in the `owner` block with
  no JSON group, the text board only. Tests: `joined board: the train's line and the run's end line of
  a conducted run sit in the text board's owner block and in no JSON group` (the branch's side, in
  the joined call) and main's `T-9 <world>: every id of a JSON group is in the text block the spec
  gives that group` / `... every id of the text's open blocks is in the JSON group of its block`
  (the base's side, run unchanged on the three worlds).
- **A named roadmap's change** (D-36). Main: such a change has no group of the default roadmap's
  JSON, since the roadmap that lists it carries it. Branch: its row is judged from that roadmap's own
  run file, `run: f.otherRuns?.[name] ?? {}` (task 7.16), which now sits in `boardPlaces`. Tests:
  `joined board: an alpha change in a conducted default board is judged from alpha's run (its own
  hold), shows in the text board, and is in no group of the default JSON`, with D-36's four
  `conductor AC-7 board:` / `conductor AC-10 board:` rows and the `round-29 AC-4` tests of
  `roadmap-named.test.mjs`, run unchanged.
- **A held-after change's `waitsFor`.** Main's JSON waiting group read a held-after change's
  `waitsFor` from `f.waitsFor`, a session-per-change fact. Joined: it reads the tick's own hold,
  `f.run?.holds?.[id]?.params?.after`, and a line waiting on a roadmap token keeps the token. Tests:
  `joined board: a held-after hold names the change it waits for in groups.waiting (the hold's own
  \`after\`), and a line waiting on a roadmap token keeps the token`, `T-3 a held-after change is in
  groups.waiting with the change it waits for` (now on `conductedWorld`) and `T-9 a conducted run's
  held-after change and its waiting line are in groups.waiting, and their text rows read as they do`
  (main's `T-9 the waiting line a session-per-change run left for the next message ...`, rewritten
  for the conducted run: its commit names the invariant, the layer and the suite).
- **The state entry's facts.** Main's `stateFactsOf(start, id, action, { roadmapIds, archived })`
  added a `waitsFor` fact for a plan-stage change of a `changeSessions` run. Joined:
  `stateFactsOf(start, id, { roadmapIds })` reads only the run file that records the change
  (`runFileOfChange`, else its roadmap's, else the default's, D-36), with no action or archived
  argument, at both callers (`collectRoadmap` and `stateEntries`). Tests: the `T-23` rows (`T-23
  (<lang>) each in-progress row of this clone carries the entry change-loop.mjs state --change prints
  for it`, the four run-file cases now a conducted run's claim and hold and two plain-mode ones, and
  `T-23 a legacy session-per-change run file (changeSessions, a queued for a place) is read as a
  plain run: the row is no held-place and carries the state command's entry`).
- **The usage line.** Main added `[--json] [--board]` to `status`; the branch removed the
  session-per-change verbs and added `tick`, `helper-next` and `compozy-start`. Test: `joined usage:
  a wrong word to roadmap-loop names the board flag of the base and the conducted verbs of the
  branch`.
- **The records' lines.** Main's T-21 pinned the config's ADRs line ending with 0042 and ADR
  0017's last `Amended by` line as 0042's; the branch's record, ADR 0044, amends 0017 and ends the
  line. Joined: the line lists 0039 to 0044 in number order (0041 the git seam, 0042, 0043) and ends
  with 0044; 0017's header ends with 0042's line and then 0044's. Tests: `T-21 the config's ADRs line
  has the coordination-panels entry, amending 0017, followed by the entries of the changes numbered
  after it` and `T-21 ADR 0017's header is amended by the coordination-panels record, after its other
  Amended by lines and before the helper-conductor one` (the base's side, `roadmap-board.test.mjs`);
  `helper-conductor config: the ADRs line lists the entries 0039 to 0044 in number order and ends
  with the helper-conductor entry` and `multi-roadmaps D-14 config: the ADRs line holds the
  multi-roadmaps entry and then the entry of the round-29 change` (the branch's side,
  `plugins/openspec/hooks/guard.test.mjs`, suite guard).

**The session-mode code the merge dropped.** From `boardContext`: `sessionMode`, `waitsTurn` (the
`queue.turn` row of a line a session-per-change run left for the owner's next message) and the
`changeSessions` term of `noMachine` and `held`; from `boardPlaces`: the `waitsTurn` text of a
waiting line and the held-after `f.waitsFor`; from `stateFactsOf`: the roadmap line, the plan-stage
dependency and its `waitsFor` overlay, with the `action` and `archived` arguments; from the
fixtures' run file of `roadmap-board.test.mjs`: `changeSessions`, `startedSessions` and `turn`. Why:
each reads only `changeSessions`, which no run writes since phase 5 and `readRun` no longer reads
(D-12, D-36's "keys the merge dropped"), so on the merged base each was dead or read a key that is
always absent; a conducted run's waiting change is the tick's `after` hold (D-7), which the joined
`waitsFor` reads. No spec delta and no record changes: the rules are `coordination-panels`'
(ADR 0042) kept for the conducted run, and the record stays ADR 0044.

### D-41 A test file does not see the user settings or the session of the ambient environment (the Mac's final gates at `142bb0a0`, task 7.27)

**The finding.** The Mac's final gates at `142bb0a0` (task 7.26's runs) failed 11 tests of the whole
suite: the Mac's shell carried `DEVKIT_CLAIM_STALE_MS`, `DEVKIT_STATE_DIR`, `DEVKIT_HOOK_LOG` and
`CLAUDE_PLUGIN_OPTION_*` values, and the tests (`tick-gate.test.mjs`,
`roadmap-loop-conductor.test.mjs` among them) inherit `process.env` into the hooks they spawn, which
read those settings from it (a 2-minute claim bound, another state folder, a hook log, a load limit).
On a machine with no such setting the same commit passes.

**The rule.** `runFile` of `scripts/test-suite.mjs` deletes from each test file's environment the
user settings `USER_SETTING_VARIABLES` names (`DEVKIT_CLAIM_STALE_MS`, `DEVKIT_STATE_DIR`,
`DEVKIT_HOOK_LOG`, `DEVKIT_TRAIN_IDLE_MS`, `DEVKIT_POLL_SECONDS`, `DEVKIT_HOST`,
`DEVKIT_TEST_CONCURRENCY`) and every key starting `CLAUDE_PLUGIN_OPTION_`; every other variable is
kept. `--direct` runs its files through `runFile` too, so it gets the same environment. A test that
needs one of these settings sets it in the env it builds. `CONTRIBUTING.md` names the list beside
the fixture rule for branch variables. Test: `suite-speed env: a test file does not see the user
settings of the ambient environment, and keeps the rest` in
`plugins/openspec/hooks/test-suite.test.mjs` (suite suite-speed), seen red first: the probe file saw
all ten variables.

**Why the runner, not each fixture.** The settings reach the tests through every `spawn` and
`execFile` that passes `process.env` on, in many files of several packs; clearing them in each
fixture is one edit per file and a new file forgets it, which is how the 11 failures came about. The
runner is the one place every test file starts from, and a test that needs a setting already sets it
itself. A bare `node --test` keeps the ambient environment, which is why the repository runs files
through `scripts/test-suite.mjs` only.

**What is not cleared, and why.** `DEVKIT_BRANCH`, `DEVKIT_CHANGE`, `DEVKIT_BYPASS` and the
`GITHUB_*` variables are the branch and CI context, not user settings: each fixture already blanks
them through its file's shared constant (`CONTRIBUTING.md`, guarded by a test of `guard.test.mjs`),
and CI sets the `GITHUB_*` ones on purpose. `DEVKIT_SUITE_GIT` is the runner's own (a train branch's whole run sets
it, and the train's command passes `DEVKIT_SUITE_GIT=real`, ADR 0041) and must reach the files. No spec delta and no record change:
this is the repository's test runner, not a pack's behaviour.

**The second part: the developer's session (commit `efc08111`).** With the settings cleared, the
Mac's runs at `142bb0a0` from a clean shell still failed 2 tests, `change-state AC-6 ...`
(`roadmap-loop-upfront-check.test.mjs`) and `unlocated 2 ...` (`roadmap-loop-upfront-board.test.mjs`)
(`proof/gate-final-before/clean-142bb0a0-*.txt`). `cmd` of `plugins/openspec/hooks/test-fixtures.mjs`
ran `roadmap-loop.mjs` with `cleanEnv`, which keeps `CLAUDE_CODE_SESSION_ID`; the suite was started
from a Claude Code session, so `status` found that session's real transcript, which names the test
changes, and printed its spend block after the board; `placedOn` of
`plugins/openspec/hooks/roadmap-loop-upfront-fixtures.mjs` read the block's lines (`Spend`, `Outside`,
`Total:`) as change rows of the last block. The rule: `cmd`'s default env is `cleanEnvLoop`, whose
`SET_LOOP` already blanks `CLAUDE_CODE_SESSION_ID` with the branch variables, and `placedOn` ends a
block at an unindented line that is no board heading. A test that reads a spend section passes its
session in the env it builds. Tests (suite roadmap-loop, seen red first): `placedOn takes the rows of
the board's blocks and not the lines of a spend section after it` and `the default env of cmd blanks
the session a developer runs the tests from, so no spend section follows the board`.

**Why the fixture, not the runner, for the session.** `CLAUDE_CODE_SESSION_ID` is no user setting:
it is the host's session context, as `DEVKIT_BRANCH` and `DEVKIT_CHANGE` are the branch's, and the
repository's rule for those is that each fixture blanks them through its file's shared constant
(`CONTRIBUTING.md`), which `SET_LOOP` already did for the session; the defect was that `cmd` used the
older constant. Several tests set the session on purpose to read a transcript
(`change-loop-remote.test.mjs`, `change-loop-remote-state.test.mjs`), so they build their env in
the fixtures anyway, and blanking it in the runner would add a second rule for a variable the
fixture rule already covers. `placedOn`'s block end is the reader's own fix: a board read holds
only the board's blocks whatever a later section prints.

### Alternatives considered

| Option | Why not |
|---|---|
| A model-invocable `devkit-tick` skill with a guarded entry (no slash command in the prompt) | The `devkit-session` pattern this change removes; the coordinator's decision on probe 2 adds no entry skill (D-1) |
| The prompt naming the pack's absolute path and the `tick` call | The path changes with each pack version, and no session may edit the task (`proof/p0-delete.md`); the hook's note names the live path at each firing |
| A nested agent helper (`roadmap-helper`) between the tick and the stage agents | Nesting works (`proof/p2-result.md`, `nested_agent`) but is not needed, and every hop is one more background notice: the tick's session hands each stage one level below it, as a lone change session does (`proof/decision.md`) |
| A Workflow helper driving the whole change | ADR 0008 keeps the Workflow tool to the review bench; a long-lived script would hold the change's state in one session |
| The task deletes or pauses itself at the end | The host refuses an unattended delete, pause or run (`proof/p0-delete.md`); the hook's block after the end costs nothing, and the owner deletes the task with one click |
| Every `openspec/`-only pull request skips the train, conducted or not | `ADR 0044` decision 13 scopes it to a conducted run; outside one ADR 0022 decision 2 stands |
| The hook writes a "tick passed" record that the `tick` verb checks | `ADR 0044` decision 2: the hook reads only; the `tick` verb's rules (no task, no claim) already make an owner-typed tick harmless |
| A background keepalive process renewing the heartbeat | A process that outlives a killed helper keeps its claim live; a heartbeat per `helper-next` call with a two-hour bound is simpler and loses at most two hours |
| Remove `decideRoadmap`, `next` and the legacy locks now | The tick reuses the decision core; the legacy rules serve a run file from before the change; removing them doubles the test churn |
| The typed session runs the first tick itself | The tick's session is the one place hooks scope a claim to; the first firing comes within five minutes |
| One line per grill question | AC-7 asks for one line per gate; the questions are the line's list |
| The caps as words of `/devkit roadmap` (`gates=2`) | The run's words are `multi-roadmaps`' grammar; a cap is the machine's, and a setting outlives the run |
| The caps scaled from the core count (half the cores) | Field fact 11 is a machine at its core count crawling; fixed conservative defaults the owner raises are the safer start, and the record names "values the run file records" |
| The slots kept in the run file | A run file is per roadmap of a clone; two roadmaps' runs, or two clones on one machine (field fact 10), would each allow a whole suite |
| One scheduled task per roadmap's run | The request names one scheduled task of the project (coordinator's decision of 2026-11-28); one task whose hook passes when any run is ready costs no more firings than one run |
| The map form: `scripts/test-map.json` links `openspec/roadmap.md` and `openspec/config.yaml` to the live documents' tests so `--own-files` selects them | Collides with `test-map-hub-links`' rule that a document key lists no slow test (`test-suite.test.mjs:1092`, that change's owner answer 1): every reader is in a slow file; moving 13 tests out of 8 files was the only way round it (coordinator's decision of 2026-11-28) |
| A `bash` guard refusing a test command not run through `test-run` | A project's test command cannot be matched reliably in a shell line (prefixes, pipes, scripts); the wrapper, the brief and the runner's ceiling instead |
| Keep the header and add the real firing's form as a second accepted header (D-26) | The header carries nothing the tag lacks: the tag's name is the root's task id and the root line is inside it; a second literal is one more host string to chase at the next host change |
| Narrow `isChangeId` to `open`'s rule (D-27) | It is the parse of every id the run file, the status line and the locks read; existing run files and the suite's one-letter fixtures would lose their entries, for a check one verb needs |
| The tick refuses to claim an id `open` refuses (D-27) | One more rule in the claim, and every tick fixture of the suite claims a one-letter id; `precheck` and `openingOf` are the drive's first steps and already release a claim with every other end |
| The sweep moved after the claim (D-28) | Starves the delegated gate behind the whole queue, and moves the sweep after the claim against `ADR 0044` decision 3 |
| A count of refusals per delegated hold, ending it `blocked` after N (D-28) | The tick cannot tell a refusal from a session that died; a mark cleared by the next claim needs no count and no new end |
| Fast-forward the main checkout before `helper-next` judges (D-29) | A tick would write the owner's checkout (dirty files, another branch checked out); reading the fetched `origin/<base>` decides the same with no write |
| A host fix or a pack-side copy of the options (D-30) | The options are the host's to pass; the pack reads them where the host puts them, says when it used a default, and the docs say where to set them |
| The worktree's root compared through `mainCheckout` or `git rev-parse` (D-32) | A process on every `stop`, `agent` and `subagent-stop` call of every session; `commonDirOf` reads the same answer from `.git` with `node:fs`, already in `guard.mjs` |
| The skill never changes into the worktree, running every command with `git -C` and absolute paths (D-32) | Every stage agent and every change-loop step works in the worktree; the locks must read the session wherever its drive works |
| The readers accept the run files' recorded `task.id` (D-33) | Both readers would read files before they know the prompt is a tick (D-4), and a lost or edited run file would make the firings unreadable; the suffix rule is a pure function of the prompt and stays safe through the root's hash |
| The skill asks the owner to delete the task's folder and create the id again (D-33) | The folder is the host's; the owner's step is one more chore at every run after a deletion, and the app already offers an id the rule can read |
| `helperEnd` compares the literal `'waiting-train'` (D-34) | The literal is how defect 9 came about: a key renamed in the loop leaves the reader silently wrong; the exported `OWNER_STEP` moves with the loop |
| `helperEnd` boards on the gate, `safeGate(action) === 'train'` (D-34) | `GATE_OF_WHY` maps keys to gates many to one; a later wait mapped to `train` would board a change by accident |
| The loop's own train waits (`params.what: 'train'`) marked `train` too (D-34) | The sweep would then read the run's `train` record, which knows only a train a tick dispatched; the change's own next action knows whether its train's pull request is still open |
| `train-end --kind merged --carried <id>...` drops only the carried changes' holds (D-34) | An id the session leaves out keeps that change stuck as today; dropping every `boarded` hold costs one drive for a change boarded since, and fails safe |
| Defect 10's test stops at "the hold is deleted" (D-34) | It would pass with a change that is claimed but whose drive still reads it boarded, or a tick that claims the train again; the real run found the defect at the archive step, so the test reads the next tick's claim and each drive's next step |
| The preflight reads the reviews workflow from `origin/<base>` (D-34, finding (b)) | The strict ruleset merges the item only once its branch holds the base, and the `pull_request` workflow runs from the merge commit, which a conflicting branch does not get: the preflight would pass and the item would wait on a refused merge or a check that never reports; `update-branch` as the next step is the follow-up's answer |
| Refuse a quoted value that holds an escaped quote, with its reason key in both `MESSAGES` tables (D-35) | The value is valid YAML, which the OpenSpec CLI reads whole; the owner would rewrite it into a form the reader takes, which fails again for a command holding both quotes; the fix is one function in a file this change already edits |
| A YAML parser for the `devkit:` block (D-35) | A dependency, or a parser written for one wrong rule; the block is read by indentation on purpose, and only its quoting is wrong |
| Keep the board's own run as `f.run` for a named roadmap's change (D-36) | The conducted test would read the board's task, claims, holds and owner line for another roadmap's change, against round-29 AC-4 |
| Restore main's `waitsFor` and `unpushed` keys (D-36) | Both are computed only under `changeSessions`, which phase 5 removed; no reader is left |
| Decode every YAML escape of a double-quoted value (D-35) | `\n`, `\t` and `\u…` serve no one-line command a setting takes; a backslash kept as written is the documented limit, and a command that needs them is a script |
| Join the words after `--` only when one of them is a shell operator (D-37 (a)) | It guesses at the caller's meaning: a word `>` that is a real argument (a `grep` pattern) would be read as shell syntax, which is the defect again |
| Always run the words with no shell, a one-string command included (D-37 (a)) | `liveCheckCmd` and every brief's gate pass a shell line as one string (`&&`, pipes); they would need a shell of their own each |
| Count a re-hand's open tasks in the delivery checker and hand the commit before the first re-hand (D-37 (b)) | It would commit a half-done phase on the first return and change the delivery checker's contract, which a consumer's CI downloads; the rule belongs where the repeat is judged, and only when nothing changed |
| Take `Gate (…):` as a gate in `parseTasks` (D-37 (b)) | The gate form is change-delivery's contract and its scenarios read `Gate:`; a wider form moves every consumer's gates and evidence rows; the plan names the mis-written task and the schema sentence prevents it |
| Recognise a commit-needing task by a marker the planner writes (D-37 (b)) | A planner that writes the wrong check would not write the marker either; the check's own text is what the implementer runs, so reading it needs no new convention |
| Free a change's place while it waits for the owner at a load stage (D-37, the `place` holds) | The answer resumes the change at once, so the answered change and the one that took its place would load the machine together, which `ADR 0044` decision 13 counts places to prevent |
| Record a wait when GitHub refuses auto-merge on a clean train pull request (D-38 (a)) | Nothing would ever merge it: GitHub merges on auto-merge only, which it will not enable on that pull request, so the wait would end at the claim's staleness, the defect itself |
| Merge every clean pull request directly, the change's and the archive's too (D-38 (a)) | That is ADR 0002's Decision for every project and `ship-change`'s contract, not this change's; in a train project a change's own pull request never merges by auto-merge, and the round 4 recipe records whether the archive's path meets the refusal |
| Record the direct merge in `openspec/trains/<n>.md` before the merge, in a commit on the train branch (D-38 (a), bound 4 as first written) | The commit moves the head, the required checks run again, and while they run bound 5 kept literally would enable auto-merge on a record that says "direct"; it needed bound 5 narrowed for that state, which the coordinator declined (option C) |
| Write the direct-merge line after the merge, carried onto the base by the next train's departure (D-38 (a), bound 4) | Keeps bound 5 literal, but the record lands a whole train late, or never when no train follows; the merge commit's body lands with the merge |
| Run the train's merge through `gh pr merge --auto` and read its stderr for "clean status" (D-38 (a)) | It depends on GitHub's wording; `mergeStateStatus` is a field the loop already reads, and the same read covers the race |
| Let the train claim go stale as a change's does, and lower `CLAIM_STALE_MS` (D-38 (a)) | A change's helper can legitimately work for an hour between `helper-next` calls (a review round, a long gate); the train's work is a whole suite that its lock and the ledger already show, so only the train's bound can be short |
| Allow every write of `retro.md` by the session that holds the claim (D-38 (b)) | The answers are the owner's gate (`ADR 0044` decision 6); the claim alone would let a tick write them, which the guard exists to refuse |
| Re-hand once a stage whose write was refused (D-38 (c)) | The guard is deterministic: the same write is refused again, so a re-hand only costs a tick before the same end, and still names nothing |
| Read the refusal from `DEVKIT_HOOK_LOG` (D-38 (c)) | That log is set only for a proof run and records only the locks' decisions, never an edit's refusal |
| The script opens the train's pull request, `train-loop.mjs` running `gh pr create` itself (D-39, option A) | No script of the pack writes to GitHub (`train-loop.mjs` reads only; every write is a session step the skill runs in Bash), so it adds a write seam, its own error and progress rules and edits to every `open-train-pr` test, for both trains; and a typed `gh pr create --head train/<n>` would still need a guard rule |
| Let every `train/<n>` head through the hook (D-39) | Any session, an agent or a tick with no train claim, could open a train's pull request; the constraint is that a session that does not hold the train is refused |
| Judge a train's pull request by its record at the head, as the slice's by its contract (D-39) | The guard would read the record through git and `deliver-check.mjs`'s parser (it imports no module of the pack), `train-loop.mjs` read it before it gave the step, and it would still not say which session holds the train |
| Let a typed `/devkit train` through with no live train claim too (D-39) | It widens the change past the conductor and changes this repository's own trains without a decision; it is the follow-up line in `openspec/roadmaps/coordinator.md` |
| Blank `CLAUDE_CODE_SESSION_ID` in the runner too (D-41, second part) | The session is host context, not a user setting: the fixture rule for context variables already names it in `SET_LOOP`, and tests that read a transcript set it in the env they build; the defect was `cmd`'s choice of constant |
| Clear the user settings in each test fixture's env (D-41) | One edit per file in several packs, and the next file that spawns a hook with `process.env` forgets it; the runner is the one start every test file shares |

## Risks / Trade-offs

- [A scheduled session does not load the plugin or its hooks] → P-1 and probe 2 showed it does
  (`session_start_hook`, `session_start_seen`).
- [The block does not prevent the model call] → measured headless: task 3.6's three blocked runs
  read 0 turns, 0 tokens, cost 0 (`proof/p5-empty-tick.md`); unmeasured on a scheduled firing until
  task 6.1, after phases 4 and 5: a scheduled firing that does not pass through `UserPromptSubmit`, or
  a blocked firing the app counts as a model call, is a stop-and-revise case found in phase 6 (D-1,
  the residual risk) and the record's review trigger.
- [The hook's note does not reach the firing's session (the host drops a `UserPromptSubmit`
  `additionalContext` in a task's session)] → measured headless: task 3.6's control run quoted the
  note; unmeasured in a task's session until task 6.1, where a note that does not arrive is a
  stop-and-revise case (D-1, the residual risk); until then the prompt's second line makes such a
  session end at once (one model call per firing, no wrong step).
- [A firing while an earlier tick's session still drives] → a run's status is no lock
  (`proof/p2-result.md`); the claims under `updateRun` keep the two apart, and a conductor test runs
  two `tick` processes at once.
- [A drive's turns wait on notices] → every hand-off is in the background (probe 2); the claim's
  heartbeat is renewed at each `helper-next`, and a notice that never comes leaves a claim stale
  after `CLAIM_STALE_MS`, which the next tick takes over (AC-5).
- [A tick's session grows a long context over one drive (a grill and a plan, or an implementation,
  its review and its pull request)] → every drive ends at its next wait (the plan approval, GitHub's
  checks), the stages' work stays in their agents, and the next drive is a new session reading the
  files; the host's compaction keeps a long drive going.
- [The Workflow does not run in a task's session, or its notice never comes] → the review round's
  `agents` path, `review-change`'s own fallback rows.
- [A task's session pauses for a tool approval] → the task is created on the owner's typed turn, so
  its approvals live on the task (`proof/p1-hooks.md`, host fact 2); task 6.1 records any pause.
- [A stage longer than two hours makes a live claim stale] → the heartbeat renews at every
  `helper-next` call, between stages; an implementation phase is one hand-off, so the bound is set
  above the longest phase the repository's evidence records (about 70 minutes); a takeover hands the
  stage again from the files, which the stage file headers make idempotent.
- [Two ticks take one claim] → every claim is one `updateRun` read and write under the lock (D-2); a
  conductor test runs two `tick` processes at once.
- [The owner never opens the typed session again] → `/devkit status` and the push show the lines; the
  task keeps ticking and costs nothing while idle.
- [The owner never deletes the ended run's task] → every firing is blocked by the hook before the
  model (D-3 rule 1); a later typed `/devkit roadmap` finds and reuses it (D-5).
- [A delegation recorded where none was meant] → only the owner writes the file (D-8's owner-only
  path); the gate file quotes the line; D-11 refuses a gate file a tick writes without its action.
- [Other plugins' prompt hooks call a model on the tick's prompt] → a block from any hook stops the
  prompt; task 3.6 measured headless with the machine's real plugin set, genesi included, and task
  6.1 measures a scheduled firing with the owner's Mac's set.
- [An agent runs its tests without `test-run`] → the brief says it at every hand-off; in this
  repository the runner's ceiling still caps its files when the variable is set by an outer
  `test-run`, and the evidence's `suite:` line shows the concurrency; the record's review trigger
  names a gate above the cap.
- [A capped gate is slower] → the defaults are the owner's to raise (D-25's settings); a whole suite
  at 4 files on an idle machine takes longer than at the core count, measured in phase 6.
- [The task fires in a project whose clone moved] → the hook compares the envelope's root with the
  payload's root and passes when they differ; the tick reply then says no run is under way.

- [The locks start judging real firings (D-26), and a hand-off a tick's drive needs is refused] →
  a test runs D-11's rules on the real first message with each agent type round 2 recorded; a type
  refused there goes back to the planner before phase 7's gate, and the re-run of 6.1 reads every
  `agent` line of `hook.jsonl` for a refusal.
- [A delegated gate the tick's session never records keeps a firing passing every five minutes
  (D-28)] → each such firing first claims any ready item; with nothing else to do the cost is the
  same as before phase 7, the hold shows on `/devkit status`, and the session's refusal reason is in
  the task run's summary.
- [An id of the roadmap `open` refuses (D-27)] → one passing firing, then the `blocked` hold and the
  owner's line naming the `name-invalid` reply; the queue goes on at the next firing.
- [A drive's working directory outside the root and its worktrees (D-32)] → the locks read no run
  there, as before; the skill's drive works in the main checkout and the change's worktree only, and
  the re-run of 6.1 reads every `stop` line of `hook.jsonl` after the drive's `cd`.
- [The app gives an id outside the `-<n>` rule (D-33)] → the skill reports it `task=refused` and
  `run` refuses it with `roadmap-task-id-unread` anyway, so no run records a task its firings cannot
  name; a task of such an id that fires is blocked with the reason, never let through silently.
- [A merged train drops the `boarded` hold of a change that boarded after it departed (D-34)] → that
  change's next drive reaches `boarded` again and holds it again: one drive, no wrong merge; the
  re-run of 6.4 reads the run file after `train-end --kind merged`.
- [Another reader of the loop's ends compares a value the loop does not emit (D-34)] → D-34's table
  checks every value `helperEnd` and its callers branch on at `9fa54e09`, and task 7.12's rows feed
  each the end `decide` builds, so a renamed key turns a row red.
- [A caller passes a shell line as several words and loses its operators (D-37 (a))] → the skill, the
  cap sentence and the docs say both forms; an unquoted `&&` is split by the caller's own shell
  before `test-run` sees it, as today, so only the joined form changes, and it was the broken one.
- [`needsCommit` matches a task that only mentions a range in prose (D-37 (b))] → the task is still
  handed first; only a re-hand that changed nothing with uncommitted work hands the commit, a
  pre-review commit the delivery makes anyway, and the next hand-off goes on from the new head.
- [The commit hand-off in the implementation leaves the run's place for one step (D-37 (b))] → it is
  the delivery's own `commit` step, whose stage is no load stage, as at the end of every
  implementation; the next `implement` hand-off takes a place again through `placeDecision`, with
  its queue time kept.

## Migration Plan

- A run file from before the change keeps working: its removed fields are not read (D-2), its stop
  and hand-off rules are the legacy ones until `/devkit roadmap` is typed again, which installs the
  task.
- A change session still open from an older run stays a plain session: typing `/devkit change <id>`
  in it runs the change as any lone change.
- Rollback: revert the merge; the owner deletes the scheduled task a run left with one click in the
  app (no session can, `proof/p0-delete.md`), and the run file's new fields are ignored by the old
  `readRun`. Until it is deleted the old packs' hooks do not know its envelope, so each firing reaches
  the model once and the old `/devkit roadmap tick` answers it as an unknown argument.

## Implementation plan

Order: the proof (phase 1, probe 2 still owed); the data and the verbs (phase 2); the hook, the locks
and the blocked tick's headless run (phase 3); the tick's drive and the texts (phase 4); the removal
(phase 5); the real run, with the scheduled firing's measurement, and the checks (phase 6); the
real-run fixes (phase 7, D-26 to D-31, then D-32 and D-33 from the Mac's run on `5d16c21c`, then
D-34 from its re-run of 6.4 and D-35 from its round 2 on a real train, then D-36 from the merge of
`origin/main` at `e1a8a7b`, then D-37 from its round 2b on `9fa54e09`, then D-38 from its round 3 on `55c1c467`: tasks 7.17
to 7.19, then 7.20a, 7.20, 7.20b, 7.21 and 7.22, before 7.8 and 7.9; then D-39 from its round 4 on
`a3d7347b`: task 7.23, then 7.24 and 7.25), built test first after round 2 of 6.1 to 6.4, which then run again on
the rewritten recipe.

**Per surface.**
- `plugins/openspec/hooks`: D-2 to D-8, D-10 to D-14, D-25 (`test-slots.mjs`, `test-run`, the
  `openspec/`-only pull request in `deliver-check.mjs`, `conductedOf` in `guard.mjs`); phase 7:
  `guard.mjs` (D-26, D-32's `sameClone`, D-33's copy of the id rule), `roadmap-loop.mjs` (D-27 to
  D-29, D-33's report check), `change-loop.mjs` (D-29's `blocked-why.base-only` key, task 7.5b; D-33's
  `roadmap-task-id-unread` key; D-34's exported `OWNER_STEP`), `tick-gate.mjs` (D-30, D-33's
  `isTaskIdOf`, `unreadTaskOf` and the block), `roadmap-loop-fixtures.mjs` (D-26); D-34 in
  `roadmap-loop.mjs` (`helperEnd`, `mergeGate`, `sweepRun`, `trainEndCmd`), with
  `delivery-train-fixtures.mjs` (`bothOnTrain`, `mergeTrain` moved in; the opt-in `staged` option of
  `bothOnTrain`, `addChange` and `prove`) for defect 10's test; D-35 in
  `guard.mjs` (`quotedValue`, `plainValue`, `unclosedQuote`) and `flow-check.mjs` (its `plainValue`
  guard's, imported and exported again); D-36 in `roadmap-loop.mjs` (`boardRows`, `boardPlaces` since the merge of `9542659a`, only if task
  7.16's rows show it red) with its rows in `roadmap-named.test.mjs`; D-37 in `roadmap-loop.mjs`
  (`testRunCmd`, `USAGE`, `capSentence`, task 7.17), `change-loop.mjs` (`decide`'s guard,
  `needsCommit`, the `handed` fact in `nextAction`, the `blocked-why.gate-form` key, task 7.18) and
  `deliver-check.mjs` (`parseTasks`' `text` field, task 7.18); D-38 in `train-loop.mjs` (`nextAction`'s
  `merge-train` with its `--body`, task 7.20) and `test-fixtures.mjs` (the sim's direct `pr merge`
  reads `--match-head-commit` and `--body`, task 7.20), `roadmap-loop.mjs` (`trainEndCmd`'s `blocked`, `conductedStop`'s train
  claim, the tick's claim, the sweep, `mergeGate`, the stop's end, `testRunCmd`'s heartbeat, task
  7.20b; `helperNext`'s `write-refused` and `tick`'s pruning, task 7.22), `run-file.mjs`
  (`trainClaimBusy`, `trainAtWork`, `TRAIN_IDLE_MS`, task 7.20b; `CLAIM_STALE_MS` exported again,
  task 7.21), `guard.mjs` (the retro exception of `writerViolation` and the claim bound, task 7.21;
  the refusal line, task 7.22), `change-loop.mjs` (the `blocked-why.write-refused` key, task 7.22);
  D-39 in `guard.mjs` (the train's case of `guardBash`'s `gh pr create` loop: the head, the holder of
  the train's live claim, task 7.23). No frontend, worker or integration surface changes for D-39.
- `openspec/roadmaps/coordinator.md`: D-34's two follow-up lines (task 7.14); the line
  `lite-task-checks-before-commit` ticked as delivered (D-37, task 7.19).
- `plugins/openspec/schemas/{devkit,devkit-lite}/schema.yaml` and `openspec/schemas/{devkit,devkit-lite}/schema.yaml`:
  D-37 (c)'s sentences in the `tasks` instruction (task 7.19).
- `docs/openspec-flow.md`: D-35's sentence on the quoting of a value and its limit (task 7.15).
- `plugins/openspec/.claude-plugin/plugin.json`: the two settings of D-25.
- `scripts/test-suite.mjs`: D-25's ceiling.
- `plugins/openspec/skills`: D-9's skill text (the tick's drive of D-7), the removed
  `devkit-session`. No agent file and no skill is added.
- `plugins/core/skills/requirements-grill`: D-9; `plugins/core/skills/review-change`: D-9's sentence.
- Repository: `openspec/config.yaml`, `openspec/schemas/*/schema.yaml`, `scripts/test-map.json`,
  `docs/`, the ADRs (D-16).

**File structure.**
- Create: `plugins/openspec/hooks/tick-gate.mjs`, `plugins/openspec/hooks/standing-answers.mjs`,
  `plugins/openspec/hooks/request-file.mjs` (D-17's writer and parser),
  `plugins/openspec/hooks/test-slots.mjs` and `plugins/openspec/hooks/test-slots.test.mjs` (D-25),
  the other new test files of D-15,
  `openspec/changes/helper-conductor/proof/*` (`p2-result.md`, `p5-empty-tick.md`, `run-1.md` to
  `run-5.md`).
- Modify: `plugins/openspec/hooks/{roadmap-loop,run-file,guard,change-loop,deliver-check}.mjs`,
  `plugins/openspec/hooks/delivery-train.test.mjs`,
  `plugins/core/skills/review-change/SKILL.md` and `scripts/review-round.test.mjs`,
  `plugins/openspec/hooks/hooks.json`, `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`,
  `plugins/openspec/.claude-plugin/plugin.json` (`userConfig`), `scripts/test-suite.mjs`, the test
  files of D-15's table, `plugins/openspec/skills/devkit/SKILL.md`,
  `plugins/openspec/schemas/{devkit,devkit-lite}/schema.yaml`,
  `plugins/core/skills/requirements-grill/SKILL.md`, `plugins/openspec/skills/ship-change/SKILL.md`,
  `plugins/openspec/README.md`,
  `openspec/config.yaml`, `openspec/schemas/{devkit,devkit-lite}/schema.yaml`,
  `scripts/test-map.json`, `docs/openspec-flow.md`, `docs/coordination-design.md`, `docs/roles.md`,
  `docs/catalog.md`, the ADRs of D-16.
- Modify in phase 7: `plugins/openspec/hooks/guard.mjs` (`tickRootOf`, `transcriptEvents`,
  `SCHEDULED_HEADER` removed), `plugins/openspec/hooks/roadmap-loop.mjs` (`precheckCmd`,
  `openingOf`, `helperNext`, `tickCmd`), `plugins/openspec/hooks/tick-gate.mjs` (`noteOf`),
  `plugins/openspec/hooks/roadmap-loop-fixtures.mjs` (`firingOf`),
  `plugins/openspec/skills/devkit/SKILL.md` (the `record-delegated` and `precheck` items of "A
  tick"; D-33's `install-task` item of "The typed command"); for D-32 and D-33 also `guard.mjs`
  (`sameClone`, `roadmapRunOf`, `rootOfTickPrompt`), `tick-gate.mjs` (`isTaskIdOf`, `rootOfPrompt`,
  `unreadTaskOf`, `gate`), `roadmap-loop.mjs` (`runCmd`) and `change-loop.mjs` (`MESSAGES`); for
  D-34 `roadmap-loop.mjs` (`helperEnd`, `mergeGate`, `sweepRun`, `trainEndCmd`, `HELD_FOR_TRAIN`),
  `change-loop.mjs` (`OWNER_STEP` exported, frozen) and `openspec/roadmaps/coordinator.md` (task
  7.14, on the branch since the merge of `origin/main` at `e1a8a7b`); for D-34's defect 10
  `plugins/openspec/hooks/delivery-train-fixtures.mjs` (`bothOnTrain` with its `roadmap` and
  `staged` options and `mergeTrain`, moved in; `addChange` and `prove` gain the same opt-in
  `staged` option), `plugins/openspec/hooks/delivery-train-after.test.mjs` (imports them) and
  `scripts/test-map.json` (the conductor file under the fixtures' key); for D-35
  `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/flow-check.mjs`,
  `plugins/openspec/hooks/guard.test.mjs` and `docs/openspec-flow.md` ("The delivery train"); for
  D-36 `plugins/openspec/hooks/roadmap-named.test.mjs` (its four rows) and
  `plugins/openspec/hooks/roadmap-loop.mjs` (`boardRows`, `boardPlaces` since the merge of `9542659a`, only for a red row); for D-37
  `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/change-loop.mjs`,
  `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/test-slots.test.mjs`,
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`,
  `plugins/openspec/hooks/change-loop-next.test.mjs`,
  `plugins/openspec/hooks/change-loop-declared.test.mjs`, `plugins/openspec/skills/devkit/SKILL.md`,
  `docs/openspec-flow.md` ("The test capacity"), the four `schema.yaml` files and
  `openspec/roadmaps/coordinator.md`; for D-38 `plugins/openspec/hooks/train-loop.mjs`,
  `plugins/openspec/hooks/test-fixtures.mjs` (the sim's direct merge),
  `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/run-file.mjs`,
  `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/change-loop.mjs`,
  `plugins/openspec/hooks/delivery-train-next.test.mjs`, `plugins/openspec/hooks/delivery-train-depart.test.mjs`,
  `plugins/openspec/hooks/delivery-train-after.test.mjs`, `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`,
  `plugins/openspec/hooks/tick-gate.test.mjs`, `plugins/openspec/hooks/guard.test.mjs`,
  `plugins/openspec/skills/devkit/SKILL.md` ("A tick" steps 2 and 3, the `## Train` list of steps),
  `docs/openspec-flow.md` ("The conductor") and `docs/adr/0044-helper-conductor.md` (task 7.20a);
  `docs/openspec-flow.md` ("The conductor"), `docs/adr/0044-helper-conductor.md` (the
  adr-author's revision, made at `dd27f311`; edited again only if task 7.1's review asks), the tests of D-15's phase 7 rows, and under this change's folder
  `proof/real-run-recipe.md` and `proof/decision.md`. No product or test file is created or
  deleted; the plan gains the delta `specs/delivery-train/spec.md` (D-35), and D-37 edits the deltas
  `specs/change-coordination/spec.md` and `specs/roadmap-conductor/spec.md`; D-38 edits
  `specs/delivery-train/spec.md`, `specs/roadmap-conductor/spec.md` and
  `specs/coordination-locks/spec.md`; `proof/run-real-4.md` and `proof/run-real-4/` come from the
  Mac's branch. D-39 modifies `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/guard.test.mjs`,
  `docs/openspec-flow.md` (the gate table, "The conductor"), `openspec/roadmaps/coordinator.md` (one
  follow-up line) and this change's `proof/real-run-recipe.md` (section 6c), edits the delta
  `specs/roadmap-conductor/spec.md`, and brings `proof/run-real-5.md` and `proof/run-real-5/` from the
  Mac's branch; it creates and deletes no product or test file.
- Delete: `plugins/openspec/skills/devkit-session/SKILL.md`.

**Estimate.** Optimistic 89 h · likely 143.5 h (the sum of the table below, phase 7's 47.5 h
included, D-41's two rows among them; the sum read 139 h before D-39, so the 137.5 h this line said was 1.5 h short) · pessimistic 195 h (task
6.1's stop-and-revise case of D-1 found in phase 6 with phases 4 and 5 built: a revision round of the
plan, D-4's hook moved off `UserPromptSubmit` and the note's carrier, the `devkit` skill's "A tick"
part where it names the note, and phase 6 run again; or another host behaviour found only in phase
6; phase 7 adds its own pessimistic case, a hand-off the locks refuse once they read real firings,
which sends D-11's hand-off rule back to the planner; D-37's, a commit hand-off the tick's drive
or a lock refuses mid-implementation, which sends rule (b)2 back to the planner; and D-38's, a
review of the record that refuses the direct merge of a clean train pull request, which sends rule
(a)1 back to the planner for a recorded wait and the owner's merge; and D-39's, a round 5 that
meets another guard rule on the train's way (the archive's or the retro's), which sends that rule
to the planner before round 5 ends).

| Component | Hours | Type | Risk |
|---|---|---|---|
| Phase 1: P-0, P-1 (done), probe 2 and `decision.md` | 3 | Integration | HIGH |
| Run file fields, `tickReady`, `localFacts` and `commonDirOf` with no process, `limitOf` moved, `CLAIM_STALE_MS` (D-2, D-3) | 5.5 | Core | MEDIUM |
| `run` with the task, `stop`, `tick`, `tick-*` verbs (D-5, D-6) | 6 | Core | MEDIUM |
| `helper-next`, `owner-wait`, `helper-release`, `owner-waits`, `owner-watch`, `answered`, `pushed` (D-7, D-8) | 6 | Core | MEDIUM |
| `standing-answers.mjs` and its tests (D-8) | 2 | Core | LOW |
| `tick-gate.mjs` with its note, `hooks.json`, its tests (D-4) | 4 | Core | MEDIUM |
| Locks: the tick's run detection by its envelope, stop, hand-off, `ask` mode, owner-only path (D-10, D-11) | 6 | Core | MEDIUM |
| Conductor tests (`roadmap-loop-conductor.test.mjs`) | 6 | Testing | MEDIUM |
| The devkit skill's Roadmap rewrite with the tick's drive (D-7, D-9), the `review-change` sentence | 4.5 | Core | MEDIUM |
| Phase 3 headless run: three blocked runs and the control run's note (task 3.6, done) | 1.5 | Integration | HIGH |
| The `openspec/`-only pull request: `conductedOf`, `collectState`, no merge during a train, its tests (D-25) | 2.5 | Core | MEDIUM |
| The live check: `delivery.live`, `liveSetting`, `liveChecked`, `live-check`, its tests (D-25, field fact 13) | 1.5 | Core | LOW |
| Every roadmap's run: `localRunFilePath(root, roadmap)`, `localRunFiles`, the hook and the tick over the listed runs, the one task copied, the train in the default file, `tick` reserved (D-2 to D-8) | 2.5 | Core | MEDIUM |
| Grill skill, rule in five files, messages, status board, change-state facts (D-9) | 3 | Core | LOW |
| Removal and the pinned tests of D-15 (259 rows after phase 5) | 8 | Migration | HIGH |
| Docs and records (D-16), catalog, test map | 2 | Documentation | LOW |
| Request files, `request`, `answer`, guard class (D-17) | 3 | Core | MEDIUM |
| The sweep (D-18) | 2 | Core | MEDIUM |
| Approval summary, words cut, ship-change rows (D-19) | 1.5 | Core | LOW |
| `siblings` and the approval line (D-20) | 1.5 | Core | LOW |
| Train dispatch and its ends, `train-end` (D-21) | 4 | Integration | HIGH |
| `precheck`, `skip`, the delivered check (D-22) | 2 | Core | MEDIUM |
| Escalation re-hand (D-23) | 1.5 | Core | LOW |
| Machine split by the pushed branch (D-13) | 2 | Integration | MEDIUM |
| Test capacity: settings, `capacity`, `test-slots.mjs`, `test-run` with the train's hold of the gates, the runner's ceiling, the brief's sentence (D-25) | 6 | Core | MEDIUM |
| Phase 6 real run, with the scheduled firing moved from task 3.6 (the blocked firings' cost, the note in a task's session, the payload's form and its regex case dropped, two runs at once, cron, notification tool, model, approval pauses), and the whole suite | 8.5 | Integration | HIGH |
| Phase 7: a real firing's first message read by the locks, the list form, the fixtures, the copies test, the locks on a real firing (D-26) | 3 | Core | MEDIUM |
| Phase 7: an id `open` refuses, at `precheck` and `openingOf`, and the edited ids (D-27) | 1.5 | Core | LOW |
| Phase 7: the sweep handed once until a claim, rule 4b, the skill's sentence (D-28) | 2 | Core | MEDIUM |
| Phase 7: `helper-next`'s fetch and its open or done judgement (D-29) | 2 | Core | MEDIUM |
| Phase 7: a change no checkout holds, its archived or `base-only` end with the claim released, the message key (D-29, task 7.5b) | 1.5 | Core | LOW |
| Phase 7: the note's defaults line and the docs (D-30) | 1 | Documentation | LOW |
| Phase 7: the recipe for round 3, `decision.md`'s regex line, the gate (D-31, D-4) | 2 | Testing | LOW |
| Phase 7: a tick's session read from the change's worktree, `sameClone` (D-32, task 7.10) | 1.5 | Core | LOW |
| Phase 7: the task id the app gave, the readers' `-<n>` rule, the report check, the unread block, the skill's item, the message key (D-33, task 7.11) | 2.5 | Core | MEDIUM |
| Phase 7: the boarded end held `boarded`, `OWNER_STEP` exported, `HELD_FOR_TRAIN`, one test per value of D-34's table fed the loop's real end (D-34, task 7.12) | 2.5 | Core | MEDIUM |
| Phase 7: a merged train deletes every `boarded` hold, and defect 10's whole-way test with `bothOnTrain` and `mergeTrain` moved to the fixtures and the map's line (D-34, task 7.13) | 2 | Testing | MEDIUM |
| Phase 7: the two follow-up lines in `openspec/roadmaps/coordinator.md` (D-34, task 7.14) | 0.5 | Documentation | LOW |
| Phase 7: the board's joined condition, D-36's four rows and `boardRows`' `run` for a red row (`boardPlaces`' since the merge of `9542659a`, task 7.16) | 1.5 | Testing | LOW |
| Phase 7: a quoted value read to its unescaped closing quote, `quotedValue`, flow-check's import and export of guard's `plainValue`, the docs' sentence (D-35, task 7.15) | 1.5 | Core | LOW |
| Phase 7: `test-run`'s two forms, the usage line, the cap sentence, the skill's and the docs' sentences, the edited tests (D-37 (a), task 7.17) | 1.5 | Core | LOW |
| Phase 7: the re-hand read by its open tasks, `needsCommit`, the `handed` fact, `parseTasks`' `text`, the `gate-form` key, the delta (D-37 (b), task 7.18) | 2.5 | Core | MEDIUM |
| Phase 7: the schemas' tasks sentences, their test, the roadmap line ticked (D-37 (c), task 7.19) | 1 | Documentation | LOW |
| Phase 7: the record's revision for the clean train merge and the idle train claim, its review (D-38 (a)4, task 7.20a) | 1 | Documentation | MEDIUM |
| Phase 7: `merge-train` with its `--body` on a clean train pull request within the five bounds, the sim's `--match-head-commit` and `--body`, the six edited reads, the two whole-way cases, the delta (D-38 (a)1, task 7.20) | 4 | Core | MEDIUM |
| Phase 7: `train-end --kind blocked`, the skill's map of the train's ends, the stop lock on the train claim, `trainClaimBusy` and `trainAtWork` in every reader, the heartbeat of `test-run --train` (D-38 (a)2 and (a)3, task 7.20b) | 4 | Core | HIGH |
| Phase 7: the retro's proposals by the claim's session, the claim bound moved, the skill's sentence (D-38 (b), task 7.21) | 2 | Core | MEDIUM |
| Phase 7: the tick's refusal line, `helper-next`'s `write-refused`, the key, the pruning, the skill's sentence (D-38 (c), task 7.22) | 2 | Core | MEDIUM |
| Phase 7: the train's case of the `gh pr create` hook, the head and the holder of the live train claim, its five rows, the delta, the docs, the follow-up line, the recipe's round 5 (D-39, task 7.23) | 2.5 | Core | MEDIUM |
| Phase 7: the checks and the whole suite again, and the gate, after 7.23 (tasks 7.24 and 7.25) | 1 | Testing | LOW |
| Phase 7: the runner keeps the ambient user settings out of each test file's environment, its test, `CONTRIBUTING.md` (D-41, task 7.27) | 0.5 | Testing | LOW |
| Phase 7: `cmd`'s default env blanks the developer's session and `placedOn` ends a block at an unindented line, its two tests (D-41 second part, task 7.27) | 0.5 | Testing | LOW |

**Risks** (probability × impact, mitigation):
- Host behaviour differs from the plan (MEDIUM × HIGH): probe 2 settled the prompt form and the
  background hand-offs before phase 2; task 3.6 settled the headless half of the second decision
  point before phase 4. The scheduled half (a firing that does not pass through `UserPromptSubmit`, a
  blocked firing the app counts as a model call, a note that does not reach a task's session) is
  found only in task 6.1, after phases 4 and 5 (MEDIUM × HIGH, accepted): its stop-and-revise case is
  named (D-1), the prompt's second line bounds the cost meanwhile to one model call per firing, the
  parts that do not depend on the hook's event stay, and the pessimistic estimate prices the
  revision.
- The removal breaks a test outside the table (MEDIUM × MEDIUM): the class rule of D-15 and the
  implementer's own grep in the same commit; the phase 5 gate runs every mapped test.
- `roadmap-loop.mjs` grows further (HIGH × LOW): the conductor verbs go in the same file beside the
  decision core, as ADR 0021 decision 8 allowed; a split stays a follow-up.
- `multi-roadmaps` landed first (merged into the branch at `89bb20fd`, phases 1 to 6) and changed
  `run`'s words and the run file's path (MEDIUM × MEDIUM, happened): the queue comes from its roadmap
  and round, one file and lock per roadmap, `tick` made a reserved word in `NOT_A_NAME` (D-5); its
  later phases, and its archive, merge the base again before phase 4 (tasks, phase 4's preamble), and
  the coordination-locks delta keeps its run-line requirement as `multi-roadmaps` wrote it, plus the
  tick's envelope.
- Two runs share one task (MEDIUM × MEDIUM: a run's end could block or end the other's firings): each
  run's end clears only its own `task`, the `@run` line is written only by the last run that records
  the task, and the hook passes while any run passes (D-4, D-6); conductor and hook tests run a
  default and a named run together (D-15).
- The live check runs 8 slow test files per pull request head (MEDIUM × LOW: minutes per
  archive): it runs only for an `openspec/`-only pull request of a conducted run, once per head, as a
  gate inside the slot and caps of D-25; a red run is one owner line, never a silent merge.
- The slots ledger leaks a slot (LOW × MEDIUM): an entry is kept only while its pid lives, and every
  read drops a dead one; a conductor real run kills a `test-run` and sees its slot freed (task 6.5).
- The owner watch is a sleeping process per typed session (LOW × LOW): recorded in `waits` with kind
  `watch` and ended when the task goes.
- The hook's file-only facts differ from git's (LOW × HIGH: the places and the readiness would
  disagree between the hook and the tick): `localFacts` is tested against `runFilePath` and
  `listWorktrees` on one fixture repository (D-15), and a layout it cannot read gives no run file
  path, so the hook prints nothing and the tick decides (one model call, never a wrong block).
- A stopping run outlives its typed session (MEDIUM × MEDIUM: a model call every five minutes): the
  tick that finds `stopping` with no live claim records the end (D-6 rule 3), `stopping-busy` firings
  are blocked by the hook, and after the end `task` is null, so the hook blocks every later firing.
- A tick's session ends its turn mid-drive with nothing in flight (MEDIUM × MEDIUM: the claim stays
  live for up to two hours): D-11's stop rule refuses that once; a drive that still dies leaves a
  stale claim the next tick takes over (AC-5).
- Loading `run-file.mjs`'s import graph in the hook is slow (LOW × LOW): it loads only for the
  envelope, once per five minutes; the hook's test records the envelope run's time under the
  10-second timeout.
- Once the locks read real firings (D-26), a hand-off a tick's drive needs is refused (MEDIUM ×
  HIGH: the drive stops at that stage): the phase 7 test runs each agent type round 2 recorded through
  the hand-off rule on the real first message before the gate; a refused type goes back to the planner,
  and the re-run of 6.1 reads every `agent` line of `hook.jsonl`.
- A delegated gate the session never records keeps a firing passing every five minutes once nothing
  else is claimable (LOW × LOW: one model call per firing, as before phase 7): every such firing
  first claims a ready item (D-28), and the hold shows on `/devkit status`.
- The real first message's JSON shape differs from both forms D-26 reads (LOW × HIGH: the locks stay
  off in a real firing): the re-run of 6.1 looks for a `stop` line with `decision: block` in a
  tick's session and copies one transcript line; none found is a finding sent back before 6.2.
- A linked worktree's `.git` file is not the layout `commonDirOf` reads (LOW × HIGH: the locks stay
  off once the drive works in the worktree): `commonDirOf` is already tested against `git rev-parse
  --git-common-dir` from a worktree (`tick-gate AC-3 commonDirOf`), and task 7.10's test runs the
  locks from a worktree `git worktree add` made; the re-run of 6.1 reads the `stop` lines after the
  drive's `cd`.
- The app names a taken id another way than `<id>-<n>` (LOW × MEDIUM: the run starts with no task):
  the skill reports `task=refused` with the app's reply and `run` refuses an unreadable id with
  `roadmap-task-id-unread`, so the owner reads why and deletes the task; the re-run of 6.1 records the
  id the app gave.
- A reader of the loop's ends compares a value the loop does not emit (LOW × HIGH: a wait recorded
  as the wrong hold, as defect 9 did): D-34's table checks every value `helperEnd` and its callers
  branch on, the boarded key is read from the exported `OWNER_STEP`, and each of task 7.12's rows
  feeds the end `decide` builds; the re-run of 6.4 reads the run file after the boarded end.
- Dropping every `boarded` hold at a merged train re-drives a change that boarded since (LOW × LOW:
  one drive): its drive holds it `boarded` again and rule 4a dispatches the next train.
- The whole-way test of defect 10 depends on the simulated GitHub of the train's tests (LOW × MEDIUM:
  a fixture that drifts from GitHub hides a real failure): it reuses `bothOnTrain` and `mergeTrain`,
  the helpers the train's own delivery tests (`delivery-train-after.test.mjs` P3 to P5) already rely
  on, moved, not copied; the re-run of 6.4 reads the carried change's next drive on the real train.
- The quoting fix changes how a value already in a project is read (LOW × MEDIUM: a setting read
  differently after an update): only a quoted value holding `\"`, `\\` or `''` reads differently,
  the values cut today; D-35's K rows pin every other form, and `docs/openspec-flow.md` states the rule
  and its limit.
- `test-run`'s two forms change a caller that relied on the join (LOW × MEDIUM: a gate that ran
  before fails to start): the only caller found relying on it is the test D-37 edits; `liveCheckCmd`
  and the briefs pass one string, and the docs, the skill and the cap sentence say both forms.
- The re-hand's new ends hide a real no-progress (LOW × MEDIUM: a loop of commits): rule (b)2 hands
  the commit only with uncommitted paths outside `openspec/`, so a second re-hand with nothing new
  ends `no-progress` as today; each side of the condition has its row in D-37.
- GitHub refuses the direct merge of a clean train pull request too (LOW × HIGH: a ruleset that
  needs a merge queue or a review the loop cannot see): `gh pr merge` exits non-zero, the step comes
  back with `--after` and ends `train-blocked` naming it, and rule 2 records it as `train-end --kind
  blocked` with the owner's line, so the train claim is released either way; the record's review
  trigger (ADR 0002's) covers a change in how GitHub treats required checks.
- GitHub drops or rewrites the `--body` of a merge commit (LOW × MEDIUM: the direct merge would leave
  no record on the base): `gh pr merge --body` is the documented body of the merge commit, and round 4
  reads it back on `main` with `git log -1 --format=%B <merge sha>`; a merge commit without it is a
  new defect the recipe records and stops on.
- The head moves between the `CLEAN` read and the merge (LOW × LOW: a push to the train branch in
  those seconds): `--match-head-commit <head>` makes GitHub refuse the merge, the step comes back with
  `--after` and ends `train-blocked` naming it, as for any refused merge above; the bound 4 row of
  the sim pins that the loop itself adds no commit.
- The idle bound takes over a train session that is still working (LOW × MEDIUM: two sessions drive
  one train): the bound counts only time with no departure lock, no `@train` ledger entry and no
  renewed heartbeat; `train-loop.mjs next` is safe to call twice (it re-reads git and GitHub, takes
  the departure lock exclusively and starts no second train), and the slower session's `train-end`
  only releases a claim already taken.
- The retro exception lets a tick write an answer the guard cannot read (LOW × HIGH: a shell write,
  or a tool whose text the hook does not see): only `Write`, `Edit` and `MultiEdit` with their text
  in the hook input are let through, each read for an `- Answer:` line and a passed header, and a
  shell write of `retro.md` stays refused; task 7.21's rows pin each refused form.
- The refusal file grows or is read across sessions (LOW × LOW): each line names its session and is
  read only for that session since its claim; `tick` drops the lines older than the claim bound.
- The train's case lets a session open a train's pull request it should not (LOW × HIGH: a claim
  read wrongly): only the default run file's live `train.claim` whose `session` is the hook input's,
  with no agent type, passes; every other session, an agent, and a tick with no live train claim are
  refused, each pinned by task 7.23's third row, with no active change too; the required checks on
  the base still gate the merge (ADR 0022 decision 11).
- The holder's train pull request skips a check the change rule gave (LOW × MEDIUM): with one active
  change the hook judged the train by that change's reviews, which said nothing about the train;
  each boarded head passed this hook's change rule for its own pull request, `open-train-pr` comes
  only for a train the departure recorded and pushed (`train-loop.mjs:534-551`), and the base's
  required checks gate its merge.
- A typed `/devkit train` and the owner's roadmap-line pull request stay refused in a project with
  several active change folders (MEDIUM × LOW: outside the conductor): the follow-up line names it,
  and the owner can archive a delivered change or name the branch, as the refusal says.

**Assumptions** (each the place the plan breaks if reality differs):
- `gh pr merge <n> --merge --body <text>` writes `<text>` as the body of the merge commit on the base
  (the `gh pr merge` manual: `--body` is the merge commit's body); round 4 reads it back.
- GitHub refuses `gh pr merge --auto` on a pull request it reports `CLEAN` and accepts a direct
  merge of it that the ruleset allows (`proof/run-real-4.md`, round 3: "clean status" on #11, then
  the coordinator's `gh pr merge 11 --merge` merged it); `mergeStateStatus` is `CLEAN` exactly when
  GitHub could merge it now (GitHub's GraphQL `MergeStateStatus`).
- A push to a train pull request's head makes GitHub run its required checks again and report it
  `BLOCKED` until they pass, then `CLEAN` (GitHub's `MergeStateStatus`; the ruleset of ADR 0022
  decision 11); the direct merge adds no push, so this is read only by the race of rule 1 and by a
  train brought up to date, whose new head waits for its checks with auto-merge (bound 5).
- A hook input of `Write`, `Edit` and `MultiEdit` carries the text written (`content`, `old_string`
  and `new_string`, `edits`), as the guard's existing readers of those fields assume.
- The scheduled-tasks tool's names are `mcp__scheduled-tasks__{create,list}_scheduled_task`, and
  `delete_`, `update_` and `run_` need the owner's click (`proof/p0-delete.md`); the conductor calls
  only the first two.
- A `UserPromptSubmit` block stops the prompt before the model (genesi's measured 0 tokens,
  `commands/unstick.md`; task 3.6 again here, headless; task 6.1 on a scheduled firing).
- A scheduled session's `cwd` is the project root the task was created from (`proof/p1-hooks.md`,
  `start_cwd`).
- A task created on the owner's typed turn runs its firings without pausing for the tools a tick
  uses (`proof/p1-hooks.md`, host fact 2 and `permission_mode`); task 6.1 records it.
- The host starts a firing of the task while an earlier run's session still waits on a notice (a
  run reads `succeeded` then, `proof/p2-result.md`; task 6.1 records it).
- A `UserPromptSubmit` hook's `additionalContext` reaches a task's session (task 3.6 headless; task
  6.1's real run, `proof/p5-empty-tick.md` "Scheduled firing": it did). A hook's process gets the
  pack settings as `CLAUDE_PLUGIN_OPTION_<KEY>` only when the host passes them: with a project-scope
  install and no user config it passed none (`proof/run-1.md`), so D-30's note line and the docs
  cover it, and the settings put in the project's `env` reached the hook.
- The first user message of a real firing starts with the `<scheduled-task>` tag and holds no
  header line (`proof/run-real-2/prompt-ticks.jsonl`, 28 firings); D-26 reads it with or without one.
- The tag's name is the task's id as created, and a task id the app takes over from a deleted task's
  folder comes back as `<id>-<n>` (the Mac's run on `5d16c21c`, the coordinator's report: the app
  offered `<id>-2`); D-33 reads `-<n>` of one to four digits.
- The loop's boarded end is `{ state: 'waiting-for-owner', why: OWNER_STEP.boarded }`, for a change's
  pull request and an archive's alike (`change-loop.mjs:1122`, `:1150`, `:1485`; `deliver-check.mjs:2743`,
  `:3148`; the end `decide` gives, D-34), and a train's merge delivers a change without archiving it
  (`docs/openspec-flow.md`, "Delivered by a train").
- GitHub runs a `pull_request` workflow from the pull request's merge commit and runs none while the
  branch conflicts with the base, and the ruleset `/devkit setup` writes is strict
  (`merge-setup.mjs:164`): D-34's answer to finding (b) rests on both (GitHub's documented events).
- `helper-next` reads the simulated GitHub of `delivery-train-fixtures.mjs` when its `env` and `gh`
  are passed as `p.state` passes them (`delivery-train-fixtures.mjs:100`): defect 10's whole-way test
  rests on it; if a part of the drive cannot be fed that way, the test calls the exported
  `helperNext` with them.
- The OpenSpec CLI reads `openspec/config.yaml` as YAML, so a double-quoted `\"` is a quote there
  (D-35's reason to fix the reader rather than refuse the value).
- A tick's drive works only in the main checkout and in the change's linked worktree under
  `<root>/.claude/worktrees/` (the `devkit` skill's drive, D-7; the Mac's run on `5d16c21c`); D-32
  reads both as the root's.
- `updateRun`'s lock serializes writers of one run file across processes of one clone
  (`roadmap-loop.mjs:541`, the lock `runLockPath(file)`: `roadmap-run.lock` beside the default's file,
  `roadmap-run-<name>.lock` beside a named one; requirements triage item 3); no conductor write spans
  two run files under one lock (D-2).
- The delivery's `commit` step hands `devkit-core:commit-and-pr` a commit and push with no pull
  request at any point of the delivery part (`ROWS.commit`, `change-loop.mjs:1089`; the ship-change
  `commit` row), and the hand-off lock allows that agent in a conducted drive as a role of the script
  (`change-loop.mjs:2880`, `script-role`): D-37 (b)2 hands it during the implementation.
- A planner's check that reads a commit names it with the forms `needsCommit` reads (`...HEAD`,
  `..HEAD`, `HEAD~`, `HEAD^`, a bare `origin/<name>..`): round 2's `item-c` (`origin/main...HEAD`,
  D-34's finding (a)); a check written otherwise is handed and ends `no-progress` as today.
- The phases of this repository's own changes stay under two hours each (the evidence files of the
  archived changes).
- `process.kill(pid, 0)` tells a live process from a dead one on the machines that run the
  conductor (Linux and macOS, Node's documented behaviour); a reused pid keeps a slot until that
  process ends, which only delays a run.
- The pack's `userConfig` strings reach the skill as `${user_config.<key>}`, as `load_limit` does
  (`plugins/openspec/skills/devkit/SKILL.md:17`), and a hook's process as
  `CLAUDE_PLUGIN_OPTION_LOAD_LIMIT`, which `roadmap-loop.mjs:723` already reads.
- A linked worktree's `.git` file is `gitdir: <common>/worktrees/<name>`, and that folder holds
  `commondir` and `gitdir` (git's documented layout since 2.5, `git help repository-layout`); the
  conductor test checks `commonDirOf` against `git rev-parse --git-common-dir` on the machine, and
  `tick-gate.test.mjs` does so for task 2.17's interim copy before task 2.1 moves it to `guard.mjs`.
- The hook input of a `Bash` call from the tick's own session carries that session's `session_id`,
  the one `tick` wrote into `train.claim.session` (D-38 (b)'s retro exception reads a change's claim
  the same way, proven by tasks 7.21's rows; round 5 shows it on a real train).
- The train's command is `gh pr create --base <base> --head train/<n> ...` with the head unquoted
  (`train-loop.mjs:551`, the skill runs it alone and as given); a quoted head would keep today's rule.

**Dependencies:**
- `multi-roadmaps` (roadmap Round 29), its phases 1 to 6 merged into this branch at `89bb20fd`:
  `parseRoadmapArgs` (`<name>`, `round <k>`), `runFilePath(cwd, roadmap)`, `runLockPath`, `runFiles`,
  `runFileOfChange`, `isRoadmapName` and the run line `roadmapRunOf` reads. Its later phases are not
  merged; phase 4's preamble merges the base again.
- `test-map-hub-links` (merged at `6f03a57`): the rule that a document key lists no slow test, why
  the live check is the conductor's and not the map's (D-25).
- `ADR 0044` (13 decisions): revised by the adr-author with this revision's decisions
  (decision 1, the task that does not remove itself; decision 3, the tick's own session as the
  helper; decision 13, field fact 12; the ADR 0008 and ADR 0022 amendments) before the plan's approval
  is recorded again. Attempt 9 needs one more revision of it, the adr-author's: decision 13's guard of
  field fact 13 (the live documents' tests before an `openspec/`-only merge, no merge while a train is
  under way), and decision 1 read over `multi-roadmaps`' run files (one task named by every run's file,
  the train's record in the default run file).
- Probe 2's result, `proof/p2-result.md` (task 1.3), run by the coordinator's session on the owner's
  Mac.
- ADR 0034 and ADR 0035 (`release.md`, the merge numbering); ADR 0036 (the gates).
- Round 2 of the real run, `origin/helper-conductor-mac-proof-2`, merged into the branch at
  `cb274771`: the findings of D-26 to D-31.
- The adr-author's revision of `ADR 0044` for D-26 and D-28, made at `dd27f311`; task 7.1 has the
  adr-reviewer pass it before the plan's re-approval is recorded.
- The owner's Mac's run of round 2's recipe on `5d16c21c`, reported by the coordinator: the findings
  of D-32 and D-33; its re-run of task 6.4, reported the same way: defect 9 and the two smaller
  findings of D-34; its round 2 on a real train, reported the same way: defect 10 (D-34), finding (a)
  (D-35) and finding (b) again (D-34).
- `openspec/roadmaps/coordinator.md`, on the branch since the merge of `origin/main` at `e1a8a7b`
  (`split-roadmaps`): task 7.14 writes D-34's follow-up lines there.
- `round-29-link-and-criteria-fixes` (merged at `e1a8a7b`, ADR 0040): the board's rows of a named
  roadmap's change (its D-5 and AC-4), the side of D-36's joined condition that main owns.
- The owner's Mac's round 3 on `55c1c467`, pushed as `origin/helper-conductor-mac-proof-4`
  (`proof/run-real-4.md` and `proof/run-real-4/`, brought into the branch with this revision): the
  findings of D-38.
- The adr-author's revision of `ADR 0044` for D-38 (a) (task 7.20a), reviewed by the adr-reviewer
  agent before the plan's re-approval is recorded; without it rule (a)1 contradicts ADR 0022
  decision 9 and rule (a)3 `ADR 0044` decision 12.
- The owner's Mac's round 4 on `a3d7347b`, pushed as `origin/helper-conductor-mac-proof-5` at
  `5e07434c` (`proof/run-real-5.md` and `proof/run-real-5/`, brought into the branch with this
  revision): defect 18, decided by D-39; no record revision is needed for it (`ADR 0044` decision 12
  already has the tick's session drive the train as `/devkit train` does).
- The owner's Mac's round 5 on `0b889100`, pushed as `origin/helper-conductor-mac-proof-6` at
  `e560d064` (`proof/run-real-6.md` and `proof/run-real-6/`, brought into the branch with this
  revision): two items from their line to ARCHIVED with no hand step after the setup merge; defects
  16 and 18 fixed, 15b seen, 15 and 17 not exercised. `proof/real-run-summary.md` reads every claim
  of tasks 6.1 to 6.5 against the proofs of all rounds; the revision narrows those tasks to what the
  real runs proved and changes no decision of this design (D-1 to D-39 stand; D-40 records a later merge and D-41 a later runner and fixture fix), and each claim only
  unit tests prove that needs a later real run is a line of `openspec/roadmaps/coordinator.md`,
  "Round 30". Round 5's two setup findings are the recipe's (section 6c, steps 1 and 2); the product
  side of the second, a firing in another folder passing the tick hook silently, is the follow-up
  line `tick-firing-in-another-folder`.

## Open Questions

- Settled by task 6.1's round 2: a scheduled firing's hook payload holds the tag (the envelope, with
  no header); D-4 keeps both forms (decided, D-4) and D-26 reads the tag with no header.
- Whether the transcript line of a firing's first message stores its content as a string or as a
  list of text blocks: not captured in round 2; D-26 reads both, and the re-run of 6.1 copies one
  line of a tick's transcript into `proof/run-1.md`.
- The cron interval is `*/5` unless task 6.1 shows the host needs another; that would revise AC-15.
- A blocked firing's cost and the note's arrival: measured headless in task 3.6 (no stop case held)
  and on the scheduled firings of task 6.1 (`proof/p5-empty-tick.md`, "Scheduled firing": the hook ran
  on every firing, a blocked one read 0 turns, the note reached the session): settled, no stop case
  of D-1 held.
