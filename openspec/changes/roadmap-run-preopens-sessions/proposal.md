<!-- devkit-stage proposal result=passed attempt=1 commit=ad0204d49ed38db01e74b0a051afbd0b806ca22b -->
# Proposal

Change: `roadmap-run-preopens-sessions` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: `requirements.md`, `decisions.md`, `release.md`). Base: the branch was cut from
`ad0204d4` (train 53 on `main`). The record is `docs/adr/roadmap-run-preopens-sessions.md`, cited
`ADR [roadmap-run-preopens-sessions]`, the adr-author's draft that `decisions.md` lists, status
`proposed` until the owner's plan approval; the delivery numbers it at the merge (`release.md`, ADR
0034), and no task numbers it, bumps a version, writes a `CHANGELOG.md` line, moves a CI pin or edits
the `ADRs:` list of `openspec/config.yaml`.

**Files, for the order with siblings.** Code: `plugins/openspec/hooks/run-file.mjs`,
`plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/guard.mjs`,
`plugins/openspec/hooks/change-loop.mjs` (the message table, `OUTLIVES`, `runFactsOf`). Skill:
`plugins/openspec/skills/devkit/SKILL.md`. Tests: `roadmap-loop-conductor.test.mjs`,
`roadmap-loop-followups.test.mjs`, `roadmap-loop.test.mjs`, `guard.test.mjs`, a new
`roadmap-loop-sessions.test.mjs`, and `scripts/test-map.json`. Documents: `docs/openspec-flow.md` (the
roadmap section and the train clause of its hook table), `docs/roles.md` (the roadmap-coordinator entry), `plugins/openspec/README.md` (the
`roadmap-loop.mjs` row), a Note in `docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md` and
the Purpose of `openspec/specs/roadmap-conductor/spec.md`. The sibling `coordination-cleanup` edits
coordination files and documents now: where its tasks name one of these files, the coordinator states
the order at plan approval (`design.md`, D-17). `docs/coordination-design.md`, `tick-gate.mjs`,
`hooks.json` and `train-loop.mjs` are not edited.

## Why

The owner asked that typing the roadmap opens every session at once and leaves each waiting for the
order to run (`requirements.md`, Request). Under ADR 0044 a run is one scheduled task whose ticks drive
the changes from sessions the sidebar does not show as changes; the owner answered `4 aceito` to
replacing that model (ADR [roadmap-run-preopens-sessions], Owner's words and Coordinator's reading).

## What Changes

- **One typed turn starts every session.** `/devkit roadmap [<name>] [round <k>] [<n>]` starts, on
  that typed turn, one session of the project per pending, unticked, unarchived item of the chosen
  roadmap and round (an item whose `after:` is not archived included), through the host's
  `mcp__ccd_session__start_session`, and records each session in the run file. An item the host
  refuses, and an item another machine holds, is listed as without a session. **BREAKING** for a
  typed run: it creates no scheduled task, installs no tick and prints no `install-task` action; the
  `--after task=...` reports are no longer read.
- **A started session waits.** Its first message names the item and a marker; on each turn it runs one
  read-only call that prints one waiting line until its order is in the run file. It opens no change
  and creates no worktree, branch, change folder, claim or file, and asks nothing.
- **The run's session orders, once, by message.** On each of its turns (the owner's typed turns, an item
  session's end-of-turn report, the end of its owner-list watch) the run's session runs one call that
  sweeps the run, hands a delegated gate to record, dispatches the train when a change has boarded,
  and records an order for each item that is ready by the tick's rules (`after:` archived, a place
  free by the tick's count of live claims, an order not yet taken up counted as the claim it becomes,
  the load below its limit, the train first); then it sends that session one message with
  `SendMessage`. An item is ordered at most once; every later message is a wake-up. A message carries
  no decision and no owner's answer. When only the machine's load holds a ready item, the run's
  session says so to the owner, with the load and the limit, since nothing wakes it on a timer.
- **An ordered session drives its change.** On its order the session claims its item and drives it as a
  tick's session does (the branch and delivered-item checks, `change-loop.mjs open`, every stage one
  level below, the review round on its Agent path), with the owner's typed `/devkit roadmap` as its
  go-ahead. The `devkit` skill keeps `disable-model-invocation: true`.
- **The locks know an item's session** by its first message and the claim its marker earned: it never
  asks the owner, never writes a gate file, and its stop is judged as a tick's.
- **Typed again**, the command starts sessions only for the items that have none (never started,
  refused, closed, or added to the roadmap since), never a second one for an item with a live session.
- The tick's code, its prompt hook and the task fields stay in the packs, unused by a typed run, until
  a later roadmap line deletes them (ADR [roadmap-run-preopens-sessions] decision 10).

