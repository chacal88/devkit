<!-- devkit-stage mockup result=passed attempt=1 commit=9e83114eef40ee754282b8e985dfe999642f27d8 -->
# Mock-up

## Screens

| Screen | File | Data |
| --- | --- | --- |
| Roadmap panel of the side pane, `pt-BR`, about 400 px | `mock/roadmap.html` (the screen to approve; opens from the file system, fetches nothing) | the six roadmap files at `9e83114e` (open and ticked lines, full text of each open line) and `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR` of this clone (`outsideLines`, delivered ids, changes outside the roadmaps) |

Source of the direction: `mock/roadmap-panel-proposal.widget.html`, the fragment the owner approved
as direction. It needs host CSS variables and an icon font, so it does not open alone; it is kept as
the recorded starting point and is not the screen to approve.

A press in `roadmap.html` selects a roadmap or unfolds a row. Refresh, `Abrir a change` and `Como usar`
 are drawn but do nothing in the file. The second block of the page, `Estados que hoje não aparecem`
, is not part of the screen: its rows show the forms no line has today and are illustrative.

Counts drawn (open lines of the file, of all lines): Coordenação 9 of 101, Painel 3 of 17, Geral 1 of
74, Testes 0 of 21, Entregas 0 of 111, CompozyOS 0 of 5.

The Portuguese names, titles, descriptions and roadmap sentences were written for this mock; each
follows the English text of its line. The full text of a line is the real one, with one machine name
replaced by a neutral sample (`linux-box`). Machine names of claimed changes are drawn as `outra máquina`
; the pane would draw the recorded name.

## Elements

Row kinds are those of `plugins/panel/hooks/rows.tsx`; `new` means a row kind or field it does not
have yet, still built from `Box`, `Text` and `Button`.

| Element | AC | Drawn with |
| --- | --- | --- |
| Title `devkit · roadmaps` with `› Atualizar` | AC-5 | `title` row; its `Button` loses `plain` |
| Banner with the figures of every roadmap, once (`Nada espera você · 2 changes em andamento`) | AC-7 | `box` row with one `text` |
| Picker, one choice per roadmap with its open count; `⌄` and a fill on the selected one | AC-1, AC-5, AC-10 | new: wrapping `Box` of `Button`s (`wagons` wraps, but draws `Text` chips) |
| Roadmap sentence | AC-4 | `text` |
| `Faltam N de M` / `Falta 1 de M` / `Tudo entregue · M de M`, with the file name | AC-2, AC-7 | `heading` (`right` holds the file name) |
| `Nada em aberto neste roadmap.` | AC-7 | `caption` |
| Open line: title button, state on a tint under it | AC-3, AC-5 | new: `line` with a state tint (`Text backgroundColor`) as its second row; waiting-for-you rows use the `line` tint |
| Unfolded line: description, stage, `› Abrir a change`, full text, id | AC-3, AC-5 | `text`, `caption`, `Button`, `Code` or `caption` for the text and id |
| Line on another machine: unfolds with no Open press | AC-8 | the same row without the `Button` |
| `› N entregues sem registro próprio`, unfolds to the ids (likewise `arquivada, falta marcar a linha` and `começada no roteiro anterior`, only when there are any) | AC-9, AC-5, AC-10 | `heading` with a press, then `caption`/`line` rows |
| `› Ver as N já entregues`, unfolds to the first 20 archived ids and the rest as a number | AC-5, AC-7 | `heading` with a press, then `line` rows (as today's Archived fold) |
| `Fora dos roadmaps`, its count and one-line explanation, once; only the row of this clone is pressable | AC-7, AC-5, AC-8 | `heading`, `caption`, `line` |
| `› Como usar` and `comandos` | AC-5 | `heading` with a press |
| `Atualizado há 1 min · próxima em 4 min` | | `foot` |
| No chip per round anywhere | AC-6 | nothing drawn |
| Every label above | AC-10 | the mock shows `pt-BR`; the `en` table is the plan's |
| Counts equal to the files | AC-11 | proven by the real run, not by the mock |

The press mark is one and the same everywhere: an outlined button whose label starts with `›` (or
`⌄` when open or selected). No other element has the outline or the glyph. The mock puts the glyph at
the start, as today's `› Como usar` does, not at the right edge as the fragment did.

## What today's screen has and this one drops

- The Now box (who acts, the first change waiting, its reason): replaced by the one-line banner.
- The five-figure counts line and the who-owes line: folded into the banner.
- The places line (`até N changes ao mesmo tempo` / `sem execução em andamento`) and the `N de P` of
  In progress.
- The rounds strip.
- The group headings with their counts (Em andamento, Prontas, Esperando, Travadas), repeated per
  roadmap: each row now says its state; rows are ordered waiting for you, in progress, stuck, ready,
  waiting.
- The `próxima da fila` mark on the first ready line.
- The stage dots, the time in the current stage and `Claude age / você age` on a row: the stage is
  one line inside the unfolded row.
- The six boards in one list: one roadmap at a time.

## Open for the owner

- `panels-owner-look` and `roadmap-panel-outside-lines` are drawn as in progress by this change. The
  board today reports them as ready and lists `panel-readable-roadmap` outside the roadmaps, because
  the change's id is no line's id. The mock keeps that outside row as the board gives it.
- A row outside the roadmaps with no checkout in this clone reads `branch sem mescla`, the machine
  that claimed it and the date of the branch's last commit (`parado desde`), not `em andamento`: the
  board knows only that the branch exists. The date is a key the board does not print yet. The
  banner counts only the changes on roadmap lines.
- Outside rows have no description, so those of other machines are plain text with no press.

## Owner's approval

- Date: 2026-12-28
- Owner's words: `Aprovo o mock`
