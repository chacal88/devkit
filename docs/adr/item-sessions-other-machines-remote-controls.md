# ADR [item-sessions-other-machines-remote-controls]: The run's stop and start anyway reach a listed machine through the probe, and a remote item's owner lines, delegated gates and train do not reach the run's session

- Status: accepted
- Accepted by: the owner, on 2026-12-29, in their own words: `Aprovo o plano da correção e aceito o ADR do stop e start anyway remotos`
- Date: 2026-12-28
- Change: item-sessions-other-machines
- Number: none; this record follows the release-note rule (ADR 0034 (0034-release-at-merge.md),
  decision 3), so the delivery of its change gives it the next free number on the base, after the
  change's two other records, and rewrites its citations outside `openspec/changes/`.
- Relies on: ADR 0010 (0010-openspec-as-the-harness.md), its Note of 2026-11-21 on start anyway (it
  starts "the changes the load holds at that moment", on the owner's own message); ADR 0013
  (0013-the-roadmap-coordinator-is-the-owners-session.md), decision 4 (`stopping` and `anyway` are
  fields of the run file); ADR 0044 (0044-helper-conductor.md), decision 7 (a decision travels by
  file, never by message)
- Amends, without editing their text:
  - ADR [item-sessions-other-machines] (item-sessions-other-machines.md): decision 4's "nothing else
    travels by the probe", by decision 1 below; the words "its one write of the item's run file
    there" in its amendment of ADR 0044 decision 10, which now cover the three writes of decision 1;
    its review trigger's "a decision or an owner's answer is found carried by the probe", read as
    decision 2 says; and its decision 9 where it keeps ADR 0054 decision 7 whole, by decision 5.
  - ADR 0054 (0054-roadmap-run-preopens-sessions.md), decision 7, and the parts of ADR 0044
    decisions 7 ("One place for the owner") and 12 (the train) it carries on: for a remote item only,
    by decision 5 below. For local items they stay as written.
  - ADR 0039 (0039-multi-roadmaps.md), decision 4, "`/devkit roadmap [<name>] stop` stops only that
    roadmap's run": still only that roadmap, now also its run file on the listed machines where this
    run ordered items (decision 3 below).
  - ADR [item-sessions-other-machines-remote-proof] (item-sessions-other-machines-remote-proof.md),
    decisions 1, 2 and 4: its exception and its follow-up line cover the two new writes too, by
    decision 6 below.
- What the owner has decided: decision 5 only. On 2026-12-28 the owner answered yes to open question
  3 of `proposal.md` (`approval.md`: `Aprovo o plano revisado, aceito o ADR da prova só com testes e
  sim para as perguntas 3 e 4`). Decisions 1 to 4 and 6 are proposals the owner has not decided; the
  approval of the revised plan decides them.

## Context

The run file is per clone. A remote item's drive reads and writes the run file of its own machine's
clone, while the run's session reads and writes the one of the clone the owner typed in. The only
write between them today is the item's order, sent by the machine probe (ADR
[item-sessions-other-machines] decision 4). Three things of a run are therefore missing for a remote
item:

- **Stop.** `/devkit roadmap stop` sets `stopping` in this clone's file. A drive on another machine
  never reads it and goes on, and the run can record its end as stopped while that drive is live.
- **Start anyway.** The owner's permission is the `anyway` field of this clone's file. It lets the run
  order an item over its machine's load, but the ordered session then meets the load hold of its own
  machine's file, which holds no permission.
- **Owner lines, delegated gates and the train.** The drive records them in its machine's file, and
  the run's session sweeps only this clone's (`design.md`, E-1).

Review round 1 found that no record carries the third. The first two are commands of the owner to the
run, already typed and with nothing to answer, so they can travel as the order does. The third needs
a way back for the owner's answer, which is a design of its own.

## Decision

1. **Exactly three things are written on another machine by the probe** (proposed), each into the
   run file of that machine's clone for the same roadmap, under that file's lock:
   - the order of an item, with its marker, as ADR [item-sessions-other-machines] decision 4 says;
   - the stop flag (`stopping`);
   - the start-anyway permission (`anyway`), for named items.

   Each goes only to a machine of the `machines` setting. The probe's reads stay reads, and any
   fourth write needs a new record.
