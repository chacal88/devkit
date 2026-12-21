<!-- devkit-stage proposal result=passed attempt=2 commit=da931a55e8ceddc8e6d434ac4d160946d98f9c8d -->
# Proposal

Change: `item-sessions-other-machines` · Script: `devkit` · Date: 2026-12-21 · Owner: the project
owner · PRD / tech spec: n/a ([requirements.md](requirements.md), [decisions.md](decisions.md),
ADR [item-sessions-other-machines] ([its record](../../../docs/adr/item-sessions-other-machines.md)),
[design.md](design.md), [tasks.md](tasks.md), [release.md](release.md)).

## Why

A typed `/devkit roadmap` lists an item placed on, or claimed by, another machine as without a session
(`noSession`, reason `elsewhere`) and never starts it, because ADR 0054 decision 8 kept every item
session on the machine the run was typed on. The owner's request is that such an item gets its waiting
session on its own machine, through the run's own `machines` setting.

## Open questions for the owner

The ADR stays `proposed`, and this plan is approved, only by the owner's own typed words in this
change's session; no agent message and no delegation answers either question.

1. **Is the typed `/devkit roadmap` the go-ahead for starting an item's session on a listed machine?**
   The same typed turn would start, through the host's SSH target, a session on a machine of the
   owner's `machines` setting, which then opens its change there on its order with no typed command on
   that machine (ADR [item-sessions-other-machines] decision 3, proposed). Recommendation: **yes**. The
   setting is the owner's own list of machines a run may use (ADR 0020 decision 2), the start happens
   on the owner's typed turn as every local start does, and no second confirmation per machine is asked.
2. **Is one real remote start, order and wake run, recorded in `evidence.md` before the first review
   round, required inside this change?** The host's start on an SSH target and `SendMessage` to a
   session there are host behaviours no fake host proves (ADR [item-sessions-other-machines] decision
   10, proposed). Recommendation: **yes**, inside this change: `CLAUDE.md` asks a change that alters
   what an agent does for its real-run proof before the first review round, and ADR 0054 proved its own
   message live before review. Task group 3 of [tasks.md](tasks.md) is that run; with the other answer
   it becomes a roadmap line and group 3 is dropped by a plan revision.

3. **May this first version stop a remote item at its first owner gate or train (design.md E-1)?** The
   run's session sweeps owner lines, delegated gates and the train from its own machine's run files; a
   remote item writes them into the other machine's run file, which nobody conducts. The owner answers
   in the remote session itself (ADR 0020: "the owner answers there"). Recommendation: **yes**, the
   change stops there and the relay of gates and train for remote items becomes its own roadmap line,
   added at delivery.
4. **May the typed run open remote sessions only for items already placed or claimed on a listed
   machine (design.md E-2)?** A typed `run` places nothing today, so a fresh run makes no item remote;
   placing new items on listed machines at `run` would reverse ADR 0044 decision 10's "never places
   one". Recommendation: **yes**, only already placed or claimed items; placement stays a later line.

Attribution of earlier answers: the ten grill answers of `requirements.md` were given as "Accept all
ten", a reply in this session to the wrap-up question whose typist the session cannot prove, and by the
coordinator on the owner's delegation. Questions 1 and 2 above are kept for the owner's own words.

## What Changes

- `roadmap-loop.mjs run` classifies each queued item's place once (here, a listed machine, or none
  with a named reason). An item on a listed machine gets a `start-session` action with `target` `ssh`,
  `host` and `cwd` (the machine's folder), a prompt naming the hooks folder that machine's probe
  reports, and a waiting title naming that machine. A local item's action is unchanged.
- An item claimed by an unlisted machine, or whose claim names none, stays in `noSession`, now with the
  reason `machine-unlisted` or `machine-unnamed` and a line naming it; the reason `elsewhere` and its
  message `roadmap-no-session-elsewhere` go. A machine that does not answer, a pack missing there and a
  pack at another version are reasons of their own (`machine-silent`, `pack-missing`, `pack-version`).
- The run file's item records the machine of a remote item (`items.<id>.remote`: its host, folder and
  places). A remote item started again after its session closed gets a new order on its machine.
- `conduct` orders and wakes a remote item by its own machine's load and places and the wake that
  machine's own run file says is due, read once per turn through the machine probe. Before an order's
  message is printed, the order and the marker are written into that machine's run file through the
  probe; a write that fails prints no order and names the reason.
- The machine probe gains a read-only verb and the one write (the order), each refusing a pack that is
  missing or at another version; a remote session's turn waits until its order is there (design.md
  D-6 to D-8).
