<!-- devkit-stage proposal result=passed attempt=10 commit=48b2fd14ebf409b917cf97508bb4b4345f845c16 -->
# Proposal

Change: `item-sessions-other-machines` · Script: `devkit` · Date: 2026-12-21 · Owner: the project
owner · PRD / tech spec: n/a ([requirements.md](requirements.md), [decisions.md](decisions.md),
ADR [item-sessions-other-machines] ([its record](../../../docs/adr/item-sessions-other-machines.md)),
ADR [item-sessions-other-machines-remote-proof]
([its record](../../../docs/adr/item-sessions-other-machines-remote-proof.md)),
ADR [item-sessions-other-machines-remote-controls]
([its record](../../../docs/adr/item-sessions-other-machines-remote-controls.md)), [design.md](design.md),
[tasks.md](tasks.md), [release.md](release.md)). Revised on 2026-12-24 for the second record, on the
branch at `b2771f0f` (`origin/main` merged), on 2026-12-28 for review round 1 and the third record, at
`8c1bb365`, on 2026-12-29 to match the fixes of `d56dcbbe`, and again on 2026-12-29 at `dcc7c29d` for two
defects, a lost answer and a hidden error ([design.md](design.md) D-20 and D-21).

## Why

A typed `/devkit roadmap` lists an item placed on, or claimed by, another machine as without a session
(`noSession`, reason `elsewhere`) and never starts it, because ADR 0054 decision 8 kept every item
session on the machine the run was typed on. The owner's request is that such an item gets its waiting
session on its own machine, through the run's own `machines` setting.

## Open questions for the owner

Questions 1 to 5 are answered; question 6 is open. The owner accepted ADR [item-sessions-other-machines] on 2026-12-21
(`Aprovo o plano e aceito o ADR`), approved the plan as it stood on 2026-12-28 (`Aprovo o plano revisado,
aceito o ADR da prova só com testes e sim para as perguntas 3 e 4`) and, on 2026-12-29, approved the plan
of the round 1 fixes and accepted ADR [item-sessions-other-machines-remote-controls] (`approval.md`:
`Aprovo o plano da correção e aceito o ADR do stop e start anyway remotos`), then the edits that match the
fixes of `d56dcbbe`. On 2026-12-29 the owner authorized the two fixes of phase 6 and a third review round after
them (`Autorizo corrigir D1 e D2 neste PR e a terceira rodada depois disso`). Those words do not approve this
revision of the plan or accept a record: only the owner's own typed words on them do.

1. **Is the typed `/devkit roadmap` the go-ahead for starting an item's session on a listed machine?**
   The same typed turn would start, through the host's SSH target, a session on a machine of the
   owner's `machines` setting, which then opens its change there on its order with no typed command on
   that machine (ADR [item-sessions-other-machines] decision 3). Recommendation: **yes**. The
   setting is the owner's own list of machines a run may use (ADR 0020 decision 2), the start happens
   on the owner's typed turn as every local start does, and no second confirmation per machine is asked.
   **Settled by the acceptance, as decision 3 states it**: the owner accepted the record whose decision 3
   makes the typed run the go-ahead, and whose text says the plan approval answers this question. The
   owner's words name the plan and the record, not this question by itself.
