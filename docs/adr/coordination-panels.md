# ADR [coordination-panels]: The panels read the change state, a JSON board of every roadmap and the files of the change shown and of the session's own change

- Status: accepted
- Accepted by: the owner, on 2026-11-29, in the approval of the plan of change coordination-panels (openspec/changes/coordination-panels/approval.md)
- Date: 2026-11-29
- Change: coordination-panels
- Number: none; this record follows the release-note rule (ADR 0034 (0034-release-at-merge.md),
  decision 3), so the delivery of its change gives it the next free number on the base and rewrites
  its citations outside `openspec/changes/`
- Relies on: ADR 0010 (0010-openspec-as-the-harness.md), decision 3, a loop over files that keeps
  no stored state, and decision 7, the old panel stays until the round that replaces it; ADR 0039
  (0039-multi-roadmaps.md), decision 1, the named roadmaps and the name `default`
- Amends: ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 1, "the panels read
  the command": the panels read the change loop's state command for each change's state, and two
  more sources this record names, each for what the state does not carry

## Context

ADR 0017 decision 1 derives a change's state in one place and has the panels read the change loop's
state command (`node plugins/openspec/hooks/change-loop.mjs state`), so the board, the session title
and the panels give one answer. The read-only panels of `coordination-panels` are drawn from the
mocks the owner approved in `orchestrator-replan` (D-6 of `docs/coordination-design.md`), and three
of their elements need facts the state does not hold:

- The roadmap coordinator's panel draws, per roadmap, the groups In progress, Ready to start,
  Waiting for another change, Stuck and Archived, the counts and the rounds. Today only the text
  board of `plugins/openspec/hooks/roadmap-loop.mjs` (`boardOf`, fed by `classifyLines`) sorts the
  changes into those groups. A pane that parsed the text board or the roadmap files would be a
  second classifier that can disagree with `/devkit status`, the disagreement ADR 0017 removed.
- The change coordinator's panel marks each stage done, not applicable or pending. The state
  carries the current stage and the list of stages, not each stage's result; the stage files'
  results are what `node plugins/openspec/hooks/flow-check.mjs <id> --json` reports.
- The stage detail shows the phases with their tasks done out of total, the open tasks of the
  current phase, the gate command and the stage's attempt. These are in the change's `tasks.md` and
  in the `<!-- devkit-stage ... attempt=<n> -->` header of its stage file, and in no command.

The grill of this change (2026-11-29, answered by the coordinating session on the owner's
delegation) kept `change-loop.mjs state` unchanged (question 7), let the roadmap loop gain a JSON
form of the board with one classifier for text and JSON (question 6), and let the stage detail read
`tasks.md` and the stage file of the one change the panel shows, as a written exception (question
11).

## Decision

1. **Each change's state comes from the state command.** The pane reads every change's state,
   reason, stage, phase and list of stages from `change-loop.mjs state`, as ADR 0017 decision 1
   says, and draws who acts, the stage dots and the stage count from it alone. The command is not
   changed.
2. **The roadmap panel reads a JSON board.** `roadmap-loop.mjs` prints the board as JSON (the flag's
   name is the plan's): per roadmap, its name, the archived and total counts, the run's places or
   none, the rounds with their delivered and total counts, and the five groups, a waiting change with
   the id it waits for and a stuck one with its reason. One classifier feeds the text board and the
   JSON board, so a change sits in the same group in both. The JSON board is a contract between the
   openspec pack, which prints it, and the panel pack, which reads it: the pane parses neither the
   text board nor a roadmap file nor a run file.
3. **The change panel and the stage detail read more sources, for the change shown.** For the
   change the change panel shows, and for no other, the pane runs `flow-check.mjs <id> --json` for
   each stage's result, and reads the `devkit-stage` header of the stage file for the stage detail
   and the summary line of `openspec/changes/<id>/proposal.md` for the panel's header. It reads
   `openspec/changes/<id>/tasks.md` for the change shown and, on every refresh, for the session's
   own change (the change whose id is the branch of the session's worktree), whose state it also
   reads on every refresh: the band above the prompt box shows that change's phase and task counts
   whatever panel is open. The pane reads the project's `openspec/config.yaml` for the help panel's
   "This project" lines and for the driver and ship mode in the change panel's header. `flow-check.mjs <id> --json` gives each stage's name and
   reason in the pack's language through its `titleText` and `reasonText` fields (and
   `next.reasonText`), which this change adds beside the unchanged English `title` and `reason`; the
   pane draws those, falling back to `title` and `reason`. At a press on a document's name, the pane also reads that one
   file of the change shown (`openspec/changes/<id>/<file>` under the root its state names) and
   draws it in the second pane; it is read at the press only, never on a refresh or a timer, and
   dropped when the pane closes. These are
   facts the change's files already hold, read on each refresh and stored nowhere; they never
   decide a change's state, which stays decision 1's. The exception is written in the spec delta of
   the panels' capability.
4. **No other source.** The pane runs neither `conduct-check` nor `deliver-check`, reads no
   transcript, and keeps nothing between reads but the time of its last read. Every command it runs
   receives `--lang` set to the pack's `language` option.

## Consequences

- Positive: the roadmap panel and `/devkit status` sort every change by one classifier, so they
  cannot disagree; the state stays derived in one place; the pane holds no parser of the roadmap's
  Markdown.
- Negative: the JSON board's fields are a contract two packs share, so a field renamed in the
  roadmap loop breaks the pane (Mitigated: the board carries a `version`, as the loop's other JSON
  outputs do, and the panel's tests read a fixture of it). The stage detail parses `tasks.md` and a
  stage header, a second reader of formats `flow-check.mjs` already reads (Accepted: for the change shown
  and the session's own, on display only; the format is the schema's and changes with a change that names it). A change open
  only on another machine has no state on this clone, so its line has no dots and no stage count
  (Accepted: the probe's object, out of scope).
- Neutral: the old pane's buttons are no longer drawn in this change, as ADR 0010 decision 7 and D-11
  of `docs/coordination-design.md` set; deleting its files stays with `coordination-cleanup`.

### Review trigger

The state command gains each stage's result or the tasks of the current phase (then decision 3's
reads go back to the command); a third pack reads the JSON board; the owner asks the panels to show a
time no command gives.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Add each stage's result and the phase's tasks to `change-loop.mjs state` | One source, ADR 0017 decision 1 kept to the letter | The grill kept the state command unchanged (question 7); every reader of the state, the status line and the title included, pays for a detail only one panel draws | medium |
| The pane parses the text board of `/devkit status` | No new output in the roadmap loop | The text is translated and padded for people; a wording change breaks the pane silently | low |
| The pane reads `openspec/roadmap.md`, the named roadmaps and the run files itself | No dependency on the roadmap loop | A second classifier of the groups, which can disagree with `/devkit status`, the split ADR 0017 removed | medium |
| The stage detail shows only what the state carries | No exception to ADR 0017 | Loses the phases, the open tasks and the gate command the approved mock draws | low |
| A stored per-change file the panels read | Fast reads | A stored state ADR 0010 decision 3 and ADR 0017 reject | medium |
