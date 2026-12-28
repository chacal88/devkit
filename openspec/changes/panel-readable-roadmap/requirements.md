<!-- devkit-stage requirements result=passed attempt=1 commit=9e83114eef40ee754282b8e985dfe999642f27d8 -->
# Requirements

## Request

> Make the devkit panel's roadmap screen explain itself. Closes the roadmap line `panels-owner-look` of `openspec/roadmaps/panels.md` (the owner's look happened on 2026-12-24 and its result is this request); adds no nit lines.
>
> The owner's findings, spoken while he looked at the pane, then confirmed by his typed `Está no caminho` to the proposal:
>
> 1. The roadmap screen stacks six boards in one list. He wants one roadmap at a time, picked at the top, each choice showing its count of open lines.
> 2. Nothing looks pressable. Every press needs a visible mark, and every item (in progress, ready, waiting, stuck) opens and shows its own description.
> 3. The counts are wrong. The board counts a line as done only when an archive folder has its id (`ARCHIVED_CLASSES` in `plugins/openspec/hooks/roadmap-loop.mjs`, `boardJsonOf`), so a line ticked without a change of its own, or delivered inside a package, shows as pending. Measured on `main` `116aa349`: `coordinator` shows 48 left with 9 open lines, `suite` 9 with 0, `train` 6 with 0, `panels` 6 with 3, `compozy` 1 with 0 (`claude-md-four-loops`, ticked by hand), `default` 5 with 1. The count the owner reads must equal the roadmap file's open lines; decide in the plan how `archived-unticked` and ticked-unarchived lines are told apart from it.
> 4. "Faltam N" must be followed by the names of what is left. Each roadmap shows one sentence saying what it covers, and each line a short plain title in the person's language with the full text on a press. Today only the kebab-case id is drawn; the line's text is in the roadmap file and the board JSON does not carry it. Say in the plan where the short title and the roadmap's sentence come from (a field of the roadmap file, the line's own text, or another source) and what a line without one shows.
> 5. The rounds strip (`◐ 30 6/13 · ◐ 53 1/2 ...`, one chip per `## Round` heading) means nothing to him: off the main screen.
> 6. The summary line `entregues 254 · trabalhando 1 · ...` sums every board but sits inside the first; the first board says one change is in progress while its own group says 0; the empty groups (`Esperando outra change · 0`, `Travadas · 0`) repeat in every board; `As 1 changes` is a wrong plural.
> 7. Stale rows: `item-sessions-other-machines` is drawn as open on one machine while it runs on another, and `Fora dos roadmaps · 5` lists old unfinished branches. Find the cause before calling either a defect; fix what is one, and say in the plan what is not.
>
> Acceptance, in the owner's words by effect: a person who opens the pane with no context understands, only by looking, what each roadmap is, what each open item is, where it stands and what can be pressed, without asking anyone.
>
> The proposal the owner approved as direction is an HTML fragment drawn with host CSS variables, with today's real open lines; it is copied into the change's `mock/` as the starting point of the mock-up stage. The screen-designer redraws it as a file that opens alone and uses only what the pane can draw (`plugins/panel/hooks/rows.tsx`: Box, Text, Button, Code, Markdown). The Portuguese titles and sentences in it were written by the coordinator as examples, not by the owner. The current screen follows the earlier approved mock element by element (`openspec/changes/archive/2026-11-29-coordination-panels/mock/Manager.dc.html`), so this change replaces that design for the roadmap screen; the plan quotes what ADRs and specs require of the panel before changing it.
>
> Done: a boarded pull request, with the mock approved by the owner, tests for the count rule on each kind of line, and a real headless run of `/devkit-panel status roadmap` on this repository in `evidence.md` showing the counts equal to the files.
> 
> Scope addition (the owner's typed `Caminho curto` of 2026-12-24 in the coordinating session, relayed to this change's session): this change also takes the roadmap line `roadmap-panel-outside-lines` of `openspec/roadmaps/panels.md`, so it closes with `panels-owner-look`. The new roadmap screen draws each roadmap's `outsideLines` (ticked but not archived, archived but not ticked, begun under the previous script), in the plainest form that fits the "explains itself" criterion, and the mock put to the owner shows them.

## Assumptions

Classification: domain=process type=feature flags=[ui, contract] (confirmed by the request: a screen
changes, and the JSON board of `plugins/openspec/hooks/roadmap-loop.mjs status --board` gains keys)

- A line's short title and a roadmap's one sentence are written in English in the roadmap file
  (`openspec/roadmap.md`, `openspec/roadmaps/<name>.md`) and translated in a per-language data file
  beside the roadmap files, as the panel's message tables (`plugins/panel/hooks/text.ts`) hold
  `pt-BR` and `en` labels; the owner left the choice to this session (question 1). The plan names
  the exact syntax in the roadmap file and the data file's path and shape.
- The pane still reads only the JSON board (ADR 0042): the titles, the sentences and the lines' own
  text reach it as keys of `status --board`, in the language of `--lang`.
- A line with a translation shows it; one with only an English title shows that; one with neither
  shows its id as the title. The unfolded item always shows the line's own text and its id.