- The board says that an item of a conducted run has a session, or none, on its machine.
- `docs/openspec-flow.md` ("Other machines"), the devkit skill's roadmap part and the plugin README
  say a remote item gets its session on its machine, never one over the run's own SSH command.
- Every remote path is a no-op when the `machines` setting is unset: no SSH call, no new field.

## Non-goals

- The run's own `ssh <host> claude -p ...`, and any scheduled task on a machine (still refused).
- Placing a new item on another machine at `run` time. The typed run places no item today
  (`docs/openspec-flow.md`: "The list places no change"; only `next`'s `decide` writes `placed`); a
  remote item is one the run file records there or whose claim names a listed machine. Escalated in
  [design.md](design.md), "Escalations".
- What the run's session does on its own turns for a remote item beyond order and wake: its owner
  gates, its delegated gates and its train. Escalated in [design.md](design.md), "Escalations".
- The live proof of the failure paths of a local items run (roadmap line `items-run-live-proof`).
- Any change to `checkout`, to the places count or to the load rule.
- The `machines` setting's description in `plugin.json` (it stays true: the list still places no
  change).

## Acceptance criteria

- AC-1 `remote-item-gets-start`: with a `machines` list naming host `H` and an item placed on `H`, `run` prints a `start-session` action for that item with `target` `ssh` and `host` `H`, and the item is no longer in `noSession`.
- AC-2 `unlisted-machine-stays-without`: an item claimed by a machine that is not in the list, or whose claim names none, is still in `noSession` and the printed line names the reason.
- AC-3 `order-before-message`: the order and the marker of a remote item are written into the remote clone's run file through the machine probe before the order message is sent; a probe write that fails sends no message, keeps no order here, and the reply names the item, the machine and the reason.
- AC-4 `refusal-keeps-run`: a remote start the host refuses, an unreachable machine and a missing or different pack each list the item as without a session with their own reason and never stop the run or the other items.
- AC-5 `remote-prompt-hooks`: the remote item's prompt names the hooks folder the machine's probe reports, not this machine's.
- AC-6 `remote-title`: the waiting title of a remote item names the remote machine.
- AC-7 `own-places-and-load`: a remote item is held by its own machine's places and load and not by this machine's load.
- AC-8 `remote-liveness`: a recorded remote session counts as open by the host's answer, and as open (kept) when the run says `--live-unknown`.
- AC-9 `local-items-unchanged`: an item on this machine is started as before: no `target`, no `host`.
- AC-10 `docs-and-skill`: `docs/openspec-flow.md` ("Other machines"), the devkit skill's roadmap part and the plugin README say a remote item gets a session on its machine and never one over the run's own SSH command.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: the item sessions of a typed run start on a listed machine too; a remote
  item's order is written on its machine before its message; it is ordered and woken by its own
  machine; its prompt, title, renames and board row are its machine's; a remote item started again gets
  a new order there; the reasons an item has no session are named.

## Impact

- `plugins/openspec` (devkit-openspec): `hooks/roadmap-loop.mjs`, `hooks/run-file.mjs`,
  `hooks/machine-probe.mjs`, `hooks/change-loop.mjs` (message keys), `skills/devkit/SKILL.md`,
  `README.md`, tests (`roadmap-loop-sessions.test.mjs`, `roadmap-loop-upfront-check.test.mjs`, the
  fixtures module `roadmap-loop-upfront-fixtures.mjs`, the new `roadmap-loop-remote-items.test.mjs`).
- Repository: `scripts/test-map.json` (the new test file), `docs/openspec-flow.md`, the ADR.
- No other pack, no CI file, no manifest is edited; `release.md` carries the release.

## Exit criteria

`node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` at each phase gate;
`node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`, `claude plugin validate .`,
`python3 scripts/gen-catalog.py --check` and
`openspec validate item-sessions-other-machines --type change --strict` at the evidence gate; the real
run of task group 3 in `evidence.md` before the first review round (open question 2).

## Decisions cited

ADR [item-sessions-other-machines] (proposed; supersedes ADR 0054 decision 8; amends ADR 0044
decision 10, ADR 0020 decision 4 and ADR 0059 decision 5), ADR 0054 decisions 1 to 7 and 9, ADR 0044
decision 7, ADR 0020 decisions 1 to 3, ADR 0059 decisions 4, 5 and 10, ADR 0034 decision 3 (the
number at the merge), ADR 0036 and ADR 0037 decision 5 (the gates).

## Open decisions inherited

The two open questions above (ADR [item-sessions-other-machines] decisions 3 and 10, proposed), and
the two escalations of [design.md](design.md). No other change under way touches the requirements this
delta modifies (searched in `openspec/changes/*/specs/` at the base).