2. **No answer and no gate decision travels by the probe** (proposed). An owner's answer to a grill,
   a plan approval, a retro answer, a delegated gate's decision and a train's dispatch are never
   written this way, nor carried by a message. Stop and start anyway are commands to the run, written
   only on the owner's own typed message; neither opens or answers a gate.
3. **Stop** (proposed). The typed `/devkit roadmap [<name>] stop` sets `stopping` here and on every
   listed machine where this run ordered an item that is not over.
   - Each drive there ends as a local one does: it finishes the step it is in and records its wait.
   - The run is recorded stopped only when no claim of its items is live here or on those machines,
     and no train claim is busy here. Until then it stays stopping, and the run session's later turns
     ask again.
   - A machine that does not answer or refuses the write is named in the reply, with its items and
     how to stop them there. It counts as not known to be stopped, so the run stays stopping and a
     later turn sends the flag again.
   - A run of the same roadmap typed on that machine is not this run's: its file is left unchanged
     and the machine is named, as for an order refused there.
   - The next order this run writes on that machine clears the flag, so a stop never holds a run
     typed again.
4. **Start anyway** (proposed). On the owner's own typed message, the permission is written for the
   remote items of this run that their machine's load holds at that moment, and for no other item. It
   lifts the load hold only: places, `after:`, the train's rules and a stop still hold. A machine that
   does not answer or refuses the write is named, and its items stay held. The permission is not kept
   to be sent later; the owner says it again.
5. **What does not reach the run's session in this version** (accepted by the owner, question 3). A
   remote item's owner lines, its delegated gates and its boarded train are not swept, shown, answered
   or dispatched by the run's session. The item goes as far as its first owner gate or its train and
   waits there; the owner answers in the remote session itself. The line `remote-item-gates-relay` of
   `openspec/roadmaps/coordinator.md` is the follow-up that decides how these reach the run's session
   and how an answer returns.
6. **The two new writes ship unproven on a real machine** (proposed). They use the same `ssh` call
   (H-5 of ADR [item-sessions-other-machines-remote-proof]) and are proved by the fake host only,
   under that record's exception. The pull request body says so, and the real run of
   `item-sessions-other-machines-live-proof` also covers a stop and a start anyway that reach a drive
   on a listed machine, and a stop with that machine silent.

## Consequences

- Positive: the owner's stop means the same for every item of the run, wherever it is driven; a run is
  not recorded stopped while a drive it can see is live; start anyway works past the order; what may
  cross to another machine is a closed list.
- Negative: a stop or a start anyway costs one probe call per machine concerned, up to the probe's
  timeout each (Accepted: both are rare and typed). A machine that stays silent keeps the run stopping
  (Accepted: recording it stopped would be a guess; the reply names the machine, and typing
  `/devkit roadmap` again resumes the run). A drive there goes on until the flag arrives (Mitigated:
  the reply says how to stop it on that machine). The writes are unproven on a real machine (Mitigated:
  decision 6; a write that fails is named). A remote item waits at its first owner gate or its train
  out of sight of the run's session (Accepted by the owner: decision 5).

### Review trigger

A run is found recorded stopped while a drive of one of its items is live on a listed machine; the
probe is found writing anything but the three things of decision 1, or carrying an answer or a gate
decision; a stop or a start anyway is found written on another machine without the owner's own typed
message, or in the file of a run typed there; an item typed again is found held by an old stop flag;
the live proof finds either write not reaching the drive; `remote-item-gates-relay` is delivered,
which replaces decision 5.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Record stop and start anyway as limits too, the stop's reply naming the remote items | No new write on another machine | The owner's stop leaves drives running; start anyway orders an item that its own machine then holds | low |
| Send stop and start anyway by `SendMessage` | No probe write | ADR 0044 decision 7 keeps decisions out of messages; a lost message loses the stop, and the drive reads its file, not the message | low |
| Record the run stopped once the flag is sent, or when a machine is silent | The run always ends at once | It says stopped while a drive may be live | low |
| Carry the owner lines, answers, delegated gates and train by the probe too | Remote items need nothing typed on their machine | An owner's answer would travel by the probe, which decision 2 refuses; the way back needs its own design; the owner accepted the limit (question 3) | medium |
| The remote drive reads this clone's run file over SSH | One place for the flags | Needs SSH back to this machine; already rejected by ADR [item-sessions-other-machines] | medium |
