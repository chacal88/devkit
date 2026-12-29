# ADR [panel-readable-roadmap]: The roadmap panel shows one roadmap at a time, counts what the roadmap file leaves unticked, and names each line by a short title the board carries

- Status: accepted
- Accepted by: the owner, on 2026-12-28, in their own words: `Aprovo plano e ADR`
- Date: 2026-12-28
- Change: panel-readable-roadmap
- Relies on: ADR 0042 (0042-coordination-panels.md), decision 2, one JSON board from one classifier and
  no roadmap parser in the pane, and decision 4, no other source; ADR 0020
  (0020-a-change-can-run-on-another-machine.md), decision 1, the branches on `origin` are the one record
  of which change is open where, and decision 3, a change stays on its machine until its archive; ADR
  0010 (0010-openspec-as-the-harness.md), decision 2, a line starts when its `after:` dependencies are
  archived
- Amends:
  - ADR 0042 (0042-coordination-panels.md), decision 1, "The pane draws who acts, the stage dots and the
    stage count from that entry alone": the roadmap panel no longer draws the dots nor the who-acts label;
    its mark on a line that waits for the owner stays, and what it draws of a change's state still comes
    from that entry alone. The change panel is unchanged.
  - ADR 0042, decision 2: the list of what the board prints per roadmap grows (decisions 2 to 4 below),
    and "so a row's state entry and the state command's entry for that change are equal" does not hold
    for a change decision 5 below places on another machine while this clone holds a worktree of it.
    "One classifier feeds the text board and the JSON board, so a change sits in the same group in both"
    holds.
  - ADR 0039 (0039-multi-roadmaps.md), decision 1, "in the format `parseRoadmap` reads today": the
    format gains an optional title per line and an optional name and sentence per roadmap (decision 3
    below).
  - ADR 0056 (0056-change-state-other-machine.md, status `proposed`, its amendments of ADR 0042 accepted
    by the owner and its rules in force), decision 2, which says what state a row open on another
    machine carries: the rule now also serves a row whose change has a worktree here; and decision 3,
    what the pane draws of it, "with no press and no Open link", and which rows the figures count
    (decisions 5 and 6 below).
  - ADR 0059 (0059-session-titles-show-stage.md), decision 11, and ADR 0017
    (0017-a-change-state-is-derived-in-one-place.md), decision 4, as ADR 0059 amended it: `state.title`
    keeps its form, and the roadmap panel no longer labels a line with it or with the id (decision 6
    below).

## Context

The owner looked at the roadmap screen on 2026-12-24 and could not tell what each roadmap is, what
is left in it or what can be pressed (`requirements.md`, Request). The screen draws the mock approved
for `orchestrator-replan` (D-6 of `docs/coordination-design.md`) and refined in `coordination-panels`:
every roadmap in one list, each line by its id. On 2026-12-28 the owner approved the mock that replaces
it for this one screen (`mock/roadmap.html`): `Aprovo o mock`.

Three facts reach past the drawing:

- The board gives `archived` and `total`, and the panel shows their difference as what is left. A line
  ticked with no archive folder (done by hand, or inside another change) then counts as left:
  `coordinator` showed 48 left with 9 lines open in its file.
- The board carries only ids. A line's text is in the roadmap file, which ADR 0042 keeps the pane from
  parsing, and no file holds a short name or a translation.
- `classifyLines` reads a change unfinished in this clone before the claim on `origin`, so a worktree
  left behind here hides that the change is claimed by, and runs on, another machine.

The board is a contract of two packs, the roadmap file's format is one every project writes, and
several records fix what this screen draws; so these are decided here, together, for one screen.

## Decision

1. **What is left is what the file leaves unticked.** For each roadmap the JSON board gives the number
   of its lines not ticked in the roadmap file, and the panel shows that number as what is left. The
   pane never derives it from `archived` and `total`, which keep their meaning.
   - A line ticked with no archive folder is not left. It stays in `outsideLines`, and the panel lists
     it apart as delivered with no record of its own.
   - A line archived but unticked is left, because the file says so. The panel says "archived, the line
     still needs its tick".
   - A line begun under the previous script is left while unticked, and is listed apart too.

   The tick still gates nothing: which line may start is decided by the archive, as before.
2. **The board carries what the screen says.** It gains, per roadmap, the count of decision 1 and the
   roadmap's name for people and its sentence; per open line, its short title, its description when it has
   one and its own text; and, for a change outside the roadmaps that is not placed here, the date of its
   branch's last commit as this clone knows it, null when it does not or when the change is placed here.
   Names, titles, sentences and descriptions come in the language of `--lang`, as decision 4 says; a line's
   own text is printed as written, less its title. Keys are only added, so `version` stays 1. The pane still parses no
   roadmap file, and does not read the translations either.
3. **The file names the line, a data file translates it.** The roadmap file may hold a short title per
   line, and a name and one sentence per roadmap, in the language of the project's files (English here). A data file
   per language, beside the roadmap files, may hold the same texts in that language, and the
   descriptions. Neither changes a line's id, `after:`, tick or round. A title is part of its line, so a reader
   of the line's text reads it too; a roadmap file with none of them reads as before. The plan fixes the syntax, the path and the shape.
