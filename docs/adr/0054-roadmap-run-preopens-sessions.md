# ADR 0054: A typed roadmap run starts one waiting session per pending item at once and orders each by message when it is ready, with no scheduled task

- Status: accepted
- Amended by ADR [session-titles-show-stage] (session-titles-show-stage.md)
- Accepted by: the owner, on 2026-12-06, with his own typed words `Aprovo o plano e aceito o ADR`, typed in the change's own session (session id 158c321f-afca-4c1b-aa27-91671a0ba259); the later re-approvals of the plan were delegated and accept no record (ADR 0052)
- Date: 2026-12-06
- Change: roadmap-run-preopens-sessions
- Number: 0054, given by the delivery train at the join of change roadmap-run-preopens-sessions,
  in commit 0b8ad7e3 (2026-12-06)
- Owner's words: to the two questions of `requirements.md` that touch ADR 0044 (question 2, whether
  the request replaces the scheduled-task model or adds a second mode; question 6, whether the typed
  `/devkit roadmap` is the go-ahead for each opened session to run `change-loop.mjs open` on its
  order, in any project), the owner answered `4 aceito`.
- Coordinator's reading (not the owner's words): on both questions the owner chose option 1: the
  typed run replaces the scheduled-task model, with a new record that supersedes the parts of ADR 0044
  it reverses (question 2); and the typed `/devkit roadmap` is that go-ahead, written in this record
  (question 6). The other eight answers of the grill are the coordinator's, on the owner's delegation.
- Relies on: ADR 0010 (0010-openspec-as-the-harness.md), decision 8, the owner's gates; ADR 0011
  (0011-the-change-coordinator-is-the-owners-session.md), decision 2, what counts as a run under way;
  ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 1, the state derived in one
  place; ADR 0020 (0020-a-change-can-run-on-another-machine.md), decision 1, the claim on GitHub;
  ADR 0034 (0034-release-at-merge.md), decision 3; ADR 0039 (0039-multi-roadmaps.md), one run file
  and one lock per roadmap
- Supersedes in part: ADR 0044 (0044-helper-conductor.md). The record reverses decisions 1 and 2 as
  a whole for a typed run, plus one named part each of decisions 3, 4, 6, 7, 8, 10, 12 and 13, as
  decision 9 below states. ADR 0044's decisions 5, 9 and 11, and every part of the others that
  decision 9 does not name, stay as ADR 0044 states them. ADR 0044's text is not edited.
- Amends:
  - ADR 0006 (0006-phases-as-child-sessions.md), decision 3, "schedules nothing": ADR 0044's
    amendment (a roadmap run holds one scheduled task) ends; a roadmap run schedules nothing again.
  - ADR 0008 (0008-reviews-as-a-workflow.md), decision 5: ADR 0044's amendment for a tick's session
    is carried to an item's session, which the owner's typed turn started (decision 5 below).
  - ADR 0011 (0011-the-change-coordinator-is-the-owners-session.md), decision 2: an item's session
    counts as a run under way from its order (decision 6 below), in place of ADR 0044's tick envelope.
  - ADR 0013 (0013-the-roadmap-coordinator-is-the-owners-session.md), decisions 1 to 3, as ADR 0044
    amended them: the item's session, not a tick's, hands each stage of its change to an agent, one
    level of subagents.
  - ADR 0014 (0014-each-roadmap-change-runs-in-a-session-of-its-own.md), decisions 1, 2 and 4, which
    ADR 0044 had emptied: each item of a run again runs in a session of its own, started on the
    owner's typed turn, with the changes this record states (decisions 1, 3 and 6). Decision 3 (the
    session's title icons) and ADR 0017 decision 4 stay as ADR 0044 left them.
  - ADR 0020 (0020-a-change-can-run-on-another-machine.md), decision 5's message that wakes a wait,
    for the sessions of this machine (decision 4 below); decision 4, a session started over SSH,
    stays refused (decision 8 below).
  - ADR 0022 (0022-reviewed-changes-leave-on-a-delivery-train.md), decision 4: ADR 0044's amendment
    (a tick, a scheduled firing, dispatches the train) ends; "with no timer and no cron" and "in a
    roadmap run the coordinating session sends it" hold again (decision 7 below).
  - ADR 0023 (0023-the-model-is-chosen-by-stage.md), decision 4: it applies to an item's session as
    it applied to a change session; ADR 0044's amendment for the tick's session ends.

## Context

