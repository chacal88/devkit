# devkit-panel

A side pane in the Claude desktop app that shows where the work stands: every roadmap's board, the change this session runs with its stages, the stage it is at, and the commands that work. It reads what the devkit-openspec scripts answer (the change state, a JSON board of every roadmap and the stage results of the change shown), this machine's name and a few files of that change. It is read-only: it starts no session, writes no file, fills or submits no prompt and calls no tool; you type the commands in the conversation.

```bash
claude plugin install devkit-openspec@devkit --scope project
claude plugin install devkit-panel@devkit --scope project
```

Run at the project root, or add the pack to the project's `.claude/settings.json` (see [getting-started](../../docs/getting-started.md#1-opt-the-project-in)). The pack is a Claude Code mod (function hooks), so it loads in the Claude desktop app's bundled Claude Code; the guide is [docs/openspec-flow.md](../../docs/openspec-flow.md#the-panel-devkit-panel). It needs a devkit-openspec with `roadmap-loop.mjs status --board`; an older one is one line on the roadmap panel saying to update it, and the change panel still draws.

## Where it draws

The pane draws only in an OpenSpec devkit project: a root whose `openspec/config.yaml` has a top-level `schema: devkit` or `schema: devkit-lite`, the same opt-in the hooks read. Elsewhere it shows one line and runs nothing. In a devkit project with no devkit-openspec scripts (neither the repository's own `plugins/openspec/hooks/` nor an installed devkit-openspec) it shows one line saying to install it, and runs nothing.

## The five screens

The layout is the one the owner approved as mocks (`openspec/changes/coordination-panels/mock/`). The main pane shows one of two panels; the second pane (`devkit-panel-detail`) opens only on a press, focused, and Esc closes it.

- **The roadmap panel** (`devkit · manager`): one board per roadmap, `default` first, then the named roadmaps by name. Each board has its name, `<a> de <t> changes arquivadas. Faltam <n>.` (`Falta 1.` with one left), the run's places or `sem execução em andamento`, a strip of one wagon per round with lines not yet complete (`Todas as rodadas completas.` when every round with lines is), and the groups In progress, Ready to start, Waiting for another change, Stuck and a folded Archived. A line under In progress shows the change's stage count, its stage and phase, who acts and one dot per stage; a press on it shows that change's panel; a card of this clone ends with a row of this machine's name and an `Abrir` press that shows the same panel. A line open on another machine says so and, when its machine answered with its state, shows its stage, who acts, the stage count, the dots and the time; it has no press and no machine row, and the Now box and the counts never count it as waiting for you. The Now box, drawn once above the first board, counts every board: who acts, what waits for you and the changes in progress. Right under the Now box one line gives five counts over every board, an id on two boards counted once: delivered (the archived lines), working (the changes in progress not waiting for you), waiting for you (the Now box's count), in line (Ready to start) and waiting on another change. After the last board one line, `quem deve: você (n) · agentes (m)`, says who owes the next action: n is what waits for you and m the working count, both counting the changes outside the roadmaps too (one of this clone waiting for you in n, any other in m, one open on another machine whatever its state; an archived one of this clone in neither), while the five counts, the Now box and the band count only the roadmaps. After the last board and before that line, when an unfinished change is on no roadmap, a block `Fora dos roadmaps` (`Outside the roadmaps`) draws its count, the note `Changes não terminadas que nenhum roadmap lista` and one line per change as under In progress (a press shows that change's panel; one open on another machine says so and has no press and shows its state as under In progress); with none the block is not drawn. With no roadmap neither line is drawn.
- **The change panel** (`devkit · tech lead`): the change's id, the summary line of its `proposal.md`, the repository and branch, the driver and the delivery, a Now box with who acts and the next stages, one row per stage of the change's state marked done, not applicable, current or other, the agents of the flow with their stage's state, the documents present, `› Roadmap` with the archived and total lines of every roadmap (a press shows the roadmap panel), and `› Como usar`.
- **The stage detail**, a press on the current stage row: the stage's place and title, and for the implementation stage its phases with tasks done out of total, a bar, the current phase's gate command, the last green gate and the open tasks; who is in the stage with its skills; the stage's file. Its back link `‹ <id>` closes the second pane.
- **A document**, a press on a document's name (the change panel's Documents, or the stage detail's file): its text in the second pane, drawn as Markdown, read at the press from the worktree the change's state names, its first 400 lines and at most 90,000 characters, with a line saying where it goes on when it is longer, and its path as text in the footer. A file that cannot be read is one line with its path. Opened from the stage detail, its back link shows the stage detail again; opened from the change panel, it closes the second pane. The specs stage's folder is its path as text, with no press. The pane draws no link to a file.
- **The help panel**, a press on `› Como usar`: the commands that work (`/devkit change`, `/devkit roadmap`, `/devkit project`, `/devkit status`, `/devkit train`, `/devkit setup`), what to do when the flow waits for you, the symbols, and this project's driver, delivery, files' language and E2E command from `openspec/config.yaml`.

**Which panel first.** When the pane opens it reads the session's branch: a branch that is the id of a change whose folder `openspec/changes/<id>/` is in this worktree opens on that change's panel; `main`, a detached head, a branch with no such folder or a failed read opens on the roadmap panel. A press on a line switches to that change's panel and `› Roadmap` back; neither opens a session.

## What it reads, and when

Every read is a devkit-openspec script run in the session's root with `--lang` of the pack's language, under one cap of 4 processes at once:

- `roadmap-loop.mjs status --board` (the JSON board of every roadmap), every read: each in-progress row on this clone carries its change's state entry less its stage results, so the roadmap panel needs no other read (the board's `outside` rows of this clone carry their entries too; a row open on another machine carries the entry its machine's probe answered, less its stage results and its folder; a row with no entry is drawn with no state);
- `change-loop.mjs state --change <id>`, once per id, with the board: the session's change and the change shown, and no other id; their own read wins over their row's entry, and its entry carries the change's stage results, which the change panel and the stage detail draw;
- once a change's state names its worktree: for the change the change panel shows, its `tasks.md` and `proposal.md` there; for the session's own change behind another panel, its `tasks.md` alone, for the band. A failed or rootless state read starts none of them, and the change panel shows one line instead of its stages;
- `git rev-parse --abbrev-ref HEAD` and `hostname` (with no `--lang`) when the pane opens, and the project's `openspec/config.yaml`;
- a document only at its press.

It reads when the pane opens, on `↻ Atualizar`, at the end of each of your turns and every 5 minutes, each only while the pane is open, one read at a time. A read that fails or passes its time limit keeps that read's last good answer drawn under its error line. A `gh` rate-limit line pauses the reads for 15 minutes and the footer says so. The footer says how long ago it read and when it reads next. Besides it, a card of this clone under In progress and the change panel's Now box draw how long the change's state has lasted (`agora`, `12 min`, `5 h`, `2 d`, counted from the pane's own clock), read from the state's `since`; with no `since` nothing is drawn, and no other place draws a time. It runs no `deliver-check`. This machine's name, the `hostname` read up to its first dot, is kept in the module's memory only, never in the session's state or a file, and is drawn only on the pane; `/devkit-panel status` and the tool print `esta máquina` (`this machine`) in its place, and so does the pane when the name cannot be read.

## The band, the command and the tool

- **The band** above the prompt, in a devkit project only: one line, the session's change with its stage, phase, tasks done out of total and who acts, else every roadmap's changes in progress, what waits for you and the archived lines out of the total; and `Abrir painel`, which only opens the pane.
- **`/devkit-panel`** toggles the pane. **`/devkit-panel status`** prints the screen the main pane shows, as text, from the last read; `/devkit-panel status roadmap`, `change`, `stage` or `help` prints that screen instead (`change` and `stage` print `Nenhuma change lida.` with no change panel shown or its state not read yet, and the failed-read line when that read failed). It runs nothing and switches nothing; before any read it prints `Nada lido ainda.`; another word prints the usage line `/devkit-panel [status [roadmap|change|stage|help]]`.
- **`mcp__devkit-panel__status`**, a tool for the model and for a headless session: the text of the screen the main pane shows, from the last read; it runs nothing.

## Language

The `language` option of the pack (`/config`, or the `userConfig` of the plugin) selects every label and the `--lang` of every script: `pt-BR` (the default) or `en`; any other value is `pt-BR`. The stage names and reasons come from the state command in that language.

## What it never does

No press, refresh, timer tick or render submits or fills a prompt, starts, lists or opens a session, calls a tool or writes a file. A press only refreshes, switches the panel shown, unfolds a list, opens the stage detail, a document or the help panel, or, on the band, opens the pane. The module keeps its state in the session only (`$.state`). Validate the pack with the desktop app's bundled Claude Code (`claude plugin validate plugins/panel`): the report's `calls:` line names none of `$.prompt.fill`, `$.prompt.submit`, `$.prompt.read`, `$.tool.call`, `$.session.messages`, `$.fs.write`, `$.store`, `$.clock.after` or `$.session.send`.

## Assets

The pack ships no agents or skills; the generated section below stays empty.

<!-- catalog:begin -->

<!-- catalog:end -->
