# ADR [item-sessions-other-machines-remote-proof]: The change ships proved by the fake host only, with no real run, and the whole real run is a follow-up line

- Status: accepted
- Accepted by: the owner, on 2026-12-28, in their own words: `Aprovo o plano revisado, aceito o ADR da prova só com testes e sim para as perguntas 3 e 4`
- Date: 2026-12-24
- Change: item-sessions-other-machines
- Number: none; this record follows the release-note rule (ADR 0034 (0034-release-at-merge.md),
  decision 3: "the slug is the change id, or `<change-id>-<topic>` for a second record"), so the
  delivery of its change gives it the next free number on the base, after
  ADR [item-sessions-other-machines], in the order `decisions.md` lists them, and rewrites its
  citations outside `openspec/changes/`. No file of the change cites a number for this record.
- Relies on: ADR [item-sessions-other-machines] (item-sessions-other-machines.md), decisions 2 (the
  host's SSH target), 4 (the order is in the remote run file before the message) and 5 (a failure
  keeps the item and never stops the run); ADR 0054 (0054-roadmap-run-preopens-sessions.md), its
  Negative consequence (a host behaviour a fake host cannot prove)
- Amends: ADR [item-sessions-other-machines] (item-sessions-other-machines.md), decision 10 ("The
  live proof"), as decision 1 below states, and with it the parts of that record that rest on
  decision 10: its open question 2, whose recommendation the owner did not take; its alternative
  row "Proof by the fake host only, the real run a later line", which is the option taken here; and
  the two mitigations of its Negative consequence that cite decision 10 ("the live proof of
  decision 10 shows a wake reaching one" and "Mitigated: decision 10"), which decision 3 below
  restates. Its decisions 1 to 9, its open question 1 and its review trigger stay as that record
  states them. That record is accepted; its text is not edited.
- Owner's words: `Caminho curto`, typed by the owner on 2026-12-24 in another session, when offered
  the path that "goes to review on the tests only, without the 2 to 3 hour real run", and relayed to
  the session that drafted this record by that session. They were not typed in the drafting
  session. They answer open question 2 of ADR [item-sessions-other-machines]; they do not accept
  this record, which the owner's plan approval does.

## Context

ADR [item-sessions-other-machines] was accepted with the owner's plan approval on 2026-12-21. Its
decision 10 reads: "One real run starts a remote item's session on a listed machine, writes its
order there and sends it, and wakes it once, and its record is in the change's `evidence.md` before
the first review round." Its open question 2 asked whether that run is a condition of the change or
a follow-up roadmap line, and recommended the first, citing the project's real-run rule. Its
alternatives table kept the other answer as a rejected row: "The SSH start and the remote message
are host behaviours a fake cannot show".

The real run costs two to three hours: a listed machine reachable on the host's SSH connection,
the same pack version there, one start, one order written there and sent, and one wake. The plan's task group 3 (`tasks.md`, "Phase 3: the real run")
holds that run and more: the real runs R-A to R-K of `design.md`, of which R-A proves decision 10's
start, order and wake, and the others the remaining cases, some of which look local (R-B an
unlisted machine, R-C a claim with no machine, R-J's first outcome a local start). On 2026-12-24 the
owner was offered the short path, the change going "to review on the tests only, without the 2 to 3
hour real run", and chose it with the words above. What the owner declined is the whole real run of
task group 3, every case of it, not only the remote start, order and wake. An accepted record is
never edited, so the answer is this new record.

The project's rule (`CLAUDE.md`, Working rules): "When a change alters what an agent writes, its
real-run proof covers every case the plan declares (each input variant, and the conducting
session's own part), not one case plus prose tests, and is in `evidence.md` before the first review
round". This change alters what the run's session does and writes: the `start-session` action with
`target` and `host`, the order written in another machine's run file, the message to a session
there.

## Decision

1. **No real run inside this change.** Decision 10 of ADR [item-sessions-other-machines] is
   replaced by this one: the change goes to its first review round with the proof of its tests, on
   the fake host and the fake probe, and with no real run at all: none of task group 3's real runs
   R-A to R-K, local-looking cases included, and so no run that starts a session on another machine,
   writes its order there, sends it or wakes it. `evidence.md` holds no real-run row and says, in one
   line citing this record, that the real run was not done and why. Every case those runs were to
   prove is proved by the fake-host tests only.
2. **What ships unproven, said plainly.** Five host and system calls ship unproven, and no fake
   host proves them (`design.md`, "The real-run cases and their fake-host proof", H-1 to H-5):
   - H-1, the host's `start_session` with `target: "ssh"`, a `host` and a `cwd`: that the host
     starts the session on that machine's SSH connection, in the entry's `folder`, on the owner's
     typed turn.
   - H-2, `SendMessage` to a session started there: that the order or wake message reaches it and
     wakes it, and that a send to a closed one errs.
   - H-3, `list_sessions` (and `get_session`, its lookup) answering for a session on an SSH
     connection: that it lists such a session, so that the run's `--live` flags name it.
   - H-4, `set_session_title` to such a session: that the rename reaches it.
   - H-5, the system's `ssh` reaching a listed machine with no prompt (`BatchMode=yes`), and `node`
     on that machine's `PATH`, which the machine probe runs on (`roadmap-loop.mjs#realSsh`,
     `#askMachine`); every test sends the probe through an injected fake that runs it on this
     machine.

   The tests prove what the run does on either side of those calls (which items get a remote
   start, the action's fields, the order written in the remote run file before the message, each
   named refusal, the titles printed), not the calls themselves. All five ship unproven until the
   follow-up of decision 4 runs. The pull request body names H-1 to H-5 in the same words.
3. **How a failure shows.** A failure of any of the five calls never stops the run, as
   ADR [item-sessions-other-machines] decision 5 says, and each shows as follows:
   - H-1 and H-5: a start the host refuses, and an `ssh` that fails or a machine with no `node`
     (the probe's answer fails, so the machine does not answer, its write fails or its pack reads
     as missing), each leave that item listed as without a session (or, once started, not ordered)
     with its own named reason, and the run goes on with the other items. A probe write that fails
     sends no message.
   - H-2: a send that errs runs `lost` for that item, as for a local session. A message the host
     accepts but never delivers shows no error on that turn: the order is already in that
     machine's run file (decision 4 of that record), so no order is lost, and the session's title
     keeps saying it waits, which is what the owner sees.
   - H-3: a remote session the list and the lookup do not show counts as closed, as a local one
     does, so a later typed run may start a second session for that item on that machine; with
     `--live-unknown` every recorded session is kept.
   - H-4: a rename the host refuses or never applies changes nothing else: the skill says nothing
     and calls nothing again for that action, so the session keeps its older title. This is the
     one failure with no named reason, and it touches no order.

   The two mitigations of that record's Negative consequence that cite its decision 10 now read
   "Accepted: unproven until the follow-up line runs; no failure stops the run, and a refusal is a
   named reason".
4. **The live proof is a follow-up line.** The whole real run of task group 3 (R-A to R-K of
   `design.md`, among them decision 10's start on a listed machine, the order written there and
   sent, and a wake reaching it) becomes a roadmap line in
   `openspec/roadmaps/coordinator.md`, after this change, next to `items-run-live-proof`. The line
   is written by the change's conductor or its retro, not by this record; until it exists the
   change is not ready to deliver.
5. **How this stands against the real-run rule.** The rule is not amended and stays the project's
   default; this decision is an exception the owner made for this change only, and it covers this
   change's whole real run, every case the plan declared for it, not only the two host behaviours
   of decision 2. The rule asks that the real-run proof cover every case the plan declares and be in
   `evidence.md` before the first review round; for this change no case has a real-run proof, and
   the plan names, beside each case, this record in place of a real run and the fake-host tests that
   cover it. No later change cites this record to skip a real run of its own; a change that wants the
   same exception asks the owner again. A reviewer reads a missing real run of this change as this
   decision, not as a defect; a gap in the fake-host tests for any case the real run was to prove
   stays a defect.

## Consequences

- Positive: the change reaches review without the two to three hours of the real run and without a
  second machine set up for it; the fake-host tests cover every rule the run applies on its own side
  of the host's calls.
- Negative: the five calls H-1 to H-5 ship with no proof that the host and the remote machine do
  them (Accepted by the owner's words above; decision 3: no failure stops the run, a refusal is a
  named reason, a lost message loses no order, and a refused rename only leaves an older title). ADR 0044's field fact 3 saw a message from another machine never
  read, so the remote wake is the likeliest to fail (Accepted: the follow-up line of decision 4
  proves or refutes it). The cases of R-A to R-K that the run decides on its own side (the reasons,
  the titles, the order rules) are proved by the fake-host tests only, with no live check that the
  fakes match the host (Accepted: the same follow-up line runs every one of them). The project's
  real-run rule now has one owner's exception on record (Mitigated: decision 5 limits it to this
  change).

### Review trigger

The follow-up line of decision 4 runs and finds any of H-1 to H-5 failing: the host refusing
`target: "ssh"` on the owner's typed turn, a `SendMessage` to a session on an SSH connection never
waking it, `list_sessions` not listing such a session, `set_session_title` not renaming it, or the
listed machine refusing a `BatchMode` `ssh` or having no `node` on its `PATH`; a remote failure is
found stopping the run, or leaving an item with no named reason; the follow-up line is found missing
from `openspec/roadmaps/coordinator.md` when the change is delivered; a later change is found citing
this record to skip a real run of its own; the real-run rule of `CLAUDE.md` is changed.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep decision 10 and task group 3: the real runs R-A to R-K before the first review round (ADR [item-sessions-other-machines], open question 2's recommendation) | The two host behaviours and every declared case proved live before review, as the real-run rule asks | Two to three hours and a second machine set up for the run; the owner chose the short path | low |
| Drop only the remote start, order and wake, and keep the real runs of the other cases | Some cases still proved live | Not what the owner chose: the offer declined the whole 2 to 3 hour real run; the other cases need the same scratch setup, the second machine included | low |
| Edit decision 10 of the accepted record in place | One record | An accepted record is never edited; its text is what the owner approved | low |
| Drop the live proof with no follow-up line | Nothing left open | The two host behaviours would never be proved; the next remote failure would be the first proof | low |
| Amend the real-run rule of `CLAUDE.md` for every change on host behaviours | No exception per change | Widens the owner's answer, which was about this change; a rule change is its own change | medium |