2. **Is one real remote start, order and wake run, recorded in `evidence.md` before the first review
   round, required inside this change?** The host's start on an SSH target and `SendMessage` to a
   session there are host behaviours no fake host proves (ADR [item-sessions-other-machines] decision
   10). The first plan recommended **yes**, citing the real-run rule of `CLAUDE.md`, and the acceptance
   of 2026-12-21 took decision 10 as written.
   **Answered, not as recommended**: offered the path that goes to review on the tests only, without
   the two to three hour real run, the owner typed `Caminho curto` on 2026-12-24 in another session,
   and that session relayed it to this one. ADR [item-sessions-other-machines-remote-proof] (accepted on
   2026-12-28) records the answer and amends decision 10 of the accepted record, which is not edited: no real run
   inside this change, none of the cases R-A to R-K (decision 1); five host and system calls, H-1 to H-5
   of [design.md](design.md), ship unproven, and the pull request body says so (decision 2); the whole
   real run becomes the roadmap line
   `item-sessions-other-machines-live-proof` in `openspec/roadmaps/coordinator.md`, written before the
   change is delivered (decision 4, task 4.4). This revision removed the real run's tasks and names,
   beside each case, the fake-host tests that cover it ([design.md](design.md), "The real-run cases and
   their fake-host proof"), with the seven tests the cases and the order of the records in D-1 were missing (task group 3).

3. **May this first version stop a remote item at its first owner gate or train (design.md E-1)?** The
   run's session sweeps owner lines, delegated gates and the train from its own machine's run files; a
   remote item writes them into the other machine's run file, which nobody conducts. The owner answers
   in the remote session itself (ADR 0020: "the owner answers there"). Recommendation: **yes**, the
   change stops there and the relay of gates and train for remote items becomes its own roadmap line.
   **Answered yes** by the owner on 2026-12-28; recorded in decision 5 of ADR
   [item-sessions-other-machines-remote-controls], stated in the delta, followed up by the line
   `remote-item-gates-relay`.
4. **May the typed run open remote sessions only for items already placed or claimed on a listed
   machine (design.md E-2)?** A typed `run` places nothing today, so a fresh run makes no item remote;
   placing new items on listed machines at `run` would reverse ADR 0044 decision 10's "never places
   one". Recommendation: **yes**, only already placed or claimed items; placement stays a later line.
   **Answered yes** by the owner on 2026-12-28; the line is `remote-item-placement-at-run`.
5. **Do the run's stop and start anyway reach a listed machine through the probe?** Recommendation:
   **yes**, as decisions 1 to 4 of the third record say: two
   more writes there, only on the owner's own typed message, never an answer or a gate decision. A machine
   that cannot be told to stop is named and keeps the run stopping. Both writes ship with no real run, as
   its decision 6 says, and the live-proof line gains their cases.
   **Answered yes** by the owner on 2026-12-29, by accepting the third record.
6. **Is a write whose answer is lost read as unknown, with the order kept and asked about, and may a start
   anyway that arrived this way go on ([design.md](design.md) D-20, E-3)?** Decision 4 of the third record says
   that the items of a machine that does not answer "stay held". Recommendation: **yes**, as
   ADR [item-sessions-other-machines-lost-reply]
   ([its record](../../../docs/adr/item-sessions-other-machines-lost-reply.md), proposed) says; its decision 4 is
   this question. The owner accepts it before phase 6 starts. **Open**. AC-3 below
   follows it, and so differs from AC-3 of [requirements.md](requirements.md), which reads "keeps no order here"
   for every write that fails.

Attribution: the ten grill answers of `requirements.md` were given as "Accept all ten", a reply in this
session to the wrap-up question whose typist the session cannot prove, and by the coordinator on the
owner's delegation. Question 2's answer, `Caminho curto`, was typed by the owner in another session and
relayed to this one.

## What Changes

- `run` classifies each queued item's place once: here, a listed machine, or none with a named reason
  (`machine-unlisted`, `machine-unnamed`, `machine-silent`, `pack-missing`, `pack-version`, replacing
  `elsewhere`). An item on a listed machine gets a `start-session` action with `target` `ssh`, `host`
  and `cwd`, that machine's hooks folder in its prompt and its name in the title; the run file records
  it under `items.<id>.remote`. A local item's action is unchanged.
- `conduct` orders and wakes a remote item by that machine's places, load and run file, read once per
  turn through the machine probe; the order and marker are written there before the message, and a
  refused write prints no order and leaves this clone's record as it was before it. A remote item started again gets a new order there.
- The probe gains one read verb and one write verb; the board names a remote item's machine; the flow
  doc, the devkit skill and the plugin README say so. Detail: [design.md](design.md) D-1 to D-12.
- The owner's stop and start anyway reach the listed machines: the probe gains two more write verbs. The
  run is recorded stopped only when no claim of its items is live here or there; a machine that cannot be
  reached is named.
- Fixes of review round 1: an order over an ended run's file makes it a run under way; a restarted item is
  ordered on a machine with one place, with no wake beside its order; the board shows a remote item with
  no folder here; the `machines` setting is read on every turn; a closed session whose machine cannot take
  a new one is marked lost. Detail: [design.md](design.md) D-13 to D-19.
- Two defects fixed in phase 6. A write whose answer is lost is no longer read as not written: the order stays
  here marked as not confirmed, a stop still reaches that machine, and the next turn reads what it holds before
  it orders the item again. An error a listed machine answers with is said with its own words, no longer as
  another pack version or as no answer; `noSession` gains the reason `machine-failed`. Detail:
  [design.md](design.md) D-20 and D-21.
- Every remote path is a no-op when the `machines` setting is unset: no SSH call, no new field.
- No real run: the change is proved by its fake-host tests only, seven of them added for the real-run
  cases and the rule order the tests did not cover, and the live proof is the roadmap line
  `item-sessions-other-machines-live-proof` (ADR [item-sessions-other-machines-remote-proof]).

## Non-goals

- The run's own `ssh <host> claude -p ...` and any scheduled task on a machine (still refused).
- Placing a new item on another machine at `run` time, and a remote item's owner gates, delegated
  gates and train (questions 3 and 4; [design.md](design.md), "Escalations").
- The live proof of a local items run's failure paths (roadmap line `items-run-live-proof`), any change
  to `checkout`, the places count or the load rule, and the `machines` description in `plugin.json`.
- Any real run of this change, the remote start, order and wake included: the cases R-A to R-P go to
  the roadmap line `item-sessions-other-machines-live-proof`
  (ADR [item-sessions-other-machines-remote-proof] decisions 1 and 4).

## Acceptance criteria

- AC-1 `remote-item-gets-start`: with a `machines` list naming host `H` and an item placed on `H`, `run` prints a `start-session` action for that item with `target` `ssh` and `host` `H`, and the item is no longer in `noSession`.
- AC-2 `unlisted-machine-stays-without`: an item claimed by a machine that is not in the list, or whose claim names none, is still in `noSession` and the printed line names the reason.
- AC-3 `order-before-message`: the order and the marker of a remote item are written into the remote clone's run file through the machine probe before the order message is sent; a write the machine refuses sends no message and keeps no new order here; a write whose answer is lost sends no message and keeps the order here as not confirmed, and the next turn reads what that machine holds before ordering again; each time the reply names the item, the machine and the reason.
- AC-4 `refusal-keeps-run`: a remote start the host refuses, an unreachable machine, a machine that answers with an error and a missing or different pack each list the item as without a session with their own reason, the error in that machine's words, and never stop the run or the other items.
- AC-5 `remote-prompt-hooks`: the remote item's prompt names the hooks folder the machine's probe reports, not this machine's.
- AC-6 `remote-title`: the waiting title of a remote item names the remote machine.
- AC-7 `own-places-and-load`: a remote item is held by its own machine's places and load and not by this machine's load.
- AC-8 `remote-liveness`: a recorded remote session counts as open by the host's answer, and as open (kept) when the run says `--live-unknown`.
- AC-9 `local-items-unchanged`: an item on this machine is started as before: no `target`, no `host`.
- AC-10 `docs-and-skill`: `docs/openspec-flow.md` ("Other machines"), the devkit skill's roadmap part and the plugin README say a remote item gets a session on its machine and never one over the run's own SSH command.

- AC-11 `stop-reaches-listed`: `/devkit roadmap stop` sets the stop on each listed machine where the run ordered an item that is not over, an order not confirmed included; the end is recorded only when no claim of the run's items is live here or there and no order may still be on its way; a machine that cannot be told is named with its items and the command to type there, and a run typed again goes on there.
- AC-12 `start-anyway-reaches-listed`: the owner's start anyway lets the items a listed machine's load holds at that moment go on, and no other; a machine that does not confirm it is named and nothing is kept here to be sent later.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: the item sessions of a typed run start on a listed machine too; a remote
  item's order is written on its machine before its message; it is ordered and woken by its own
  machine; its prompt, title, renames and board row are its machine's; a remote item started again gets
  a new order there; the reasons an item has no session are named; the stop and start anyway reach the
  listed machines; its owner lines, delegated gates and train are excepted (question 3).
- `roadmap-coordination`: a change a listed machine holds gets its session there; a stop, a run's end and
  start anyway count the listed machines.

## Impact

- `plugins/openspec` (devkit-openspec): `roadmap-loop.mjs`, `run-file.mjs`, `machine-probe.mjs`,
  `change-loop.mjs` (message keys), the devkit skill, the README and their tests (design.md, file
  structure).
- Repository: `scripts/test-map.json`, `docs/openspec-flow.md`, the three ADRs, and the follow-up
  lines in `openspec/roadmaps/coordinator.md`. No other pack, CI file or manifest;
  `release.md` carries the release.

## Exit criteria

`node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` at each phase gate;
`node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`, `claude plugin validate .`,
`python3 scripts/gen-catalog.py --check` and
`openspec validate item-sessions-other-machines --type change --strict` at the evidence gate, run
again after phase 5 and after phase 6 with the train head (`node plugins/openspec/hooks/train-head.mjs`). No real
run: `evidence.md` holds no real-run row and one line, citing
ADR [item-sessions-other-machines-remote-proof], saying the real run was not done and why (its
decision 1). The roadmap line `item-sessions-other-machines-live-proof` is in
`openspec/roadmaps/coordinator.md` before the change is delivered (its decision 4).

## Decisions cited

ADR [item-sessions-other-machines] (accepted 2026-12-21; supersedes ADR 0054 decision 8; amends ADR 0044
decision 10, ADR 0020 decision 4 and ADR 0059 decision 5), ADR [item-sessions-other-machines-remote-proof]
(accepted 2026-12-28; amends decision 10 of the first record, its open question 2, its alternative row "Proof by
the fake host only, the real run a later line" and the two mitigations citing decision 10), ADR [item-sessions-other-machines-remote-controls]
(accepted 2026-12-29), ADR 0039 decision 4, ADR 0010's Note of 2026-11-21, ADR 0013 decision 4, ADR 0054
decisions 1 to 7 and 9, ADR 0044
decision 7, ADR 0020 decisions 1 to 3, ADR 0059 decisions 4, 5 and 10, ADR 0034 decision 3 (the
number at the merge), ADR 0036 and ADR 0037 decision 5 (the gates).

## Open decisions inherited

Question 6 above (the record of D-20).
No other change under way touches the requirements this
delta modifies (searched in `openspec/changes/*/specs/` at the base).
