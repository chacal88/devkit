# devkit-panel

A side pane in the Claude desktop app that shows where the work stands: what is left on each roadmap, the change this session runs with its stages, the stage it is at, and the commands that work. It reads what the devkit-openspec scripts answer (the change state, a JSON board of every roadmap and the stage results of the change shown) and a few files of that change. It is read-only: it starts no session, writes no file, fills or submits no prompt and calls no tool; you type the commands in the conversation.

```bash
claude plugin install devkit-openspec@devkit --scope project
claude plugin install devkit-panel@devkit --scope project
```

Run at the project root, or add the pack to the project's `.claude/settings.json` (see [getting-started](../../docs/getting-started.md#1-opt-the-project-in)). The pack is a Claude Code mod (function hooks), so it loads in the Claude desktop app's bundled Claude Code; the guide is [docs/openspec-flow.md](../../docs/openspec-flow.md#the-panel-devkit-panel). It needs a devkit-openspec with `roadmap-loop.mjs status --board`; an older one, without that command or without the board's count of open lines, is one line on the roadmap panel saying to update it, and the change panel still draws.

## Where it draws

The pane draws only in an OpenSpec devkit project: a root whose `openspec/config.yaml` has a top-level `schema: devkit` or `schema: devkit-lite`, the same opt-in the hooks read. Elsewhere it shows one line and runs nothing. In a devkit project with no devkit-openspec scripts (neither the repository's own `plugins/openspec/hooks/` nor an installed devkit-openspec) it shows one line saying to install it, and runs nothing.

## The five screens

The layout is the one the owner approved as mocks: the roadmap panel's in the `mock/` folder of the change `panel-readable-roadmap`, the others in that of `coordination-panels` (each under `openspec/changes/`, then under `openspec/changes/archive/`). The main pane shows one of two panels; the second pane (`devkit-panel-detail`) opens only on a press, focused, and Esc closes it.

- **The roadmap panel** (`devkit · roadmaps`): one roadmap at a time, under a `› Atualizar` (`› Refresh`) press. From the top:
  - **The banner**, one line over every roadmap: the changes that wait for you, a stuck line among them, and the others in progress, those on other machines among them, an id on two roadmaps counted once (`1 change espera você · 1 em andamento`, `1 change waits for you · 1 in progress`). A line on another machine never counts as waiting for you, and a change outside the roadmaps counts in neither figure.
  - **The choices**, one per valid roadmap: its name and how many of its lines are left, the most left first. A press selects one. Until you do, the panel draws the roadmap that lists the session's change, else the first choice with a line left, else `default`, else the first choice. The choice lives in the session's memory and is cleared when the pane is opened again or when its roadmap leaves the board.
  - **The selected roadmap**: its sentence, when the board gives one; its count and file name (`Faltam 9 de 101`, `9 left of 101`; `Tudo entregue · 21 de 21`, `All delivered · 21 of 21`, followed by `Nada em aberto neste roadmap.`). What is left is the number of lines not ticked in the file, as the board gives it, never a subtraction of the archived count.
  - **The open lines**, each by its short title, else its id, with its state in words under it, in this order: `espera você` (`waits for you`); `em andamento` (`in progress`), with `esta máquina` or the other machine's name; `travada: <reason>` (`stuck`); `pronta para começar` (`ready to start`); `esperando “<title>”` (`waiting for`); then `arquivada, falta marcar a linha`, `começada no roteiro anterior` and `arquivamento em andamento` (`being archived`). A press unfolds a line: its description, its stage and stage count when its state gives them, its text as the roadmap file has it and its id. Only a line in progress on this clone with a state has `› Abrir a change` (`› Open the change`), which shows that change's panel; a line on another machine has none.
  - **Listed apart**, each row only when it has lines: the lines ticked with no archive (`38 entregues sem registro próprio`), archived and not ticked, and begun under the previous script. Each unfolds to what it means and the ids.
  - **The delivered lines**, folded: a press lists the first 20 with an archived change, how many more there are and how many are on the row with no record of their own.
  - **Outside the roadmaps** (`Fora dos roadmaps`), under whichever roadmap is selected and only when a begun change is on none: a row of another machine, or of a branch with no checkout here, reads `branch sem mescla · <machine> · parado desde <day>` (`branch not merged · <machine> · no commit since <day>`), each part left out when unknown, and has no press; a row with no machine, no day and no state is its id over `em andamento` (`in progress`), with no press; any other row unfolds to its stage and id, with the Open press when the pane holds its state.
  - `› Como usar` and the footer.

  Every element a press acts on starts with `› `, or with `⌄ ` when unfolded or selected, and nothing else does. The panel draws no round, no time in a state and no machine's name but another machine's. With no roadmap it says so in place of the banner, the choices and the lines. The names, sentences, titles and descriptions come from the board (see [Names for the board](../../docs/openspec-flow.md#names-for-the-board-the-lead-and-the-data-file)); the pane reads no roadmap or translation file.
- **The change panel** (`devkit · tech lead`): the change's id, the summary line of its `proposal.md`, the repository and branch, the driver and the delivery, a Now box with who acts and the next stages, one row per stage of the change's state marked done, not applicable, current or other, the agents of the flow with their stage's state, the documents present, `› Roadmap` with the archived and total lines of every roadmap (a press shows the roadmap panel), and `› Como usar`.
- **The stage detail**, a press on the current stage row: the stage's place and title, and for the implementation stage its phases with tasks done out of total, a bar, the current phase's gate command, the last green gate and the open tasks; who is in the stage with its skills; the stage's file. Its back link `‹ <id>` closes the second pane.
- **A document**, a press on a document's name (the change panel's Documents, or the stage detail's file): its text in the second pane, drawn as Markdown, read at the press from the worktree the change's state names, its first 400 lines and at most 90,000 characters, with a line saying where it goes on when it is longer, and its path as text in the footer. A file that cannot be read is one line with its path. Opened from the stage detail, its back link shows the stage detail again; opened from the change panel, it closes the second pane. The specs stage's folder is its path as text, with no press. The pane draws no link to a file.
- **The help panel**, a press on `› Como usar`: the commands that work (`/devkit change`, `/devkit roadmap`, `/devkit project`, `/devkit status`, `/devkit train`, `/devkit setup`), what to do when the flow waits for you, the symbols, and this project's driver, delivery, files' language and E2E command from `openspec/config.yaml`.

**Which panel first.** When the pane opens it reads the session's branch: a branch that is the id of a change whose folder `openspec/changes/<id>/` is in this worktree opens on that change's panel; `main`, a detached head, a branch with no such folder or a failed read opens on the roadmap panel. On the roadmap panel, the `› Abrir a change` press, drawn only on the unfolded line of a change in progress on this clone with a state and on the unfolded row outside the roadmaps of a change of this clone whose state the pane holds, switches to that change's panel and `› Roadmap` back to the same choice; neither opens a session.

## What it reads, and when

Every read is a devkit-openspec script run in the session's root with `--lang` of the pack's language, under one cap of 4 processes at once:

- `roadmap-loop.mjs status --board` (the JSON board of every roadmap), every read: each in-progress row on this clone carries its change's state entry less its stage results, so the roadmap panel needs no other read (the board's `outside` rows of this clone carry their entries too; a row open on another machine carries the entry its machine's probe answered, less its stage results and its folder; a row with no entry is drawn with no state);
- `change-loop.mjs state --change <id>`, once per id, with the board: the session's change and the change shown, and no other id; their own read wins over their row's entry, and its entry carries the change's stage results, which the change panel and the stage detail draw;
- once a change's state names its worktree: for the change the change panel shows, its `tasks.md` and `proposal.md` there; for the session's own change behind another panel, its `tasks.md` alone, for the band. A failed or rootless state read starts none of them, and the change panel shows one line instead of its stages;
- `git rev-parse --abbrev-ref HEAD` (with no `--lang`) when the pane opens, and the project's `openspec/config.yaml`;
- a document only at its press.

It reads when the pane opens, on `› Atualizar`, at the end of each of your turns and every 5 minutes, each only while the pane is open, one read at a time. A read that fails or passes its time limit keeps that read's last good answer drawn under its error line. A `gh` rate-limit line pauses the reads for 15 minutes and the footer says so. The footer says how long ago it read and when it reads next. Besides it, the change panel's Now box draws how long the change's state has lasted (`agora`, `12 min`, `5 h`, `2 d`, counted from the pane's own clock), read from the state's `since`; with no `since` nothing is drawn. The other time the pane draws is the day of the last commit of a branch outside the roadmaps, which the board gives. It runs no `deliver-check` and no `hostname`: this clone's machine is `esta máquina` (`this machine`), on the pane and in the text.

## The band, the command and the tool

- **The band** above the prompt, in a devkit project only: one line, the session's change with its stage, phase, tasks done out of total and who acts, else every roadmap's changes in progress, what waits for you and the archived lines out of the total; and `Abrir painel`, which only opens the pane.
- **`/devkit-panel`** toggles the pane. **`/devkit-panel status`** prints the screen the main pane shows, as text, from the last read; `/devkit-panel status roadmap`, `change`, `stage` or `help` prints that screen instead, and `/devkit-panel status roadmap <name>` the roadmap screen with the named roadmap (`default`, or a file's name under `openspec/roadmaps/`) selected, an unknown name answering one line with the names the project has (`change` and `stage` print `Nenhuma change lida.` with no change panel shown or its state not read yet, and the failed-read line when that read failed). It runs nothing and switches nothing; before any read it prints `Nada lido ainda.`; another word prints the usage line `/devkit-panel [status [roadmap [<name>]|change|stage|help]]`.
- **`mcp__devkit-panel__status`**, a tool for the model and for a headless session: the text of the screen the main pane shows, from the last read; it runs nothing.

## Language

The `language` option of the pack (`/config`, or the `userConfig` of the plugin) selects every label and the `--lang` of every script: `pt-BR` (the default) or `en`; any other value is `pt-BR`. The stage names and reasons come from the state command in that language.

## What it never does

No press, refresh, timer tick or render submits or fills a prompt, starts, lists or opens a session, calls a tool or writes a file. A press only refreshes, selects a roadmap, switches the panel shown, unfolds a row or a list, opens the stage detail, a document or the help panel, or, on the band, opens the pane. The module keeps its state in the session only (`$.state`). Validate the pack with the desktop app's bundled Claude Code (`claude plugin validate plugins/panel`): the report's `calls:` line names none of `$.prompt.fill`, `$.prompt.submit`, `$.prompt.read`, `$.tool.call`, `$.session.messages`, `$.fs.write`, `$.store`, `$.clock.after` or `$.session.send`.

## Assets

The pack ships no agents or skills; the generated section below stays empty.

<!-- catalog:begin -->

<!-- catalog:end -->
