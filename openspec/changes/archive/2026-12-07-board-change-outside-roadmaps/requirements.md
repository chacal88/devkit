<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> an unfinished change that no roadmap lists is in the text `status` under its outside-the-roadmap block and on no board of the panels. Give the JSON board that block and draw it.

## Classification

- ui: yes (a block in the roadmap pane; mock at `mock/Board.html`, approved as drawn by the coordinator on the owner's delegation).
- Script: `devkit-lite` (the roadmap-line change, additive, no capability rewrite).

## Assumptions

<!-- Each confirmed by the owner through the coordinator (relayed, not typed in this session). -->
- The text `status` output does not change; the JSON reuses the text board's own classifier (`boardPlaces`, the `outside.other` place), so text and JSON cannot disagree.
- `roadmap-loop.mjs status --board` gets one new top-level key `outside`, an array of `{ id, machine, phases, state }` with the same fields and the same state entry as `groups.inProgress` (D-22 of coordination-panels). `version` stays 1: an older pane ignores the key, a newer pane on an older loop sees no key and draws no block.
- "Outside" means: unfinished in this clone, or open on another machine through the claims, and listed by no roadmap. A change another roadmap lists is on that roadmap's board, never here.
- An outside change that is open only on another machine is drawn exactly as such a change is drawn today (`open on <machine>`, no state).
- An outside change joins the owes line (`N owe you, M working`) only while it is in progress; the header's five counts stay per roadmap.
- The block sits after the last board and before the owes line, with its heading and count; one line per change like an In-progress line; with none, the block is not drawn.

## Acceptance criteria

- AC-1 `json-outside`: with an unfinished change that no roadmap lists, `roadmap-loop.mjs status --board` prints it under `outside` with its `id`, `machine`, `phases` and `state`; with none, `outside` is an empty array.
- AC-2 `json-not-others`: a change another roadmap lists is not under `outside`; neither is a roadmap line that is ticked but not archived, archived with its line unticked, or begun under the previous script.
- AC-3 `json-survives`: an unfinished change whose action cannot be read does not make `status --board` fail (exit 0), and its row carries no state.
- AC-4 `text-unchanged`: no behaviour changes in the text `status` output.
- AC-5 `parse`: the pane's board reader returns the `outside` rows and reads a board with no `outside` key as an empty list.
- AC-6 `draw`: the roadmap pane draws "Outside the roadmaps" with the count after the last board and before the owes line, one line per change that presses to its change panel; with no outside change the block is not drawn.
- AC-7 `owes`: an outside change in progress counts in the owes line; the header's five counts do not change.
- AC-8 `additive`: no behaviour changes in the existing in-progress rows nor in the remote/claims branch of `collectRoadmap`.

## Out of scope

- The three kinds of roadmap line the text outside block also shows (ticked but not archived, archived with its line unticked, began under the previous script): they are lines of a roadmap, not unlisted changes. They go to Workflow follow-up as one roadmap candidate.

## Workflow follow-up

- One roadmap candidate for the retro: draw the three kinds of roadmap line the text outside block shows (ticked but not archived, archived with the line unticked, began under the previous script) on the boards.
