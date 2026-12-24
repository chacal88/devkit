<!-- devkit-stage proposal result=passed attempt=5 commit=fe85007ce43b464ab7178d3b3ec5d815732c873e -->
# Proposal

Change: `item-sessions-other-machines` · Script: `devkit` · Date: 2026-12-21 · Owner: the project
owner · PRD / tech spec: n/a ([requirements.md](requirements.md), [decisions.md](decisions.md),
ADR [item-sessions-other-machines] ([its record](../../../docs/adr/item-sessions-other-machines.md)),
ADR [item-sessions-other-machines-remote-proof]
([its record](../../../docs/adr/item-sessions-other-machines-remote-proof.md)), [design.md](design.md),
[tasks.md](tasks.md), [release.md](release.md)). Revised on 2026-12-24 for the second record, on the
branch at `b2771f0f` (`origin/main` merged).

## Why

A typed `/devkit roadmap` lists an item placed on, or claimed by, another machine as without a session
(`noSession`, reason `elsewhere`) and never starts it, because ADR 0054 decision 8 kept every item
session on the machine the run was typed on. The owner's request is that such an item gets its waiting
session on its own machine, through the run's own `machines` setting.

## Open questions for the owner

ADR [item-sessions-other-machines] is accepted: its header reads `Status: accepted`, by the owner on
2026-12-21, in their own words `Aprovo o plano e aceito o ADR`. That record's own text says "The
owner's plan approval answers them" of its two open questions (this proposal's questions 1 and 2), and
its body was not edited after the acceptance, so decisions 3 and 10 still carry the word "proposed"
there. ADR [item-sessions-other-machines-remote-proof] is `proposed`; it is accepted, and this revision
approved, only by the owner's own typed words in this change's session; no agent message and no
delegation does either. Question 2's answer, typed by the owner in another session and relayed
(below), accepts neither that record nor this revision. What the acceptance settles, per question:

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
   and that session relayed it to this one. ADR [item-sessions-other-machines-remote-proof] (proposed)
   records the answer and amends decision 10 of the accepted record, which is not edited: no real run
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
   change stops there and the relay of gates and train for remote items becomes its own roadmap line,
   added at delivery. **Not settled by the acceptance**: the accepted record holds no such question (it
   is design.md's E-1). The plan of 2026-12-21 carried it with this recommendation; `approval.md`
   records that plan's approval with the words it quotes, marked "re-approved by the coordinator as
   delegate". Neither those words nor `Aprovo o plano e aceito o ADR` name this question or an answer
   to it, so it stays the owner's, and the plan is built on the recommendation.
4. **May the typed run open remote sessions only for items already placed or claimed on a listed
   machine (design.md E-2)?** A typed `run` places nothing today, so a fresh run makes no item remote;
   placing new items on listed machines at `run` would reverse ADR 0044 decision 10's "never places
   one". Recommendation: **yes**, only already placed or claimed items; placement stays a later line.
   **Not settled by the acceptance**, as question 3: it is design.md's E-2, absent from the accepted
   record, and the owner's words do not name it; it stays the owner's, and the plan is built on the
   recommendation.

Attribution of earlier answers: the ten grill answers of `requirements.md` were given as "Accept all
ten", a reply in this session to the wrap-up question whose typist the session cannot prove, and by the
coordinator on the owner's delegation. Question 1 is answered by the acceptance of 2026-12-21 as stated
above; questions 3 and 4 are kept for the owner's own words. Question 2's
answer, `Caminho curto`, was typed by the owner in another session on 2026-12-24, not in this change's
session, and relayed to it by that session; this session knows it only through that relay, and the
record says the same. The owner has not yet approved the record or this revision; the owner's plan
approval in this change's session does.

## What Changes

- `run` classifies each queued item's place once: here, a listed machine, or none with a named reason
  (`machine-unlisted`, `machine-unnamed`, `machine-silent`, `pack-missing`, `pack-version`, replacing
  `elsewhere`). An item on a listed machine gets a `start-session` action with `target` `ssh`, `host`
  and `cwd`, that machine's hooks folder in its prompt and its name in the title; the run file records
  it under `items.<id>.remote`. A local item's action is unchanged.
- `conduct` orders and wakes a remote item by that machine's places, load and run file, read once per
  turn through the machine probe; the order and marker are written there before the message, and a
  failed write prints no order. A remote item started again gets a new order there.
- The probe gains one read verb and one write verb; the board names a remote item's machine; the flow
  doc, the devkit skill and the plugin README say so. Detail: [design.md](design.md) D-1 to D-12.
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
- Any real run of this change, the remote start, order and wake included: the cases R-A to R-K go to
  the roadmap line `item-sessions-other-machines-live-proof`
  (ADR [item-sessions-other-machines-remote-proof] decisions 1 and 4).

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

- `plugins/openspec` (devkit-openspec): `roadmap-loop.mjs`, `run-file.mjs`, `machine-probe.mjs`,
  `change-loop.mjs` (message keys), the devkit skill, the README and their tests (design.md, file
  structure).
- Repository: `scripts/test-map.json`, `docs/openspec-flow.md`, the two ADRs, and one line in
  `openspec/roadmaps/coordinator.md` (the follow-up line). No other pack, CI file or manifest;
  `release.md` carries the release.

## Exit criteria

`node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` at each phase gate;
`node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`, `claude plugin validate .`,
`python3 scripts/gen-catalog.py --check` and
`openspec validate item-sessions-other-machines --type change --strict` at the evidence gate. No real
run: `evidence.md` holds no real-run row and one line, citing
ADR [item-sessions-other-machines-remote-proof], saying the real run was not done and why (its
decision 1). The roadmap line `item-sessions-other-machines-live-proof` is in
`openspec/roadmaps/coordinator.md` before the change is delivered (its decision 4).

## Decisions cited

ADR [item-sessions-other-machines] (accepted 2026-12-21; supersedes ADR 0054 decision 8; amends ADR 0044
decision 10, ADR 0020 decision 4 and ADR 0059 decision 5), ADR [item-sessions-other-machines-remote-proof]
(proposed; amends decision 10 of the accepted record, its open question 2, its alternative row "Proof by
the fake host only, the real run a later line" and the two mitigations citing decision 10), ADR 0054
decisions 1 to 7 and 9, ADR 0044
decision 7, ADR 0020 decisions 1 to 3, ADR 0059 decisions 4, 5 and 10, ADR 0034 decision 3 (the
number at the merge), ADR 0036 and ADR 0037 decision 5 (the gates).

## Open decisions inherited

Open question 2's answer, which ADR [item-sessions-other-machines-remote-proof] records (proposed,
accepted only by the owner's plan approval); open questions 3 and 4, the escalations E-1 and E-2 of
[design.md](design.md), which the acceptance of the first record does not settle. Open question 1 is
settled by that acceptance (its decision 3). No other change under way touches the requirements this
delta modifies (searched in `openspec/changes/*/specs/` at the base).
