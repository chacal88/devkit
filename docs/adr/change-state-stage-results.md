# ADR [change-state-stage-results]: The state command carries each stage's result, and the change panel reads it there instead of running flow-check

- Status: accepted
- Date: 2026-12-06
- Accepted by: the owner, on 2026-12-06, typed in the session of change change-state-stage-results, answering the ADR acceptance the coordinator had relayed: the whole message, `Aceito o ADR, pode implementar`
- Change: change-state-stage-results
- Number: none; this record follows the release-note rule (ADR 0034 (0034-release-at-merge.md),
  decisions 1 and 3): the change carries a release note (`release.md`), so the delivery numbers this
  record once, at the merge, and rewrites its citations
- Relies on: ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 1, a change's state
  derived in one place and read by the panels through the state command
- Amends: ADR 0042 (0042-coordination-panels.md):
  - decision 1, its last sentence "What the state command prints is not changed": the state command's
    entry gains one field, `stageResults` (decision 1 below).
  - decision 2, "so a row's state entry and the state command's entry for that change are equal": a
    row's entry equals the state command's entry less `stageResults`, which the JSON board's rows never
    carry; every other field stays equal, and the rows print what they printed before.
  - decision 3, "the pane runs `flow-check.mjs <id> --json` for each stage's result": the pane reads
    each stage's result from the shown change's state entry and runs no `flow-check` (decision 2
    below). Decision 3's other reads (`tasks.md`, the proposal's summary line, a document at its press,
    the project's `openspec/config.yaml`) stand.
  - decision 4, "No other source": its list of what the pane never runs (`conduct-check`,
    `deliver-check`) gains `flow-check` (decision 2 below); the rest of decision 4 stands.
  - its first rejected alternative, "Add each stage's result and the phase's tasks to `change-loop.mjs
    state`": the stage results half is taken (Context below); the phase's tasks half stays rejected.

## Context

ADR 0042 let the change panel run `flow-check.mjs <id> --json` on every refresh for the change it
shows, because the state entry carried the current stage and the list of stages and no stage's result.
It rejected carrying the results in the state, for two reasons: the grill of `coordination-panels` kept
the state command unchanged (its question 7), and "every reader of the state, the status line and the
title included, pays for a detail only one panel draws". Its review trigger names this case: "The state
command gains each stage's result ... (then decision 3's reads go back to the command)".

The change `change-state-stage-results` (requirements of 2026-12-06, from the follow-up that
`coordination-panels`' plan and retro named) asks for it. Two facts make the second reason no longer
hold:

- The state command's read of a change already builds the report every result comes from:
  `nextAction` in `plugins/openspec/hooks/change-loop.mjs` calls `computeFlow` from
  `plugins/openspec/hooks/flow-check.mjs` once per change, and the `stages` field is already derived
  from the same facts (`appliedStages`). Carrying the results adds no process, no file read and no
  GitHub call: it maps that report, in the call's language, as `flow-check --json` maps it
  (`inLanguage`).
- The cost the record named is paid only by the state command. `next` and the JSON board's rows, the
  outputs the roadmap and the loop read in bulk, never compute or print the field. The status line and
  the session title read the state command and ignore fields they do not draw.

Meanwhile the panel pays a second `node` process per refresh, reading the same files and git a second
time, and two packs keep two parsers of the same stage results (the panel's `parseFlow` of
`flow-check`'s JSON, next to its parser of the state entry).

## Decision

1. **The state entry carries each stage's result.** Each entry of `change-loop.mjs state` (with or
   without `--change`) carries `stageResults`: one object per id of `stages`, in the same order, with
   `id`, `title`, `file`, `state`, `result`, `attempt`, `role`, `skills`, `reasonCode` and `reason`, the
   fields `flow-check --json` gives for that stage, `title` and `reason` in the call's `--lang` (its
   `titleText` and `reasonText`). It is `null` wherever `stages` is `null`. Only the state command
   computes it, from the report its own read builds; `next`'s action and the JSON board's rows carry no
   such field and print what they printed before.
2. **The change panel reads the results from the state entry.** The change panel, its Now box, its
   agents, its documents and the stage detail take each stage's result from the shown change's state
   entry (`state --change <id>`, which the pane already reads). The pane runs `flow-check` for no change
   and on no trigger. ADR 0042 decision 4's list of what the pane never runs gains `flow-check`.
3. **An older state draws no results.** A state entry with no `stageResults` (an older devkit-openspec)
   draws the stage rows by position, as a state with no results drew before this record, with no agent
   and no document, and with no error line. The pane never falls back to `flow-check`.

## Consequences

- Positive: one source for a change's stage results, the state command, as ADR 0017 decision 1 asks;
  one process fewer per refresh of the change panel; the panel pack holds one parser of the state entry
  and no parser of `flow-check`'s JSON.
- Negative: every reader of `state`, the status line and the listing included, receives one object per
  applied stage more JSON per entry. Mitigated: no process, file read or GitHub call is added (Context);
  the readers that do not draw it ignore it.
- Negative: the panel draws stage results only with a devkit-openspec that prints them. Accepted: the
  two packs ship together (`release.md`), and an older state draws as a state with no results drew
  before (decision 3), with no error.
- Negative: the stage detail's reason line reads the current stage's own reason, no longer
  `flow-check`'s `next.reason`. They differ only for a stage that failed and is retried (the stage's
  "failed" reason instead of the retry's) and for a change that ended (the line, absent before, now
  shows the stage's reason). Accepted: both say why the stage stands where it does.
- Neutral: `flow-check --json` keeps its output, its `titleText` and `reasonText` included; the
  panel's capture of it stays as the source its tests project stage results from.

### Review trigger

A second consumer needs the results of every change in bulk (then the JSON board's rows would carry
them, a cost decision 1 keeps off the board), or the panel needs the current phase's tasks from a
command rather than `tasks.md`.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
| --- | --- | --- | --- |
| Keep the panel's `flow-check` read (ADR 0042 decision 3 as it is) | No new field; no amendment | A second process per refresh reading the same files; two parsers of one result in two packs; the follow-up `coordination-panels` named stays open | low |
| Carry `stageResults` on the JSON board's rows too | Every surface gets the results | The board reads every in-progress change; its rows and their contract grow for a detail no board line draws; AC-4 of the change keeps the board byte-identical | medium |
| Turn `stages` into a list of objects | One field | Breaks every reader of `stages` as ids: the status line, the roadmap panel's dots, the band | high |
| Fall back to `flow-check` when the state carries no results | An older devkit-openspec still draws results | Keeps the second reader and its parser; the requirement says the pane never runs `flow-check` | low |
| A new command for the stage results | The state stays as it is | A second process again, the cost this record removes | low |
