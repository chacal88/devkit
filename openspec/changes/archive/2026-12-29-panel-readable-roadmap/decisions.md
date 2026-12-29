<!-- devkit-stage decisions result=passed attempt=1 commit=9e83114eef40ee754282b8e985dfe999642f27d8 -->
# Decisions and ADRs

- ADR: `docs/adr/panel-readable-roadmap.md` — The roadmap panel shows one roadmap at a time, counts what the roadmap file leaves unticked, and names each line by a short title the board carries

One record holds the six decisions: they are one screen, approved as one mock, and amend the same
records. It is `proposed`; the owner's plan approval decides.

## Each decision

| # | Decision | Record | Why | Sentence it meets or amends |
| --- | --- | --- | --- | --- |
| 1 | "Left" is the file's unticked lines | needed (decision 1) | changes what a contract of two packs says | Extends `docs/adr/0042-coordination-panels.md:56`, "per roadmap, its name, the archived and total counts". The two counts keep their meaning. No record's sentence says "left" is their difference; `openspec/specs/devkit-panel/spec.md:46` does and gets a delta |
| 2 | The board gains keys | needed (decision 2) | grows the same contract | Extends the list at `docs/adr/0042-coordination-panels.md:55-57`. Keeps `:64-65`, "the pane parses neither the text board nor a roadmap file nor a run file", and `:84`, "No other source" |
| 3 | Titles and sentences in the roadmap file, translations in a data file | needed (decisions 3 and 4) | a file format every project writes; hard to take back once lines use it | Amends `docs/adr/0039-multi-roadmaps.md:49`, "in the format `parseRoadmap` reads today" |
| 4 | One roadmap at a time; a press unfolds | needed (decision 6) | contradicts sentences on what the pane draws | Amends `docs/adr/0042-coordination-panels.md:53-54`, "The pane draws who acts, the stage dots and the stage count from that entry alone", and `docs/adr/0056-change-state-other-machine.md:56-60`. The dropped boxes, the order of the rows and the look of the mark are plan-level: easy to undo |
| 5 | A claim by another machine wins over a worktree here | needed (decision 5) | changes which machine a change is shown on: a roadmap line on both boards (the text board only in a project with `openspec/roadmap.md`); a change no roadmap lists in the JSON board's `outside` key only | Amends `docs/adr/0042-coordination-panels.md:62-63`, "so a row's state entry and the state command's entry for that change are equal". Applies the state rule of `docs/adr/0056-change-state-other-machine.md:49-54` (that machine's answer, else `null`) to a row whose change has a worktree here too; that rule says what state a remote row carries, not which row is remote. Keeps `docs/adr/0042-coordination-panels.md:60-61`, "One classifier feeds the text board and the JSON board". Follows `docs/adr/0020-a-change-can-run-on-another-machine.md:36-37`, "The branches on `origin` are the one record of which change is open where" |
| 6 | The row's label is the short title | needed (decision 6) | contradicts an accepted decision | Amends `docs/adr/0059-session-titles-show-stage.md:126-127`, "`state.title`, the board, the state command, the status line and the panels are unchanged", for the roadmap panel only |

Plan-level, with no record: the exact syntax, path and shape of the titles and the data file; the names
of the new keys; the labels; which roadmap is selected on open; the cause of each row outside the
roadmaps.

## Sentences contradicted

| Sentence | Where | What changes |
| --- | --- | --- |
| "The pane draws who acts, the stage dots and the stage count from that entry alone" | ADR 0042 decision 1, `:53-54` | the roadmap panel draws no dots and no who acts |
| "so a row's state entry and the state command's entry for that change are equal" | ADR 0042 decision 2, `:62-63` | not for a row decision 5 moves while a worktree of it is here: a roadmap line on both boards, a change no roadmap lists in the JSON board's `outside` key |
| "in the format `parseRoadmap` reads today" | ADR 0039 decision 1, `:49` | an optional title per line, an optional name and sentence per roadmap |
| "draws its stage, who acts, the stage count, the dots and the time, after the words `open on <machine>`, with no press and no Open link" | ADR 0056 decision 3, `:57-58` | state in words, stage and count when unfolded, a press that only unfolds; still no Open |
| "The Now box, the counts, the line of who owes the next action and the band count only the states of this clone's rows" | ADR 0056 decision 3, `:59-60` | the banner replaces the first three and counts a remote line as in progress, never as waiting for the owner; the band is unchanged |
| "`state.title`, the board, the state command, the status line and the panels are unchanged: ADR 0017 decision 4's form" | ADR 0059 decision 11, `:126-127` (also its header, `:19-21`, and the Note at `docs/adr/0017-a-change-state-is-derived-in-one-place.md:18`) | `state.title` keeps its form; the roadmap panel's label is the short title |

`docs/coordination-design.md:268-269` ("the only presses open a detail or a document, or refresh") is a
design page, not a record: the plan edits it.

## ADR 0056 is `proposed`

This change does not edit it in place. It belongs to a delivered change, has its number, its rules are
in the specs and the code, and the owner accepted its amendments of ADR 0042 on 2026-12-07
(`docs/adr/0056-change-state-other-machine.md:19-23`). The `adr-authoring` rule is that an amendment is a new record
naming the one it changes, so the new record does that. Its status line stays as it is: only the owner
accepts a record.

## For the plan

- **`/devkit status` moves too, for roadmap lines only, in a project with `openspec/roadmap.md`.** Decision 5 changes the one placing both boards
  share (ADR 0042 decision 2, `:60-61`), so the text board's row of a roadmap line another machine claims
  moves, while `requirements.md` lists the text of `/devkit status` as out of scope. The plan states this
  exception and the owner approves it with the plan; keeping that row as it is would need a second
  classifier. A change no roadmap lists moves only in the JSON board's `outside` key: the text reads no
  claim for it, keeps its row and gains no network read. With no roadmap nothing moves.
- **`classifyLines` also feeds the run.** Its lines decide places, declared ends and what a run drives.
  The record keeps those unchanged, so the plan says how the placing changes without them.
- **The band and the change panel's "› Roadmap"** keep the archived count, which is not the new "left".
- **The banner's figure.** The mock counts `panels-owner-look` as in progress; the board reads that line as
  ready, so the real screen shows one change fewer than the mock unless the plan joins the two.
- **Notes on the amended records.** `design.md` gives the wording of the `Amended by` header line and the
  Note for ADRs 0017, 0039, 0042, 0056 and 0059, for the owner to approve; no Decision text is edited.