4. **Limits of the titles.** Whoever writes a line may write its title; no hook, checker or run requires
   one, writes one or decides anything from one. A line shows its title in the person's language, else
   the file's title, else its id. A roadmap with no sentence shows none, and
   one with no name shows the name of its file (`default` for the default). An unreadable or malformed data
   file counts as absent and never fails the board. A delivered line needs no title.
5. **A claim by another machine wins over a worktree here.** An unticked roadmap line whose change is
   unfinished, whose claim on `origin` names another machine, and for which no run file of this clone
   holds a place, is in progress on that machine on both boards, even when this clone holds a worktree of
   it; the text board does so only in a project with `openspec/roadmap.md`, since without it that board
   prints its "no roadmap" reply, as before, and reads no claim. A change no roadmap lists follows the same rule in the JSON board's `outside` key only: the text
   board reads no claim for it, lists it outside the roadmap with where it stopped, as before, and gains no
   read. In a project with no roadmap nothing moves.

   The claim and the held place are the two facts ADR 0056 decision 1 uses for what a machine publishes. A
   moved row takes its state as ADR 0056 decision 2 says, from that machine's probe, else `null`; never
   from the worktree here. A claim that names no machine, or cannot be read, moves nothing: the worktree
   here decides. A run file that is missing or cannot be read holds no place, so the claim wins. This is a
   rule of placing on the two boards; which changes a run starts or drives is not changed by this record.
6. **One roadmap at a time, by name, unfolded at a press.** The roadmap panel draws a choice per valid
   roadmap with its count, then the selected roadmap: its sentence, its count, and its open lines by
   short title, each with its state in words. It drops the Now box, the places line, the who-owes line,
   the rounds strip and the group headings.
   - A press on a line unfolds it: its description, its own text, its id and, when it has one, its stage
     and stage count. It no longer switches to the change panel. The unfolded line of a change in
     progress on this clone whose state was read has a press that opens the change panel, and so has the
     unfolded row of a change of this clone that no roadmap lists, when the pane holds its state. No other
     line or row has one: that of a change on another machine, because it is not open here, and a stuck line
     or one whose state was not read, because the board does not say that its change is open on this clone.
   - One banner holds the figures over every roadmap. A line on another machine counts there as in
     progress, and never as waiting for the owner.
   - Every press carries one visible mark, which nothing else carries. The pane stays read-only: the new
     presses select a roadmap or unfold a row, and the choice lives only in the session's memory.

## Consequences

- Positive: the number on the screen can be checked by opening the file; the text on the screen says
  what a line is; the pane still has one source and no parser; on the panel, a worktree left here
  no longer hides that another machine claims the change.
- Negative: `archived`, `total` and the new count do not add up when a line is ticked without an archive
  or archived without its tick, and surfaces that keep showing the archived count (the band, the change
  panel) give another figure than the roadmap screen. Accepted: each is named for what it counts, and
  `outsideLines` holds the lines that make the difference.
- Negative: a title and its translation can go stale or be missing. Accepted: the unfolded line always
  shows the line's own text, and a missing title falls back.
- Negative: the archive pull request's file rule (ADR 0003) lets the roadmap files pass and not the new
  data file. Accepted: a line a retro adds shows the file's title until a change writes its translation,
  or an approved proposal names the data file; the rule is not widened.
- Negative: the text of `/devkit status` moves such a roadmap line's row too, since both boards share one
  placing (ADR 0042 decision 2). Accepted: the opposite would be two classifiers. For a change no roadmap
  lists, the text says where it stopped here and the panel says the machine; accepted, since the text
  would need one more network read to say it.
- Negative: a machine whose name changed after it opened a change reads its own change as another
  machine's, unless a run file that can be read holds its place here. Accepted: ADR 0020 already makes the claim's name the
  record, and the row names the machine.
- Negative: the who-acts label, the time in the state, the rounds and a run's places leave this screen. Accepted by
  the owner with the mock; the change panel keeps the first two, and the board still prints the
  rounds and the places.
- Neutral: D-6 of `docs/coordination-design.md` ("the only presses open a detail or a document, or
  refresh") is no record, but this change updates it, as its mock is no longer the roadmap screen's.

### Review trigger

A title is wanted as a condition for a line to be accepted or started; a third language is asked for;
the text board is to show titles; the pane gains a way to open a change on another machine; the owner
asks again for the rounds or the places on this screen.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
| --- | --- | --- | --- |
| Keep `total` less `archived`, and tick or archive every odd line by hand | No new key | Work done inside another change never has a folder of its own, so the count drifts again | low |
| Count an archived, unticked line as delivered | Closer to what happened | The count no longer equals the file, which is the check the owner asked for | low |
| The pane reads the roadmap files for titles and text | No new board keys | ADR 0042 rejected a second parser that can disagree with `/devkit status` | medium |
| Use the start of the line's own text as its title | Nothing to write | The texts are long, technical and in English only; it does not explain itself | low |
| Both languages inside the roadmap file | One file to edit | Non-English prose in a Markdown file, which this repository's check refuses; every line grows | medium |
| Titles only in the data files, none in the roadmap file | The file's format is unchanged | A reader of the file sees no title, and a project with one language needs a second file | medium |
| A line on another machine keeps no press (ADR 0056 decision 3) | No amendment | The owner cannot read what that line is, which is the complaint | low |
| Remove the stale worktree instead of changing the placing | No rule change | Deleting is the owner's call, and the next one left behind misleads again | low |
| One record per decision | Shorter records | Six records amend the same sentences for one screen, approved as one mock | low |
