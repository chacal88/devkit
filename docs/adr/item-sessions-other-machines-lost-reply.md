# ADR [item-sessions-other-machines-lost-reply]: A write on another machine whose reply is lost is unknown, so its order is kept and asked about, and a start anyway may still take effect

- Status: proposed
- Date: 2026-12-29
- Change: item-sessions-other-machines
- Number: none; this record follows the release-note rule (ADR 0034 (0034-release-at-merge.md),
  decision 3), so the delivery of its change gives it the next free number on the base, after the
  change's three other records, and rewrites its citations outside `openspec/changes/`.
- Relies on: ADR [item-sessions-other-machines-remote-controls]
  (item-sessions-other-machines-remote-controls.md), decisions 1 to 3 (the three writes, no answer by
  the probe, the stop)
- Amends, without editing their text:
  - ADR [item-sessions-other-machines-remote-controls], decision 3: the run is recorded stopped "only
    when no claim of its items is live here or on those machines, and no train claim is busy here". One
    more condition joins these: no unconfirmed order may still be on its way, for one minute after its
    write (decision 3 below).
  - ADR [item-sessions-other-machines-remote-controls], decision 4: "A machine that does not answer
    or refuses the write is named, and its items stay held". The machine is still named. "Stay held"
    now covers a definite refusal only (decision 4 below).
  - ADR [item-sessions-other-machines] (item-sessions-other-machines.md), decision 5: a probe write
    that fails leaves the item "not ordered". That now covers a definite refusal only; after a lost
    reply the order is kept as unconfirmed (decision 2 below). "A probe write that fails sends no
    message" stays true of both.
  - ADR [item-sessions-other-machines-remote-proof] (item-sessions-other-machines-remote-proof.md),
    decision 3, H-1 and H-5: the same words, "not ordered", read the same way.
  - The same record, decisions 1, 2 and 4: its exception, what it says ships unproven and its follow-up
    line now cover the lost reply and the other machine's real error too (decision 5 below).
- Reads, with no change: the other words of decision 3 of ADR
  [item-sessions-other-machines-remote-controls], "every listed machine where this run ordered an item
  that is not over". An unconfirmed order counts as ordered (decision 3 below).
- What the owner has decided: to fix the defect in this change (`Autorizo corrigir D1 e D2 neste PR e
  a terceira rodada depois disso`). The five decisions below are proposals; the approval of the
  revised plan decides them. Decision 4 is question 6 of the change's `proposal.md`.

## Context

The run writes three things on another machine through the probe over SSH: an order, a stop and a
start anyway. The machine can do the write and its reply can still be lost, when the connection drops
or the call times out.

The code read every failure as "not written". After a lost reply to an order, this clone forgot an
order that the other machine held. The session there could claim the item, the owner's stop did not
reach that machine, and the run was recorded stopped. With one place there, that order also held the
place, and nothing told the owner.

The accepted records speak only of a write that fails. None says what a lost reply means.

The same change also makes the probe say the other machine's real error (`design.md`, D-21): a missing
folder or an old build there was shown as another pack version or as silence. The owner's exception
that lets this change ship with no real run is older than both fixes, so it does not cover them.

## Decision

1. **Which replies are a definite "not written"** (proposed). Only a reply the probe itself printed
   with one of these codes:

   | Code | Meaning |
   |---|---|
   | `refused` | that machine's loop refused the write, for example because a run is typed there |
   | `pack-missing` | the pack is not installed there |
   | `pack-version` | the pack there is at another version |
   | `failed` | the probe or the loop there named an error before the write, such as a missing folder |

   Every other failure is **unknown**: `ssh` failed or timed out, the loop there crashed or was cut by
   its time limit, the reply cannot be read, or it does not confirm what was asked. When in doubt it is
   unknown. This holds for all three writes, so a verb that writes there may give one of these codes
   only when it wrote nothing.
2. **An unconfirmed order is kept, and asked about before it is given again** (proposed).
   - The order is recorded here as unconfirmed before the machine is asked. A definite refusal puts
     back what was here before, and an earlier unconfirmed order stays. An unknown reply leaves the
     order unconfirmed, sends no message to the session, and names the item, the machine and the
     reason.
   - The run session's next turn first reads what that machine holds. What follows depends on the order:
     - **A first order that is there** arrived. It is confirmed whatever the load and places, with no
       new write there, and the session gets one message, or none when it already drives the item.
     - **A first order that is not there** did not arrive, or that machine's run ended since. The item
       is ordered only as any ready item is, by that machine's load and places.
     - **An order given again**, because no session took up the earlier one: that machine held the
       earlier order already, so what it holds cannot tell whether the new one arrived. That machine's
       load and places decide again.
     - **An order kept by a run typed again after a stop** is written again, as that run owes it, so
       that the old stop flag there is cleared. Only a first order that is not there follows the
       second rule instead.
   - If that machine still does not answer, nothing is written or sent, and the order stays
     unconfirmed.
