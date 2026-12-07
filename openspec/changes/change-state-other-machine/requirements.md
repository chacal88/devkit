<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> A change open only on another machine reads `open on <machine>` with no state, stage or dots, on the board and in the panels. Publish the change's state where the other machine can read it and draw it.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- A1: The place the other machine reads is the probe it already answers: `roadmap-loop.mjs status --json`, asked over ssh for each machine of the `machines` setting (`askMachines`, remote-worker D-4). No new file, no store on `origin`, no change to the claim on `origin`. (Source: roadmap line; `statusJson` and `askMachines` in `roadmap-loop.mjs`.)
- A2: The state published, for a change the answering machine claims on `origin` or holds a place for, is the entry the `state` command prints for that change (`stateEntryOf`, built by `stateEntries`), with `root` set to null, because the other machine's folder means nothing here. Every other change of the answer prints `state: null`. (Source: ADR 0017 decision 1; change-state-stage-results D-4; ADR [change-state-other-machine] decision 1 as amended on 2026-12-07.)
- A3: A machine that does not answer, or answers with an older probe that carries no `state`, still reads `open on <machine>` with no state and no error line: today's row. (Source: remote-worker D-4, which already treats an unanswered machine as no facts.)
- A4: A row open on another machine has no press and no Open link: the pane has no way to switch to a session or a folder on another machine. (Source: coordination-panels D-6, "a line on another machine has none".)
- A5: The text board's remote row keeps its words (`where` from the same probe); this change adds nothing to the text board. (Source: the request names the board's state, stage and dots, which only the JSON board and the panels carry.)
- A6: The Now box and the owner counts keep counting the changes of this clone only. (Source: they press to a change's panel, which a remote change has none.)

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `roadmap-loop.mjs status --json` prints, for each change this machine claims on `origin` or that is placed here (a place held for it in one of this clone's run files), a `state` key holding that change's state entry as the `state` command prints it, with `root` null, and `state` null for every other change; when the states cannot be read, every `state` is null, and the other keys of each entry (`id`, `where`, `icon`, `waitsForPlace`) are unchanged.
- AC-2: In `status --board`, an in-progress row open on another machine whose machine answered with a `state` carries that entry in its `state`; the entry has no `stageResults` and a null `root`, as a row of this clone has no `stageResults`.
- AC-3: A row open on another machine whose machine did not answer, or answered with no `state`, has `state` null, and the board is otherwise the same as before.
- AC-4: A row of this clone is unchanged: its `state` is still built from its own action, and no ssh probe is made for it.
- AC-5: The pane draws a row open on another machine that carries a state with its stage title, who acts, the stage count, the dots and the time the state began, and the words `open on <machine>`; it draws no press and no Open link. With no state it draws the row of today.
- AC-6: The Now box and the counts of who owes the owner ignore a row open on another machine.
- AC-7: Per selected change (a change the probe computes a `state` for, AC-1), the branch's `roadmap-loop.mjs status --json` adds at most 8 cpu-s (user plus sys), 400 git calls and 6 gh calls over the base's `status --json` on the same repository, measured as one back-to-back pair of the two commands with the load recorded; the git and gh call counts decide, the cpu-s is recorded beside them. A probe on a machine with n selected changes costs the base plus n times that. The real run of task 1.6 records each pair and states pass or fail for each of the three figures.

AC-7 was added on 2026-12-07 by the coordinator, as the owner's delegate, from the loaded timing of
`proof/timing-loaded.txt` (two alternating base and branch pairs, about 6 to 7 cpu-s, 330 git calls and
5 gh calls per selected change); the probe's 15 s limit (`STATE_TIMEOUT_MS`) is context, not the bound.

AC-1 and A2 were narrowed on 2026-12-07 (the owner's word, given through the coordinator, recorded in
ADR [change-state-other-machine] as its second amendment): the real run showed one change's state costing
about 10 s under load, so the probe computes a state only for the changes its machine holds. AC-1's
failure clause was set on 2026-12-07 by the coordinator, as the owner's delegate, to the accepted ADR's
words (decision 1's last sentence and its consequence on an unreadable change): when the states cannot be
read, every `state` is null. The clause it replaces kept the other changes' states.

## Out of scope

- A press-to-open or a change panel for a change of another machine.
- The text board's row, the claim on `origin`, the `machines` setting and the way the probe is asked.
- The stage results (the change panel's own read) of a change on another machine.