Non-goals (`requirements.md`, Out of scope): the CompozyOS driver, the lone `/devkit change`, the
train's own behaviour, sessions on other machines (a roadmap line in the retro), deleting the tick
code, and any edit of `CLAUDE.md`. The review round's Workflow path inside an item's session is not
built here (`design.md`, D-12).

## Acceptance criteria

- AC-1: `typed-turn-opens-all`: one typed `/devkit roadmap [<name>] [round <k>]` turn starts one session per pending, unticked, unarchived item of the chosen roadmap and round (an item whose `after:` is not archived included), records each session in the run file, and lists an item the host refused as without a session.
- AC-2: `waiting-does-nothing`: before its order a started session prints one waiting line and creates no worktree, branch, change folder, claim or file, and asks no question.
- AC-3: `order-by-message`: the run's session sends an item's session its order by message only when the item is ready by the readiness the tick uses today (`after:` archived, a place free, load below the limit, train rules); no item is ordered twice.
- AC-4: `order-opens-change`: on its order a session opens its change with `change-loop.mjs open` and no typed command; the `devkit` skill stays not invocable by the model.
- AC-5: `gates-by-file`: an ordered session calls no AskUserQuestion; each owner gate reaches the run's session as an owner line and its decision travels by file; a message carries only an order or a wake-up.
- AC-6: `retype-fills-gaps`: typing the command again starts sessions only for the items that have none, never a second one for an item with a live session.
- AC-7: `no-scheduled-task`: the typed run of a Claude Code project creates no scheduled task.
- AC-8: `adr-recorded`: a new ADR with status `proposed` supersedes the decisions of ADR 0044 this change reverses (named one by one), states that the typed command is the go-ahead of the opened sessions, and records the owner's `4 aceito` and the coordinator's reading apart.
- AC-9: `local-sessions-only`: the sessions are started on the machine the command was typed on; an item placed on another machine is listed as without a session and never started over SSH.
- AC-10: `live-run-proof`: a real run on the host with at least two pending items shows both sessions started and waiting, then one ordered session opening its change, recorded as text in `evidence.md`.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `roadmap-conductor`: the typed command starts one waiting session per item instead of installing a
  scheduled task; the run's session orders each item once, by message, when it is ready, and does the
  sweep and the train on its own turns; an item's session drives its change on its order; typed again
  it fills only the gaps. The requirements that assumed every typed run records a scheduled task are
  removed ("One typed command installs one scheduled task", "The run ends and its task is blocked",
  "The run's scheduled task is the id the app gave") or modified ("A boarded change gets its train
  dispatched", "The task fires every five minutes and a tick sweeps the run", and "The tick's session
  that holds the train's claim opens the train's pull request", which now names the run's typed
  session holding the claim beside the tick's and refuses an item's session); a run's end and a task
  an earlier run left get their own requirements.
- `coordination-locks`: an item's session is a roadmap run known from its first message; it never asks
  the owner and stops as a tick's session does; the run's typed session holding the train's claim stops
  as a tick's session holding it does. "The roadmap coordinator does not end its turn while work is
  ready", "A conducted run's sessions stop as its ticks need" and "In a roadmap run a hand-off names its
  change" are modified so that a run recording item sessions is judged as a conducted run.
- `roadmap-coordination`: "The number can change during a run", "Stopping a run lets each stage end"
  and "The end of a run cleans up after itself" are modified for a run that records item sessions and
  no scheduled task.

## Impact

- `devkit-openspec`: `run-file.mjs` (three run-file fields, the conducted predicate, the order and
  wake-up rules), `roadmap-loop.mjs` (`run` changed; `started`, `item-turn`, `conduct` and `lost` added;
  the locks and the readers of the run's conducted state), `guard.mjs` (the item session's first
  message, the ask lock, the writer and refusal rules, `conductedOf`), `change-loop.mjs` (nine message
  keys in both languages, `OUTLIVES`, `runFactsOf`), the `devkit` skill. Minor release.