Note (session-titles-show-stage, 2026-12-12): ADR [session-titles-show-stage] (session-titles-show-stage.md) amends decision 7: the run's session's turns also print a `rename` for each idle item session whose title moved, and the start of an item's session gives the waiting title in place of `devkit: <id>`; an item's session sets its own title again. The other decisions are unchanged.

ADR 0044 replaced ADR 0021's change sessions with one scheduled task of the project whose ticks each
drive one change from their own session. Its Context gives the reasons ADR 0021 broke on the owner's
first real `/devkit roadmap 4` (2026-11-27): the host refuses a session start on any turn the owner
did not type; the start ticket re-minted at every `next`, so the entry guard refused the opened
sessions as `ticket-unknown`; with the places full the stop guard kept demanding one more opening; a
declared owner-decision end stayed stuck until the command was typed again; and on 2026-11-28 eleven
child sessions each asked the owner questions in boxes the coordinating session could neither answer
nor close.

The owner now asks for the other shape (`requirements.md`, Request): running the roadmap opens every
session at once and leaves each waiting for the order to run. The changes stay visible as sessions,
the visibility ADR 0014 was built for and ADR 0044 gave up (its Negative consequence). The owner
answered `4 aceito` to the two questions on ADR 0044; the coordinator reads that as replacing the
scheduled-task model and as the typed command being each opened session's go-ahead.

Each of ADR 0021's failures has an answer here that does not need a scheduled task:

- the host refuses a start on a turn nobody typed: every session is started on the one typed turn,
  before any of them is needed, and none is started on any other turn;
- the ticket re-minted at every `next`: there is no ticket and no entry skill; the session opens its
  change with `change-loop.mjs open` on its order, as a tick's session does under ADR 0044;
- the stop guard demanding one more opening with the places full: the run's session opens nothing
  after the typed turn, so no stop is refused for an opening it cannot make;
- the question boxes: an item's session asks nothing; a gate is an owner line in the run's session
  and its decision travels by file, as ADR 0044 decisions 5 to 7 already say.

The host tools are `mcp__ccd_session__start_session` (starts a session of the project, only on the
owner's typed turn) and `SendMessage` (a message to a session id). ADR 0021 rejected "a message from
the coordinating session as the go-ahead" because only the owner's own message is a go-ahead
(ADR 0011); here the message is no go-ahead: the owner's typed `/devkit roadmap` is, and the message
only says when.

## Decision

1. **One typed command starts every session.** `/devkit roadmap [<name>] [round <k>]`, typed once,
   starts on that turn one session of the project per pending, unticked, unarchived item of the
   chosen roadmap and round, an item whose `after:` is not archived included, with no limit of its
   own. It records each item's session id in that roadmap's run file. An item the host refuses is
   listed as without a session. The run creates no scheduled task, installs no tick and has no
   fallback to one. Typed again, it starts sessions only for the items that have none (never yet
   started, refused, dead, or added to the roadmap since), never a second one for an item with a live
   session.
2. **A session waits for its order and does nothing before it.** Until its order an item's session
   prints one waiting line and ends its turn: it opens no change and creates no worktree, branch,
   change folder, claim or file, and asks nothing.
3. **The typed command is the go-ahead; the message is only the order.** The owner's typed
   `/devkit roadmap` is the go-ahead for each session it started to open its item's change with
   `node plugins/openspec/hooks/change-loop.mjs open` on its order, with no typed command, in any
   project. The `devkit` skill keeps `disable-model-invocation: true`, and no entry skill or ticket is
   added. No message is a go-ahead or an owner's answer.
4. **The run's session orders by message, once, when the item is ready.** The session the run was
   typed in sends an item's session its order by `SendMessage`, by itself, only when the item is ready
   by the readiness ADR 0044's tick uses: its `after:` items archived, a place free (ADR 0044
   decisions 9 and 13), the machine's load below its limit, and the train's rules. The order is
   recorded in the run file before it is sent, and an item is ordered at most once. Every later
   message to an item's session is a wake-up: it carries no decision, only that the session reads its
   files again.
5. **An ordered session drives its own change to the end.** On its order the session does what a
   tick's drive did under ADR 0044 decision 3, for its one item and in its one session: the check for
   a branch of the same id and for an item already delivered, `open`, then the change's loop in the
   change's worktree, handing each stage to its role as an agent one level below, the review bench
   as ADR 0008's Workflow where the host runs it in that session, else on ADR 0008 decision 5's
   Agent path (which of the two the host allows there is for the live run to show).
   At a wait (GitHub, a place, a dependency, an owner gate) it records the state in the change's
   files and ends its turn; a wake-up or its own background wait resumes it from the files. The
   implementer never approves its own work, and every delivery passes `review-change`.
