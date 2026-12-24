<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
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

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