- This change writes the title and a short description of every line open today and the sentence of
  each of the six roadmaps, in both languages; the owner reads them in the mock before approving it.
  Delivered lines get none.
- Only the JSON board and the panel change their count. The text of `/devkit status` already counts
  a ticked line as done (`DONE_CLASSES` in `plugins/openspec/hooks/roadmap-loop.mjs`) and stays.
- The tick still gates nothing: which line may start is decided as today
  (`openspec/specs/roadmap-coordination/spec.md`, "A roadmap line is started only when its
  dependencies are archived").
- On open the pane selects the roadmap that lists the session's change; with none, the first roadmap
  with an open line; with none open, `default`.
- Whether the Now box, the places line, the who-owes line and the folded Archived list stay on the
  roadmap screen is decided by the mock the owner approves; the approved direction replaces the
  first three by one banner line and keeps a row that unfolds the delivered lines.
- A change claimed by another machine (`x-devkit-machine` in its `.openspec.yaml` on `origin`) reads
  as in progress on that machine, with no Open press, also when this clone holds a worktree of it.
- The block of changes outside the roadmaps follows
  `openspec/specs/devkit-panel/spec.md` ("The roadmap panel draws the changes outside the
  roadmaps"): an unmerged branch named after its change folder stays there by design. The plan
  states the cause of each row seen on 2026-12-24 and fixes only what it shows to be a defect.
- `/devkit-panel status roadmap` prints the roadmap screen as the pane shows it: the picker with
  every roadmap's count, then the selected roadmap.

## Acceptance criteria

- AC-1 `one-roadmap-at-a-time`: the roadmap screen draws one choice per valid roadmap, each with its
  count of open lines, and the sections of the selected roadmap only; a press on a choice selects
  that roadmap.
- AC-2 `count-equals-the-file`: for each roadmap, the count of what is left in the JSON board and on
  the panel equals the number of unticked lines of that roadmap's file, with a test for each kind
  of line: ticked and archived, ticked with no archive folder, archived and unticked, open in a
  checkout, claimed by another machine, waiting, stuck, ready, and begun under the previous script.
- AC-3 `left-lines-by-name`: the count is followed by the open lines, each with its short title, its
  state in words and a press that unfolds the line's description and id; a line with no title shows
  its id.
- AC-4 `roadmap-sentence`: the selected roadmap shows one sentence saying what it covers, in the
  person's language when the translation exists.
- AC-5 `press-marks`: every element a press acts on carries the same visible mark, and no other
  element carries it.
- AC-6 `no-rounds-strip`: the roadmap screen draws no chip per round.
- AC-7 `figures-in-their-place`: a figure summed over every roadmap is drawn once, outside any
  roadmap's section; the selected roadmap's figures count only its own rows; a group with no row is
  not drawn; a count of one reads in the singular.
- AC-8 `other-machine-row`: a change claimed by another machine reads as in progress on that
  machine, with no Open press, when this clone also holds a worktree of it.
- AC-9 `outside-lines-drawn`: the selected roadmap lists its lines ticked but not archived, archived
  but not ticked, and begun under the previous script, each kind named in plain words.
- AC-10 `labels-in-both-languages`: every label the screen adds exists in `pt-BR` and `en`.
- AC-11 `real-run-counts`: a headless `/devkit-panel status roadmap` run on this repository prints
  the six roadmaps' counts equal to the unticked lines of their files.

## Answered by triage

1. [project rules] Does a press that only unfolds the description of a line open on another machine need an owner decision? → No: unfolding is an allowed press and the line still gets no Open link; the spec delta rewords "with no press" (source: `docs/adr/0056-change-state-other-machine.md:56`)
2. [end effect] What does `/devkit-panel status roadmap` print once one roadmap is drawn at a time? → The screen as the pane shows it: the picker with every count, then the selected roadmap (source: `openspec/specs/devkit-panel/spec.md:385`)
3. [edges] Is a roadmap with nothing open still a choice, and what does it show? → Yes, with 0; its sentence, a line saying all is delivered and the row of delivered lines (source: `openspec/changes/panel-readable-roadmap/mock/roadmap-panel-proposal.widget.html:49`)
4. [edges] May the board JSON grow by the lines' text and titles with no new limit? → Yes, inside the limits already written (source: `openspec/specs/devkit-panel/spec.md:338`)
5. [project rules] Is drawing the id only on the unfolded item already decided? → Yes, by the request and the approved direction; `openspec/specs/change-state/spec.md:536` gets a delta (source: `openspec/changes/panel-readable-roadmap/mock/roadmap-panel-proposal.widget.html:53`)

## Out of scope

- The text of `/devkit status` and the text board, but for one exception the plan states for the
  owner's approval: the row of a roadmap line another machine claims moves there too, because both
  boards share one placing.
- Which line may start, and the tick's meaning for it.
- The change panel, the stage detail, the help panel and the band, beyond a label they share.
- Deleting or archiving the old branches the outside block lists.
- Titles and descriptions for delivered lines.