6. **The locks hold an item's session.** For the locks of ADR 0011 and ADR 0013 an item's session is
   a run under way from its order: the started form the run wrote, carrying the run's marker for
   that item, counts as the run's command, as ADR 0014 decision 4 had it. The plan names the marker
   and how the lock reads it.
7. **The run's session does the tick's other work on its own turns.** On each of its turns (the
   owner's typed turns and the end-of-turn reports of the item sessions that return to it) the run's
   session sweeps what ADR 0044 decision 3's sweep did (holds ended, requests whose gate the standing
   answers delegate), shows the `waits-for-owner` lines, records the owner's typed answers in the
   change's files and wakes the item's session, and dispatches the train when a change has boarded,
   as ADR 0022 decision 4 says for a roadmap run, with ADR 0044 decision 12's rules for the train's
   claim and its direct merge unchanged. Nothing runs on a timer.
8. **Sessions are started only on this machine.** The sessions are started on the machine the command
   was typed on. An item claimed or placed on another machine is listed as without a session and is
   never started over SSH. Starting sessions on other machines is a later roadmap line.
9. **What of ADR 0044 this record reverses, one by one, and what stays.**
   - Decision 1 (one scheduled task, its tick prompt, its five-minute cron, the owner's click to
     delete it, no fallback to change sessions, `tick` as a reserved name for that purpose):
     reversed as a whole by decision 1 above.
   - Decision 2 (the `UserPromptSubmit` hook that refuses an empty tick, and the locks detecting a
     tick's session by its envelope): reversed; the typed run installs nothing that fires, and the
     locks detect an item's session as decision 6 says. The hook's code, and ADR 0044's amendment of
     ADR 0004 for it, stay until the later roadmap line that deletes the tick code.
   - Decision 3: reversed are "a tick claims one item and conducts it from its own session", "no
     session started and no ticket" (sessions are started, still no ticket), the claim with its
     heartbeat and staleness as the guard between drives (an item has one session, recorded in the
     run file), and the sweep by a tick (decision 7 above). Kept: the drive through `change-loop.mjs`
     in the change's worktree, each stage one level below, no agent helper between, the branch and
     delivered-item checks before `open`, a planner's escalation resumed by a plain `next`.
   - Decision 4: reversed is "a helper killed mid-stage leaves a stale claim the next tick takes
     over": a dead session leaves its item without a session, and typing the command again starts one
     that goes on from the files. Kept: the state lives in the files; the stage agent's failure paths.
   - Decision 5: kept, a "helper" read as an item's session: it never calls AskUserQuestion and never
     starts a session.
   - Decision 6: reversed is the tick's sweep as a writer of a gate file: only the run's session
     writes one, doing the sweep on its own turns. Kept: the rest of ADR 0044 decision 6, the retro
     proposals now being written by the item's session that drives the change, as they were by the
     tick that held its claim.
   - Decision 7: kept (a decision travels by file; the one owner place; the phone push), with one
     reversal: "no change gets a session of its own"; still no box and no question per change. A
     message carries only the order or a wake-up (decision 4 above).
   - Decision 8: reversed is "the change sessions go" for the sessions themselves; the start
     tickets, the `devkit-session` entry skill and its entry guard, the session cron and
     `session-next`/`session-wait` stay gone. The run file gains each item's session and its order,
     and no longer records a task for a typed run; the plan names the fields. Kept: those removals
     of ADR 0044's decision 8.
   - Decision 9 (places, `after:`, the triage in every grill, renumbering where no release file):
     kept.
   - Decision 10: reversed are "the owner types `/devkit roadmap` on each machine that can hold a
     task" and the takeover of another machine's change by a tick; replaced by decision 8 above.
     Kept: no work started on another machine over SSH; a change claimed elsewhere takes no place.
   - Decision 11 (CompozyOS untouched): kept.
   - Decision 12: reversed is "the next tick dispatches the train", with ADR 0044's amendment of
     ADR 0022 decision 4 (a train dispatched by a scheduled firing); the run's session dispatches it
     (decision 7 above). Kept: one train at a time, the idle train claim's 15 minutes, the direct
     merge of a `CLEAN` train pull request within its bounds, the train's claim in the default run
     file.
   - Decision 13: reversed is the tick's session as the session that carries the cap in each stage
     agent's brief and runs the live-documents tests of an `openspec/`-only pull request: the item's
     session does both. Kept: one whole suite at a time, the train first, the gates' cap, no other
     test run while a train departs, the `openspec/`-only rule, places as capacity.
10. **The tick's leftover code is not deleted here.** The tick verb, its hook and the task fields the
    typed run no longer uses are deleted by a later roadmap line; until then the typed run never
    reaches them.

## Consequences

- Positive: each change of a run shows as its own session again, as ADR 0014 wanted; one typed
  command starts every session, so no start is ever asked on a turn the host refuses; no scheduled
  task outlives the run and no owner click is needed to delete one; no ticket or entry skill exists to
  go stale; owner gates stay in one place and travel by file, as under ADR 0044.
- Negative: nothing periodic wakes the run's session; an order waits for its next turn, which is the
  owner's typed turn or an item session's end-of-turn report (Mitigated: every item session's turn
  ends with a report that returns to the run's session, and waits on GitHub run as background waits
  in the item's own session; the live run proves an order given on a report's turn; the review
  trigger names a stalled run). A session started at the run's start may wait hours or days for its
  order (Accepted: it ends its turn after one line and holds nothing; a dead one is restarted by
  typing the command again). Many sessions show at once in the sidebar (Accepted: the owner asked for
  it). The go-ahead for a session that opens its change with no typed command is the owner's earlier
  typed run, not a typed command in that session (Mitigated: the order is recorded in the run file
  before it is sent, the lock reads the run's marker, and the `devkit` skill stays not invocable by
  the model). Messages are a host behaviour the plan relies on and must prove live: a message from
  another machine was never read in the run of 2026-11-28 (Mitigated: only sessions of this machine
  are messaged, the message carries no decision, and the order is in the run file, so a lost message
  loses no decision; the live run in `evidence.md` shows an order reaching a waiting session). Items
  on other machines get no session in this change (Accepted: a roadmap line follows). The tick's
  unused code stays in the packs until its own roadmap line.

### Review trigger

An item's session is found opening a change before its order, creating a file, branch, worktree or
claim while it waits, or asking the owner a question; an item is ordered twice or two sessions are
found on one item; an order is found sent while the item's `after:`, place, load or train rule said
not ready; a decision or an owner's answer is found carried by a message; a typed run is found
creating a scheduled task or starting a session on another machine or over SSH; the host stops
delivering `SendMessage` to a waiting session, or starts refusing `start_session` on the owner's typed
turn; a run is found with a ready item and no order across two of the run session's turns; a session
is found starting on a turn the owner did not type.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep ADR 0044's scheduled task (no change) | Already built and proven; ticks wake the run without the owner | The changes do not show as sessions; the owner asked for sessions opened at once and left waiting (`requirements.md`, Request) | low |
| Sessions as a second mode beside the scheduled task | Both shapes kept | Two paths to keep, the reason ADR 0044 refused a fallback; the owner's `4 aceito` read as option 1 chose replacement | medium |
| ADR 0021 again: a ticket and an entry skill run the change from the session's first turn | The session needs no order | The ticket re-minting and the entry guard broke the first real run; the session would plan and build before its `after:` and place allow | low |
| Each session waits for its turn by polling its files (ADR 0021 decision 2's background wait) | No message needed | A sleeping process per session; ADR 0021 left about 30 stale wait loops; the run's session already knows when an item is ready | low |
| Start each session only when its item is ready (ADR 0014 decision 2) | No waiting sessions | The start happens on a turn the owner did not type, which the host refuses: the failure of 2026-11-27 | low |
| A message from the run's session as the go-ahead in each session (rejected by ADR 0021, ADR 0011) | No earlier go-ahead needed | A message is never the owner's go-ahead; here the typed run is the go-ahead and the message only the order | low |
| A decision or an owner's answer sent by message to the item's session | No file to write | A message from another machine was never read on 2026-11-28 (ADR 0044 field fact 3); ADR 0044 decision 7 keeps decisions in files | low |
| An item's session asks the owner its gates with AskUserQuestion | No owner line in the run's session | One box per change, the failure the owner reported on 2026-11-28 | low |
| A session cron in the run's session to give orders on time (ADR 0021 decision 4) | Orders do not wait for a turn | A schedule again, which the requirements' AC-7 excludes; each firing a model turn; it expires after 7 days | low |
| Start sessions on other machines over SSH | One command for every machine | ADR 0044 decision 10 refuses work started over SSH, and the host's session start there is unproven; out of scope | medium |