- Host tools the skill names: `mcp__ccd_session__start_session`, `SendMessage`,
  `mcp__ccd_session_mgmt__list_sessions` (the run's family only), `mcp__ccd_session_mgmt__get_session`
  (their exact fields in `design.md`, Context; the probe of task 1.0, `proof/probe.txt`). The product
  scripts call none of them. A probe on the host (task 1.0) checks, before any code, that a started
  session takes a turn on a message and that the starting session takes one at the started session's
  end; the live run (task 2.6), made once the locks and the readers were in, is partial: it shows
  both sessions started and waiting, the order to `p1` by message and `p1` opening its change, and
  stopped at `p1`'s plan stage on a host limit (`proof/live-run.txt`; Deferred live proof below).
- Documents: the flow page's roadmap section and its hook table's train clause, the roles page, the pack README, a Note on ADR 0013.
- Dependencies: ADR [roadmap-run-preopens-sessions] (this change's record, `decisions.md`); ADR 0044's
  kept decisions (5, 9, 11 and the kept parts of the others); ADR 0039 (one run file per roadmap).
- Exit criteria: `openspec validate roadmap-run-preopens-sessions --type change --strict`;
  `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` at phases 1 and 2
  (tasks 1.10 and 2.8);
  `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` at the evidence gate;
  `python3 scripts/gen-catalog.py --check`; `claude plugin validate .`; the train-head row
  (`devkit.delivery.train_head`, ADR 0046) since the change adds a decision record.
- Decisions cited: ADR [roadmap-run-preopens-sessions]; ADR 0044; ADR 0008 decision 5; ADR 0011
  decision 2; ADR 0013; ADR 0014 decisions 2 and 4; ADR 0020; ADR 0022 decision 4; ADR 0023 decision 4;
  ADR 0034; ADR 0039; ADR 0046. Open decisions inherited: the four points the ADR leaves to the plan and
  the live run (`design.md`, D-3, D-6, D-10, D-12); none is in an open-decisions log (the repository
  keeps none).

## Deferred live proof

The live run of task 2.6 (`proof/live-run.txt`) is partial: it stopped at `p1`'s plan stage because
the app did not read the agents of a project plugin from a directory marketplace, installed after the
app started and still not read after the app restarted (a fresh probe session confirmed it), a host
limit. The end of `p1`, the order to `p2`, the `get_session` row and the failure paths (a) a start the
host refuses on a turn the owner did not type and (b) a closed session, `lost`, and the second typed
command starting a session for that item only (AC-6) are not proven on the host before the merge; the
first real run of `/devkit roadmap` after the merge proves them (`tasks.md`, Workflow follow-up;
`design.md`, D-16). This deferral is the owner's decision, made through his typed delegation of plan
approvals to the coordinator,
`REVISE SUAS ORDEM INICIAIS, QUAL É O SEU PAPEL AQUI E FACA ELE, NAO ME PESSA APROVACOES IMBECIES!`,
relayed by the coordinator (a delegated gate, as ADR 0044 decision 6 allows). Until that run the unit
tests T-8 to T-16, T-18, T-19 and T-24 (`design.md`) carry those rules here.

## Kept tests the change replaces

The kept tests the work changed beyond the rows of `design.md` D-15, found mechanically from the
branch's diff of the test files. Each keeps its new invariant with the same strength, and no test was
deleted without a substitute.

- `plugins/openspec/hooks/roadmap-named.test.mjs`, AC-14 ("a default run prints, returns and writes
  what it did before this change"). Invariant: the default `run` output is unchanged, it ends no
  scheduled task, and the run file records one waiting session per item on the typed turn (`items`
  checked apart). Layer: the `run` verb of `roadmap-loop.mjs`, fast suite.
- `plugins/openspec/hooks/roadmap-named.test.mjs`, AC-4 ("alpha stop with both runs under way leaves
  roadmap-run.json byte for byte"). Invariant: the alpha stop of a typed run leaves the default run's
  file byte for byte; alpha, which records item sessions, ends at once as a conducted run with no live
  claim. Layer: the `run` verb of `roadmap-loop.mjs`, fast suite.
- `plugins/openspec/hooks/roadmap-loop.test.mjs`, "roadmap-loop status: nothing written". Invariant:
  `status` writes nothing, unchanged; its board row is now `Under way` because a typed run records
  items and the board reads it as conducted (D-9). Layer: the board of `roadmap-loop.mjs`, fast suite.
- `plugins/openspec/hooks/roadmap-loop.test.mjs`, "roadmap-loop run: U4 the same session keeps what
  is under way and changes the number". Invariant: a run decides nothing; its actions are now one
  `start-session` per item in place of `install-task` (D-2). Layer: the `run` verb of
  `roadmap-loop.mjs`, fast suite.
- `plugins/openspec/hooks/test-suite.test.mjs`, "test-map-hub-links AC-3" (the map links
  `change-loop.mjs` to exactly its kept readers, now with `roadmap-loop-sessions`) and "fast-suite
  AC-8" (each hook script's direct entry: `roadmap-loop-sessions` under `roadmap-loop.mjs`, and
  `run-file.mjs` moved from `NO_DIRECT` to a direct entry naming `roadmap-loop-conductor` and
  `roadmap-loop-sessions`). Layer: the selection of `scripts/test-map.json`, fast suite.