3. **An unconfirmed order counts as ordered for a stop** (proposed). The stop goes to that machine too,
   and the run is recorded stopped only when both are true:
   - the machine answered that no claim of the item is live;
   - no unconfirmed order may still be on its way, which is for one minute after its write. The
     machine's answer alone is not enough in that minute, since the order can land after it. The reply
     says so, and a later turn sends the stop again before it records the end.

   A stop typed while an order is being written wins: it is sent again after the order. A stop whose
   own reply is lost counts as not known to be stopped, and is sent again on the next turn.
4. **A start anyway whose reply was lost may still take effect** (proposed; recommendation: yes).
   - After a definite refusal the items stay held, as the amended decision 4 says.
   - After a lost reply the permission may be in that machine's file. If it is, an ordered item goes on
     there over the load on the run's next turn. If it is not, the item stays held.
   - An item not yet ordered is not ordered over the load. The owner says start anyway again.
   - The reply says that the machine did not confirm and that the items may still be held. No
    - The reply says that the machine did not confirm and that the items may still be held. No
     permission is kept here, and none is sent later.
5. **The lost reply and the real error ship unproven on a real machine** (proposed). They use the same
   `ssh` call (H-5 of ADR [item-sessions-other-machines-remote-proof]) and are proved by tests on the
   fake host only. That record's exception is widened to them, for this change only.
   - The pull request body names both as unproven on a real machine.
   - The roadmap line `item-sessions-other-machines-live-proof` gains their cases (R-O and R-P of
     `design.md`): an order, a stop and a start anyway whose reply is lost after the other machine
     wrote them; and a machine that answers with an error, such as a folder that is missing or holds no
     project, or a run file it cannot write. Until the line holds them, the change is not ready to
     deliver.

## Consequences

- Positive: a lost reply no longer hides an order from the owner's stop, no session gets the same order
  twice, and an order that never arrived does not start an item over that machine's load.
- Negative:
  - A stop can wait on a machine that never got the order (Accepted: the reply names the machine, and
    recording the run stopped would be a guess).
  - A stop typed within a minute of a lost reply keeps the run stopping until its session's next turn,
    or until the stop is typed again, though nothing may be live there (Accepted: the reply says so, and
    an end recorded earlier could be false).
  - A stop typed on the other machine itself is undone when this run still owes a write there: an order
    kept by a run typed again whose reply was lost, or a new order over a run that stop ended (Accepted:
    decision 3 of ADR [item-sessions-other-machines-remote-controls] says that the next order clears the
    flag. Confirming a first order writes nothing there, so it undoes no stop).
  - An item can start over the load after the owner was told that the machine did not confirm
    (Accepted: the owner asked for exactly that, and the reply says "may"). It lifts the load hold only;
    places, `after:`, the train's rules and a stop still hold.
  - A permission that arrived for an item not yet ordered stays in that machine's file, so the item's
    drive may later pass a load hold there (Accepted: the owner named that item).
  - The run file gains one optional key on an order. An older version ignores it and reads the order as
    given (Accepted).
  - The lost reply and the other machine's real error are unproven on a real machine: how a real `ssh`
    fails when a connection drops may differ from the fake (Mitigated: decision 5; a failure with none
    of the four codes is read as unknown, which is the safe side).

### Review trigger

A reply with one of the four codes is found after a write that did happen; a fourth write is added to the
probe; an order is found landing more than a minute after its write; a run is found recorded stopped
while an unconfirmed order's drive is live; a session is found with
two messages for one order; the live proof finds a lost reply or an error read wrongly; the owner finds an item started by a permission they did not expect.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep reading every failure as "not written" | No new state | The defect: the stop misses a live drive | low |
| Read every failure as unknown, refusals too | One rule | A plain refusal would keep an order that is surely not there, and hold a stop open | low |
| Ask the machine again at once after a lost reply | Known sooner | A second wait of up to 20 s on a machine that just failed, and that reply can be lost too | low |
| Send every unconfirmed order again without asking | Simple | An order that never arrived would start an item over that machine's load | low |
| Record the end as soon as the machine answers that no claim is live | The run ends sooner | An order still on its way can land after that answer, and its session then drives an item of a run recorded stopped | low |
| Leave a stop on that machine for an order it does not hold yet | No wait of a minute | A write there about an item it does not know, and a new argument on two verbs | medium |
| Decision 5, the other answer: a real run of these cases inside this change | Proved before it ships | The owner declined this change's real run, and these cases need the same second machine, with a connection cut at the right moment | low |
| Decision 4, the other answer: a start anyway with a lost reply never takes effect; the next turn takes the permission back | "Stay held" stays true in every case | Needs a fourth write there, which decision 1 of ADR [item-sessions-other-machines-remote-controls] closes without a new record; it can be lost too, or come after the item went on; it undoes what the owner asked for | medium |
| Decision 4: keep the permission here and send it again until confirmed | The owner says it once | The amended record's decision 4 refuses a permission sent later: it would apply to a load the owner did not see | low |
