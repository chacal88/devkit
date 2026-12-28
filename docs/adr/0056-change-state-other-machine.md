# ADR 0056: A change open on another machine carries the state that machine's probe prints

- Status: proposed
- Amended by ADR [panel-readable-roadmap] (panel-readable-roadmap.md)
- Date: 2026-12-06
- Change: change-state-other-machine
- Number: 0056, given by the delivery train at the join of change change-state-other-machine
- Relies on: ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 1, a change's state
  derived in one place; ADR 0020 (0020-a-change-can-run-on-another-machine.md), decisions 2 and 7, the
  machines setting and no hook reaching another machine; ADR 0053
  (0053-change-state-stage-results.md), decision 1, the board's rows carry no `stageResults`
- Amends: ADR 0042 (0042-coordination-panels.md):
  - decision 2, "`null` when the board holds no readable action for it or the row is open on another
    machine": a row open on another machine carries the state entry that machine's probe printed for
    the change, less `stageResults` and with no folder (decision 2 below); it is `null` only when that
    machine did not answer or printed no state for it.
  - its consequence "A change open only on another machine has no state on this clone, so its line has
    no dots and no stage count (Accepted: the probe's object, out of scope)": the probe carries the
    state (decision 1 below), and the line draws it (decision 3 below).
- Owner's word: the owner accepted this amendment of ADR 0042 decision 2 on 2026-12-07, in the coordinator
  session, answering "Do you accept the amendment of decision 2 of ADR 0042?": `Aceito a emenda`.
- Owner's word, second amendment: on 2026-12-07, in the coordinator session, the owner accepted that
  decision 1 and its two matching consequences publish a state only for the changes the machine claims
  on `origin` or that are placed on it, every other change printing `state: null`: `Aceito a emenda`.

## Context

Note (panel-readable-roadmap, 2026-12-28): decision 2's state rule also serves a row with a worktree here, which the boards show on the machine that claims it when no run here holds its place; decision 3, its line unfolds at a press and still has no Open, and the banner counts it as in progress.

ADR 0042 put each in-progress row's state entry on the JSON board, built by the state command's own
function from the action the board computes for each line of this clone. A change open on another
machine has no action here, so its row carried `null`, and the panels drew it with the words `open on
<machine>` and nothing else. The record accepted that as out of scope: the other machine already
answers a probe over SSH on every board read (`roadmap-loop.mjs status --json`, run there by
`machine-probe.mjs`, ADR 0020), but that answer carried only the change's place in words, its icon and
whether it waits for a place.

The change `change-state-other-machine` (requirements of 2026-12-06, grill passed) asks the board and
the panels to show such a change's state. Two facts shape the answer. The other machine derives its
changes' state with the same function the state command prints with (ADR 0017 decision 1), so its
entry is the one source; and the probe is already asked, once per machine and board read, so carrying
the entry adds no SSH call and no new place to read.

## Decision

1. **The probe carries the state of the changes it claims or holds.** `roadmap-loop.mjs status --json`
   prints, for each change that this machine claims on `origin` or that is placed here, a `state` key:
   the entry `change-loop.mjs state` prints for that change in the probe's language, with `root` null,
   because a folder of another machine means nothing on this one. Every other change prints `state:
   null`. When the clone's states cannot be read, every `state` is `null`; the probe's other keys print
   as before.
2. **A remote row carries its machine's answer.** In `status --board`, an in-progress row open on
   another machine carries as `state` the entry its machine's probe answered, less `stageResults` (as a
   row of this clone carries none, ADR 0053 decision 1) and with `root` null; `null` when the machine
   did not answer, did not list the change, or answered with no `state` (an older devkit-openspec). One
   rule gives every row's state, so any block of the board that carries rows applies it. A row of this
   clone keeps ADR 0042 decision 2's entry. Nothing else of the probe, the claim on `origin` or the
   `machines` setting changes, and no row adds an SSH call.
3. **The pane draws it, and the figures stay with this clone.** A line open on another machine whose
   row carries a state draws its stage, who acts, the stage count, the dots and the time, after the
   words `open on <machine>`, with no press and no Open link (ADR 0042's change panel and press stay
   for this clone's changes). The Now box, the counts, the line of who owes the next action and the
   band count only the states of this clone's rows, so a remote line never counts as waiting for the
   owner.

## Consequences

- Positive: the board and the panels show where every change in flight stands, on either machine, from the
  one derivation ADR 0017 asks for; no new process, file or SSH call is added on this machine.
- Negative: the probe's answer grows by one entry per claimed or placed change, and the other machine
  computes each such change's state on every board read. Mitigated: the probe already runs `nextAction` per change; the
  change times `status --json` before and after on this repository against the probe's 15 s limit.
- Negative: one change the other machine cannot read makes every state of that machine's answer `null`
  for that read (the state command fails as a whole). Accepted: the rows then draw as before, with
  their words, and the next read tries again.
- Negative: a remote line may read "you act" while the Now box and the counts say nothing waits for
  the owner. Accepted: the owner answers that change on its machine's session, which the pane cannot
  open, and the figures press to panels a remote change has none of.
- Neutral: the time a remote state began is read by this machine's clock, so it carries the two clocks'
  skew, in whole minutes.

### Review trigger

The pane gains a way to open a session or a change panel on another machine (then the press and the
figures of decision 3 are revisited); the probe is replaced by a store both machines read; the probe's
time limit is reached on a real machine.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
| --- | --- | --- | --- |
| Keep ADR 0042 decision 2 (remote rows `null`) | No change | The board and panels keep a blind spot for every change on another machine | low |
| Publish each change's state in a file on `origin` | Readable with the machine asleep | A new store and a new write on every state change; the requirements keep the claim on `origin` as it is | high |
| Build a remote state on this machine from the probe's `where` and `icon` | No probe change | A second derivation against ADR 0017 decision 1, and no stages to draw | medium |
| Pass the probe's entry whole to the board | Simplest | The rows would carry `stageResults` and another machine's folder, against ADR 0053 decision 1 | low |
| Count a remote line waiting for the owner in the Now box | One rule for every line | The Now box and the counts press to panels a remote change has none of; the requirements keep them to this clone | low |
