# devkit-panel Specification

## Purpose
Shows the owner, in a side pane of the Claude desktop app, where every roadmap run and every change of
the devkit flow stands, read-only: the roadmap coordinator's panel, the change coordinator's panel, the
stage detail, the help panel and the band above the prompt box.

## Requirements

### Requirement: The pane draws only in a devkit project
The pane SHALL draw its panels only when the session's root has an `openspec/config.yaml` whose
top-level `schema:` is `devkit` or `devkit-lite`. Anywhere else it SHALL show one line and run no
command. In a devkit project with no roadmap file at all, the roadmap panel SHALL read that the project
has no roadmap, and the change panel SHALL still work.

#### Scenario: Another project
- **WHEN** the pane opens in a project whose `openspec/config.yaml` selects another schema, or that has none
- **THEN** it shows the one line and no process runs

#### Scenario: No roadmap
- **WHEN** the pane opens in a devkit project with neither `openspec/roadmap.md` nor a file under `openspec/roadmaps/`
- **THEN** the roadmap panel reads "This project has no roadmap", and a session on a change's branch still shows that change's panel

#### Scenario: Only named roadmaps
- **WHEN** the project has `openspec/roadmaps/alpha.md` and no `openspec/roadmap.md`
- **THEN** the roadmap panel draws the choice of `alpha` alone, selected, and its sections

### Requirement: The session's branch decides the panel shown first
When the branch of the session's worktree is the id of a change whose folder `openspec/changes/<id>/`
is in that worktree, the pane SHALL open on that change's panel; otherwise on the roadmap panel. The
"› Open" press, only on the unfolded line of a change in progress in this clone and the unfolded outside row
of one of this clone, when the pane holds its state, SHALL show that change's panel in the same pane, and
"› Roadmap" SHALL show the roadmap panel again; neither SHALL open a session.

#### Scenario: A session on a change's branch
- **WHEN** the pane opens in a worktree on branch `feat` that holds `openspec/changes/feat/`
- **THEN** it shows the change panel of `feat`

#### Scenario: A branch that is no change of this worktree
- **WHEN** the worktree is on `main`, on a detached head, or on a branch `feat` with no folder `openspec/changes/feat/` in it
- **THEN** it shows the roadmap panel

#### Scenario: Switching inside the pane
- **WHEN** the person unfolds the line of `feat`, presses its "› Open the change", then "› Roadmap"
- **THEN** the pane shows the change panel of `feat`, then the roadmap panel, and no session is opened or listed

### Requirement: The figures for the whole project count every roadmap
A figure summed over every roadmap SHALL be drawn once on the roadmap panel, in the banner above the
picker, and the selected roadmap's figures SHALL count only its own lines. The change panel's "› Roadmap"
and the band's roadmap line SHALL sum every roadmap's changes in progress, changes waiting for the owner,
and archived and total lines. With one roadmap these are that roadmap's own figures.

#### Scenario: The work is on the named roadmaps
- **WHEN** the default roadmap has 69 of 74 lines archived, 4 ticked but not archived, 1 unticked and nothing in progress, and named roadmaps holding 15 more lines have 3 changes in progress, one of them `waiting-for-owner`
- **THEN** the banner reads one change waiting for the owner and 2 in progress; the band reads 3 in progress, 1 waiting for the owner and 69 of 89 archived; the change panel's "› Roadmap" reads 69 of 89 archived; and the `default` roadmap, selected, reads 1 left of 74

#### Scenario: One roadmap
- **WHEN** the project has only `openspec/roadmap.md`
- **THEN** the banner, the band and "› Roadmap" read that roadmap's figures

#### Scenario: A change on two boards
- **WHEN** the same id is in the in-progress group of two boards
- **THEN** it counts once in the figures for the whole project

### Requirement: The change panel shows the change and its stages
The change panel SHALL show the change's id, the summary line of its proposal, the repository and
branch, the driver and the ship mode, a Now box with who acts, one row per stage of the state's
`stages` marked ✓ passed, – not applicable, ● current or ○ other, "N of M" counted as on the roadmap
panel, the agents the flow names per stage with that stage's state, the documents present (each a press that opens its text) and "›
Roadmap" with the archived and total counts of every roadmap.

#### Scenario: The stage rows
- **WHEN** the state lists 15 stages with `implementation` current and the stage results of the same state entry say `mockup` does not apply
- **THEN** 15 rows are drawn, `mockup` with –, `implementation` with ● and its phase and tasks, the later rows with ○, and "10 of 15" equals the count on the change's unfolded line of the roadmap panel

#### Scenario: A stage the state does not list
- **WHEN** a stage result names `unit-tests` and the state's `stages` do not
- **THEN** no row is drawn for `unit-tests`

#### Scenario: A change whose folder is on a branch with another name
- **WHEN** the state gives the change no `stages`, its state is not `archived`, its branch is not `chore/archive-<id>`, and its reason code is `wrong-branch`
- **THEN** the change panel and the stage detail draw one line, "This change's stages cannot be read: its folder is on a branch with another name." (in Portuguese `As etapas desta change não podem ser lidas: a pasta dela está num branch com outro nome.`), and no "N of M"

#### Scenario: A change begun under the previous script
- **WHEN** the state gives the change no `stages`, its state is not `archived`, its branch is not `chore/archive-<id>`, and its reason code is `previous-script`
- **THEN** the change panel and the stage detail draw one line, "This change's stages cannot be read: it began under the previous script." (in Portuguese `As etapas desta change não podem ser lidas: ela começou no roteiro anterior.`), and no "N of M"

#### Scenario: A change whose stage file lost its marker
- **WHEN** the state gives the change no `stages`, its state is not `archived`, its branch is not `chore/archive-<id>`, and its reason code is `marker-missing`
- **THEN** the change panel and the stage detail draw one line, "This change's stages cannot be read: one of its files lost its first line, the devkit-stage comment." (in Portuguese `As etapas desta change não podem ser lidas: um arquivo dela perdeu a primeira linha, o comentário devkit-stage.`), and no "N of M"

#### Scenario: An archived change
- **WHEN** the state names a worktree for the change, gives it no `stages`, and its state is `archived` or its branch is `chore/archive-<id>` with `<id>` the change's own id, whatever its reason code (a state that names no worktree, such as an archived entry, keeps drawing the line saying the change could not be read)
- **THEN** the change panel and the stage detail draw one line, "This change's stages cannot be read: it is archived." (in Portuguese `As etapas desta change não podem ser lidas: ela está arquivada.`), and no "N of M"

#### Scenario: A change whose stages cannot be read
- **WHEN** the state gives the change no `stages`, its state is not `archived`, its branch is not `chore/archive-<id>`, and its reason code is any other (a wait, a hold, a declared end, `ready`, an empty code), or the state lists stages and its current stage is not among them
- **THEN** the change panel (for no `stages`) and the stage detail draw one line, "This change's stages cannot be read." (in Portuguese `As etapas desta change não podem ser lidas.`), never the sentence of a branch with another name, and the change panel draws no "N of M"

#### Scenario: The agents
- **WHEN** five agents delivered stages before the current one
- **THEN** the three newest are listed with their state and the others fold into "2 that already delivered" (in Portuguese "2 que já entregaram", and "1 que já entregou" for one); the owner is never listed as an agent

#### Scenario: A state with no stage results
- **WHEN** the shown change's state entry lists 15 stages with `implementation` current and carries no `stageResults` key, as an older devkit-openspec prints it
- **THEN** 15 rows are drawn by position (done before the current stage, ● at it, ○ after it) with no stage result, no agent and no document is listed, no error line is drawn, and no `flow-check.mjs` runs

### Requirement: The stage detail shows the current stage
A press on the current stage row SHALL open the stage detail in a second pane that Esc closes: the
stage's place among the state's stages, its title, and for the implementation stage its phases with
tasks done out of total and a bar, who is in the stage with its skills, the current phase's gate
command, its open tasks and the stage's file (a press that opens its text in the second pane).

#### Scenario: The implementation stage
- **WHEN** the current stage is the eleventh of 15 and `tasks.md` holds 5 phases with 21 of 23 tasks done
- **THEN** the detail reads "Stage 11 of 15", "Phase 5 of 5 · 21 of 23 tasks", a bar at 91%, the phases with their counts, the gate command of phase 5, the open tasks of phase 5 and `Tasks`, a press that opens `tasks.md`'s text in the second pane

#### Scenario: Tasks inside a fenced block
- **WHEN** `tasks.md` quotes a checkbox line and a `## N.` heading inside a fenced block, and another fence never closes
- **THEN** the quoted lines count as no task and no phase, and the panel's counts equal those of the delivery checker on the same file, read as CommonMark reads a fence at the top level of the text: a fence opens on a line of 0 to 3 spaces followed by three or more backticks or tildes, except that a backtick opening whose info string holds a backtick opens nothing; it closes on a line of 0 to 3 spaces, a run of its character at least as long, and nothing after it but spaces or tabs, so a closing line with text after the run closes nothing; a fence that never closes runs to the end of the file, so no line after its opening counts as a task or a phase

#### Scenario: An empty tasks file
- **WHEN** the current stage is the implementation and `tasks.md` is empty
- **THEN** the detail shows the stage's place, title, who is in it and its file, and no phase, gate or open-task section

#### Scenario: Esc
- **WHEN** the person presses Esc in the stage detail
- **THEN** the detail closes and the main pane stays as it was

### Requirement: A document opens in the second pane
A press on a document's name SHALL open the second pane with that file of the shown change, read at the
press and drawn as Markdown, its first 400 lines and a line saying where it continues when longer, its
path in the footer, the same on every surface. No `file://` link SHALL be drawn. A refresh or a timer
tick SHALL NOT read the document.

#### Scenario: A document from the change panel
- **WHEN** the change panel of `feat` shows its Documents and the person presses `Proposta`
- **THEN** the second pane opens on `feat`'s `proposal.md` under the worktree its state names, drawn as Markdown, with the file's path as text in the footer, and Esc closes it

#### Scenario: A long document
- **WHEN** the pressed file has 401 lines
- **THEN** the pane draws its first 400 and the line "… continues in <path>"; a file of 400 lines, its last ending in a newline, has no such line

#### Scenario: A document over the host's Markdown limit
- **WHEN** the pressed file has fewer than 400 lines but more than 90,000 characters
- **THEN** the pane draws its first 90,000 characters and the line "… continues in <path>", so the whole drawing stays within the host's 100,000 characters

#### Scenario: An unreadable document
- **WHEN** the pressed file cannot be read
- **THEN** the pane draws one line saying it could not be read, with the path

#### Scenario: From the stage detail
- **WHEN** the stage detail shows `Tarefas` as its stage's file and the person presses it
- **THEN** the document replaces the stage detail in the second pane, and its back link shows the stage detail again

#### Scenario: No read without a press, and no file link
- **WHEN** the pane refreshes, the timer ticks and every screen is drawn on the desktop and the terminal surface
- **THEN** no document is read, and no drawn element carries a `file://` address

### Requirement: The help panel lists the commands that work
The help panel SHALL draw eight command lines, `/devkit change <task or link>`, `/devkit change <text>`,
`/devkit roadmap [<name>]`, `/devkit roadmap [<name>] <n>`, `/devkit project <slice>`, `/devkit status`,
`/devkit train` and `/devkit setup`, and SHALL NOT list `/devkit help`. "This project" SHALL show the
driver, the delivery, the files' language and the E2E command of `openspec/config.yaml`, and a fixed Jira
line.

#### Scenario: A config value that cannot be read
- **WHEN** a value in `openspec/config.yaml` has a quote that never closes
- **THEN** that value reads as its default, and the other values are drawn

#### Scenario: The commands
- **WHEN** the person presses "› How to use"
- **THEN** the help panel opens with the eight command lines, in Portuguese `/devkit change <tarefa ou link>`, `/devkit change <texto>`, `/devkit roadmap [<nome>]`, `/devkit roadmap [<nome>] <n>`, `/devkit project <fatia>`, `/devkit status`, `/devkit train` and `/devkit setup`, in English `/devkit change <task or link>`, `/devkit change <text>`, `/devkit roadmap [<name>]`, `/devkit roadmap [<name>] <n>`, `/devkit project <slice>` and the same last three, and no `/devkit help`

#### Scenario: This project
- **WHEN** `openspec/config.yaml` sets `driver: claude`, `delivery.model: trunk-auto`, `language: en` and no E2E command, and the pack's language is `pt-BR`
- **THEN** "This project" reads the Claude driver, trunk with automatic merge, files in English with the conversation in Portuguese, the fixed line "Tarefas do Jira: pelo conector da sessão" ("Jira tasks: through the session's connector"), and no E2E tests

#### Scenario: The Jira line is fixed
- **WHEN** the help panel is drawn for any project
- **THEN** its Jira line reads the same fixed text, since the project keeps no Jira setting and the session reads Jira through its own connector

### Requirement: The band shows one line and only opens the pane
Above the prompt box the band SHALL show one line: on a change's branch the change with its stage,
phase, tasks done out of total and who acts; elsewhere the changes in progress, whether anything waits
for the owner and the archived count out of the total, each over every roadmap. Its one button SHALL open the pane and do
nothing else.

#### Scenario: The session's change could not be read
- **WHEN** the session is on the branch of a change whose state read fails or passes its time limit
- **THEN** the band reads the change's id with its last good stage and who acts, without the phase and task part; with no earlier answer it reads the change's id alone, with "Open panel"

#### Scenario: The change line
- **WHEN** the session is on the branch of a change in phase 5 of 5 of its implementation with 21 of 23 tasks done, running
- **THEN** the band reads the change's id, "implementation, phase 5 of 5 · 21 of 23 tasks · Claude acts" and "Open panel"

#### Scenario: The button
- **WHEN** the person presses "Open panel" with the pane closed, and again with it open
- **THEN** the pane is open after each press, and nothing else changes

### Requirement: The pane is read-only
No press, refresh, timer tick or render of the pane SHALL submit a prompt, fill the prompt box, start,
list or open a session, call another tool or write a file. A press SHALL only refresh, select a roadmap,
unfold a row or a list, switch the panel shown, open the stage detail, the help panel or a document's
text in the second pane, or, on the band, open the pane.

#### Scenario: Every trigger and every press
- **WHEN** the session starts, the pane opens, a turn ends, the timer ticks, `/devkit-panel status` is sent with no word and with each of `roadmap`, `change`, `stage` and `help`, and every button and link of the five screens is pressed
- **THEN** no prompt is filled or submitted, no tool of the app is called, no file is written, and no pane opens except on the press that asks for it

#### Scenario: The choice is kept in memory only
- **WHEN** the person selects a roadmap and unfolds two of its rows
- **THEN** the choice and the unfolded rows live only in the session's memory, and no file is written

### Requirement: The pane reads the state, the board and the files of the shown and the session's change
The pane SHALL read the boards, whose in-progress rows carry their changes' state entries, and, once
per id, `change-loop.mjs state --change <id>` of the shown change and the session's change, whose entry
carries the shown change's stage results; the shown change's `tasks.md`, proposal summary and, at a
press, one document; the session's change's `tasks.md` on each refresh; every command with `--lang`
set to the pack's language; never `flow-check` and never `deliver-check`.

#### Scenario: The commands run
- **WHEN** the pane reads in a session on the branch of `feat`, its change panel shown, with the pack's language `en`
- **THEN** it runs `change-loop.mjs state --change feat --lang en` together with `roadmap-loop.mjs status --board --lang en`, no `state` read for any other in-progress id of the boards (their rows carry their entries), no `flow-check.mjs`, no other checker and no `state` without `--change`

#### Scenario: The board's rows carry the states
- **WHEN** the boards list `a` in progress on two roadmaps, `s` in progress on the machine `linux-box`, and `r` ready, in a session on no change's branch
- **THEN** no `state --change` runs; `a`'s unfolded line draws its stage from its row's state entry, and `s`, whose row carries `state` null, draws no stage

#### Scenario: The shown change's files wait for its state
- **WHEN** a change panel is shown for `feat`, whose worktree is not the session's
- **THEN** `tasks.md` and `proposal.md` are read only after `state --change feat` answered, in the worktree that answer names; when that read fails or names no worktree, neither is read and the panel shows one line saying the change could not be read, with no stage rows

#### Scenario: A row with no state
- **WHEN** an in-progress row of the board carries `state` null (no readable action or no run facts for its change, or a line open on another machine)
- **THEN** its line reads in progress, its unfolded line shows no stage and no stage count, no error line is drawn, and the other lines are drawn

#### Scenario: The roadmap panel alone
- **WHEN** a session on no change's branch, with the roadmap panel shown, reads
- **THEN** no `flow-check.mjs` runs and no `tasks.md` or `proposal.md` is read

#### Scenario: The session's change behind the roadmap panel
- **WHEN** a session on the branch of `feat` shows the roadmap panel
- **THEN** each refresh still reads `feat`'s state and its `tasks.md`, runs no `flow-check.mjs` and reads no `proposal.md` for it, and the band reads `feat`'s phase and tasks

#### Scenario: A pressed change is read while it is shown
- **WHEN** a session on the branch of `feat` presses `bar`'s "› Open the change", then "› Roadmap"
- **THEN** the refreshes while `bar`'s panel is shown read `bar`'s state with its stage results, `tasks.md` and proposal, and `feat`'s state and `tasks.md` only; the refreshes after "› Roadmap" read `feat`'s state and `tasks.md` and nothing of `bar` beyond its line

#### Scenario: A read past its time limit
- **WHEN** a board read passes its time limit after an earlier read succeeded
- **THEN** the roadmap panel keeps the earlier boards drawn under a line saying the read passed its limit, and the states read in the same refresh are drawn

#### Scenario: An older devkit-openspec
- **WHEN** the board command answers a usage error because the installed devkit-openspec has no `status --board`
- **THEN** the roadmap panel shows one line saying devkit-openspec must be updated, and the change panel still draws

#### Scenario: No flow-check on any refresh
- **WHEN** the pane opens on the change panel of `feat`, then refreshes on a press of Refresh, at a turn's end and on the 5-minute timer
- **THEN** no `flow-check.mjs` process runs on any of these reads, and the stage rows, the Now box, the agents and the documents drawn from `feat`'s state entry are those the same stage results drew when they came from `flow-check`

#### Scenario: The names come from the board
- **WHEN** the roadmap panel is drawn with titles, sentences and descriptions
- **THEN** they come from the board's answer, and the pane reads no roadmap file and no translation file

### Requirement: The pane reads on open, on Refresh, at a turn's end and every 5 minutes
The pane SHALL read when it opens, on a press of Refresh, at the end of a main-loop turn and every 5
minutes, each only while it is open, never two reads at once. After a line saying `gh` is rate
limited, it SHALL run no read for 15 minutes and say so. The footer SHALL say how long ago it read and
when it reads next. On this repository's six roadmaps a read of the roadmap panel SHALL land within 15 s.

#### Scenario: The time of a refresh
- **WHEN** the roadmap panel is read on this repository's six roadmaps with the 1-minute load average below the core count
- **THEN** the read lands at most 15 s after the pane is opened

#### Scenario: Closed
- **WHEN** the pane is closed and a turn ends or the timer ticks
- **THEN** no process runs

#### Scenario: One read at a time
- **WHEN** Refresh is pressed twice while a read is under way
- **THEN** one read runs

#### Scenario: A rate limit
- **WHEN** a command's output holds a `gh` rate-limit line
- **THEN** the footer says the reads are paused, no process runs on any trigger for 15 minutes, and the next trigger after them reads again

### Requirement: The panels show no time a command does not give
No panel SHALL show a time of day or a duration other than the footer's "updated ... ago, next in ...",
how long the change of the change panel has been in its state, which the state command gives as `since`,
and the day of the last commit of a branch outside the roadmaps, which the board gives.

#### Scenario: A running change
- **WHEN** a change has run its stage for hours and its state gives `since` `null`
- **THEN** its line, its panel and its detail carry no time

#### Scenario: The screens with no time
- **WHEN** a change's state gives a `since`
- **THEN** the roadmap panel, the band, the stage detail and the change panel's stage rows carry no duration of it

### Requirement: Every label exists in both languages
Every label of the five screens SHALL exist in `pt-BR` and `en`, and the pane SHALL draw the language
of the pack's `language` option, `pt-BR` when it is absent or unknown.

#### Scenario: English
- **WHEN** the pack's `language` is `en`
- **THEN** the five screens read in English and every command the pane runs gets `--lang en`

#### Scenario: Stage names in Portuguese
- **WHEN** the pack's `language` is `pt-BR` and the change panel shows a change at its implementation
- **THEN** its stage rows, the Now box's next stages, the agents' stage labels and the stage detail's title read the stages' Portuguese titles, and a not-applicable stage's fact reads in Portuguese

#### Scenario: The tables agree
- **WHEN** the label tables of both languages are compared
- **THEN** they have the same keys and no empty value

### Requirement: The status command and tool print the last read
`/devkit-panel status` and the `mcp__devkit-panel__status` tool SHALL print the panel the pane shows as
plain text, from its last read, and SHALL run no command. `/devkit-panel status roadmap`, `change`,
`stage` and `help` SHALL print that screen instead, and `roadmap <name>` that roadmap, switching nothing; with no
roadmap on the board a name SHALL print what `roadmap` prints. `/devkit-panel` SHALL open the
pane when it is closed and close it when it is open.

#### Scenario: The tool
- **WHEN** the model calls `mcp__devkit-panel__status` with the pane closed
- **THEN** it gets the last read's text, or one line saying nothing was read yet, and no process runs

#### Scenario: One screen by name
- **WHEN** a session on the branch of `feat` has read once and sends `/devkit-panel status stage`, then `/devkit-panel status help`
- **THEN** it prints the text of `feat`'s stage detail, then of the help panel, no process runs, and the pane still shows what it showed

#### Scenario: No change read
- **WHEN** a session on no change's branch sends `/devkit-panel status change`
- **THEN** it prints one line saying no change was read

#### Scenario: A failed read of the shown change
- **WHEN** the change panel shows `feat` and `feat`'s state read failed, and the session sends `/devkit-panel status change`, then `/devkit-panel status stage`
- **THEN** each prints `feat`'s failed-read line, not the no-change line

#### Scenario: No change panel shown
- **WHEN** a session on the branch of `feat` shows the roadmap panel and sends `/devkit-panel status change`
- **THEN** it prints the line saying no change was read, since `feat`'s stage results and proposal are read only while its panel is shown

#### Scenario: A screen word before any read
- **WHEN** a session that has not read yet sends `/devkit-panel status help`
- **THEN** it prints the line saying nothing was read yet

#### Scenario: The bare command while the detail is open
- **WHEN** the second pane shows the stage detail and the session sends `/devkit-panel status`
- **THEN** it prints the main pane's screen, and `/devkit-panel status stage` prints the stage detail

#### Scenario: An unknown word
- **WHEN** a session sends `/devkit-panel status board`
- **THEN** it prints the usage line naming `roadmap`, `change`, `stage` and `help`

#### Scenario: A roadmap by name
- **WHEN** a session on the branch of `b1`, a line of `beta`, sends `/devkit-panel status roadmap alpha`
- **THEN** it prints the roadmap screen with `alpha`'s sections and `alpha`'s choice marked `⌄`, no process runs, and the pane still has the roadmap it had selected

#### Scenario: A name no roadmap has
- **WHEN** a session sends `/devkit-panel status roadmap nope` in a project whose roadmaps are `default` and `beta`
- **THEN** it prints one line, `Nenhum roadmap se chama “nope”. Os deste projeto: default, beta.` (`No roadmap is called “nope”. This project has: default, beta.`)

#### Scenario: A name in a project with no roadmap
- **WHEN** a session sends `/devkit-panel status roadmap alpha` and the last read's board lists no roadmap
- **THEN** it prints the roadmap screen saying that the project has no roadmap, as `/devkit-panel status roadmap` does, and no refusal with an empty list

#### Scenario: A name after another word
- **WHEN** a session sends `/devkit-panel status change alpha`, or `/devkit-panel status roadmap alpha beta`
- **THEN** it prints the usage line

#### Scenario: The roadmap screen as text
- **WHEN** a session sends `/devkit-panel status roadmap` after a read of six roadmaps
- **THEN** it prints the banner, one line with every roadmap's name and count of open lines, then the sections of the roadmap the pane has selected, each press with its mark, and no other roadmap's sections

### Requirement: The roadmap panel draws the changes outside the roadmaps
After the selected roadmap's sections, the roadmap panel SHALL draw once, only when the board's `outside` has
a row, a block headed `Fora dos roadmaps` (`Outside the roadmaps`) with its count, one explaining line and one
row per row of `outside`, with no press on the row of a change with no checkout in this clone, and, on a row
with no machine and no day, a press that unfolds it only when the board's row or the pane's own read gives its
state.

#### Scenario: One change outside
- **WHEN** the board's `outside` holds `loose`, running at its implementation stage, on this clone
- **THEN** after the selected roadmap's last row the panel reads the heading `Fora dos roadmaps` with `1`, one line saying that no roadmap lists these changes and that their branch is not merged, and `loose` with `em andamento · esta máquina` (`in progress · this machine`) under it, whichever roadmap is selected

#### Scenario: The press
- **WHEN** the person presses the row of `loose` in the block, then its `› Abrir a change`
- **THEN** the row unfolds with its stage, stage count and id, then the pane shows the change panel of `loose`, and no session is opened, listed or sent to

#### Scenario: A change outside on another machine
- **WHEN** the board's `outside` holds `s` with no checkout here, claimed by the machine `linux-box`, its branch's last commit on 2026-11-24
- **THEN** its row reads `branch sem mescla · linux-box · parado desde 24/11` (`branch not merged · linux-box · no commit since Nov 24`), with no press

#### Scenario: A change outside on another machine with its state
- **WHEN** the same row carries a state at the implementation, `waiting-for-owner`
- **THEN** the row reads the same, with no press, it does not count as waiting for the owner, and no `state --change` runs for `s`

#### Scenario: A row of this clone waiting for the owner
- **WHEN** the state the pane holds for `loose`, on this clone, is `waiting-for-owner` or `blocked`
- **THEN** its row reads `espera você` (`waits for you`), tinted, and still unfolds at a press

#### Scenario: A row of this clone already archived
- **WHEN** the state the pane holds for `loose`, on this clone, is `archived`
- **THEN** its row reads `arquivada` (`archived`), and still unfolds at a press

#### Scenario: A row of this clone in any other state
- **WHEN** a row of this clone unfolds at a press, and the state the pane holds for its change neither waits for the owner nor is `archived`
- **THEN** its row reads `em andamento · esta máquina` (`in progress · this machine`)

#### Scenario: A row of this clone whose own read failed
- **WHEN** the board's row of `loose`, on this clone, carries its state entry, and the pane's own `state --change` of `loose`, as when it is the session's change, failed with no earlier answer
- **THEN** its row reads `em andamento` (`in progress`), with no machine, under the line of that read's error, and unfolds at a press to its id, with no stage and no Open press

#### Scenario: A change outside never read
- **WHEN** a row of `outside` carries `machine`, `lastCommit` and `state` null and the pane read no state of that change, be it a change of this clone whose next step could not be read, one of this clone begun under the previous script, or a far one whose claim names no machine and whose branch's day cannot be read, to which the board gives no state
- **THEN** its row reads its id and `em andamento` (`in progress`), with no machine and no press

#### Scenario: The session's change outside, its row with no state
- **WHEN** a row of `outside` carries the three values null and is the session's change, whose `state --change` answered
- **THEN** its row reads by that state and unfolds at a press, with its Open press

#### Scenario: Nothing outside
- **WHEN** the board's `outside` is empty, or the board answer has no `outside` key
- **THEN** no heading, explaining line or row of the block is drawn

#### Scenario: The rows carry the states
- **WHEN** the board's `outside` holds `loose` with its state entry, in a session on no change's branch
- **THEN** no `state --change` runs for `loose`, and its unfolded row draws its stage from its row's entry

#### Scenario: A branch whose claim names no machine
- **WHEN** the board's `outside` holds a row with `machine` null and `lastCommit` `2026-11-24`
- **THEN** its row reads `branch sem mescla · parado desde 24/11` (`branch not merged · no commit since Nov 24`), with no press

#### Scenario: A day not known
- **WHEN** a row names the machine `linux-box` and carries `lastCommit` null
- **THEN** its row reads `branch sem mescla · linux-box`, with no day and no press

### Requirement: The figures over the boards leave the outside changes out
The banner of the roadmap panel and the band's roadmap line SHALL count only the roadmaps' changes; a
row of the board's `outside` SHALL change none of their figures.

#### Scenario: A change outside waiting for the owner
- **WHEN** the roadmaps hold 2 changes waiting for the owner and 3 others in progress, and `outside` holds one change waiting for the owner and one running
- **THEN** the banner reads `2 changes esperam você · 3 em andamento`, and the band reads the same figures as without the two

### Requirement: The roadmap panel draws one roadmap at a time
The roadmap panel SHALL draw one choice per valid roadmap, each with the roadmap's name and its count of
open lines, the choices with more open lines first and ties in the board's order, then the sections of the
selected roadmap only. A press on a choice SHALL select that roadmap. The selected choice SHALL be told
apart by its fill and by `⌄` in the place of `›`.

#### Scenario: Six roadmaps
- **WHEN** the board holds `default` with 1 line open, `compozy` 0, `coordinator` 9, `panels` 3, `suite` 0 and `train` 0
- **THEN** the choices read, in this order, `coordinator` 9, `panels` 3, `default` 1, `compozy` 0, `suite` 0, `train` 0, each by its name in the person's language, and one roadmap's sections are drawn

#### Scenario: Selecting another
- **WHEN** the person presses the choice of `panels`
- **THEN** its sections take the place of the ones drawn, its choice carries `⌄`, and no process runs

#### Scenario: No round is drawn
- **WHEN** the selected roadmap has rounds with open lines
- **THEN** no element of the panel names a round or counts rounds

#### Scenario: One roadmap
- **WHEN** the project has only `openspec/roadmap.md`
- **THEN** its one choice and its sections are drawn

#### Scenario: No roadmap
- **WHEN** the board lists no roadmap
- **THEN** neither the banner nor a choice nor a section is drawn

### Requirement: The roadmap panel chooses which roadmap it opens on
Until the person selects a roadmap, the roadmap panel SHALL draw the one that lists the session's change;
with none, the first choice that has an open line; with none open, `default`; with no `default`, the first
choice. A selection SHALL hold until the pane is opened again or its roadmap leaves the board.

#### Scenario: The session's change is on a roadmap
- **WHEN** the session is on the branch of `b1`, a line of `beta`, and `alpha` has more open lines
- **THEN** the roadmap panel draws `beta`

#### Scenario: A selection over the session's change
- **WHEN** in that same session the person selects `gamma`, which has fewer open lines than both
- **THEN** the roadmap panel draws `gamma`, also after a refresh

#### Scenario: No change of the session
- **WHEN** the session is on `main`, `default` has 1 open line and `coordinator` 9
- **THEN** the roadmap panel draws `coordinator`

#### Scenario: Nothing open
- **WHEN** no roadmap has an open line
- **THEN** the panel draws `default`, or the first choice when there is no `default`

#### Scenario: The selection holds over a read
- **WHEN** the person selected `panels` and a refresh lands with a new count
- **THEN** `panels` stays selected, also after a refresh whose board read failed

#### Scenario: The selected roadmap leaves the board
- **WHEN** the person selected `panels`, a refresh's board no longer lists it, and a later refresh's board lists it again
- **THEN** from the first of the two on the panel draws what it would with no selection, and `panels` is not selected again by its return

#### Scenario: The pane is opened again
- **WHEN** the pane is closed and opened again after a selection
- **THEN** the choice is made as on the first opening

### Requirement: The selected roadmap says what it covers
Under the choices the roadmap panel SHALL draw the selected roadmap's sentence as the board gives it, and
no line in its place when the board gives none.

#### Scenario: A sentence in Portuguese
- **WHEN** the board carries the sentence of `panels` in Portuguese and the pack's language is `pt-BR`
- **THEN** the sentence is drawn once, right under the choices

#### Scenario: No sentence
- **WHEN** the selected roadmap has no sentence
- **THEN** the count line follows the choices, with no empty line for the sentence

### Requirement: What is left is the count the board gives
The selected roadmap SHALL read how many of its lines are left and of how many, by the count the board
gives and never by the archived count, with the name of its file: `Faltam 9 de 101`, `Falta 1 de 74`, or
`Tudo entregue · 21 de 21` and `Nada em aberto neste roadmap.` with none left.

#### Scenario: Lines ticked with no archive
- **WHEN** a roadmap of 101 lines has 9 left by the board and 53 archived
- **THEN** its count reads `Faltam 9 de 101` (`9 left of 101`) and its choice reads 9

#### Scenario: One left
- **WHEN** a roadmap of 74 lines has 1 left
- **THEN** the count reads `Falta 1 de 74` (`1 left of 74`)

#### Scenario: Nothing left
- **WHEN** a roadmap of 21 lines has 0 left
- **THEN** the panel reads `Tudo entregue · 21 de 21` (`All delivered · 21 of 21`), then `Nada em aberto neste roadmap.` (`Nothing open on this roadmap.`)

#### Scenario: A roadmap with no line
- **WHEN** a roadmap file has no change line
- **THEN** the panel reads that the roadmap has no line yet, and not that all is delivered

#### Scenario: An older devkit-openspec
- **WHEN** the board gives a roadmap without its count of what is left
- **THEN** the pane draws the line saying devkit-openspec must be updated, and no count computed by the pane

### Requirement: Each open line is drawn by its title with its state in words
After the count the panel SHALL draw every open line of the selected roadmap by its title, or its id when
it has none, with its state in words under it: waiting for the owner first, then in progress, stuck,
ready, waiting, then any other. A line on another machine SHALL read in progress on that machine whatever
its state says.

#### Scenario: The states in words
- **WHEN** a roadmap holds, open, one line waiting for the owner, one running here, one on `linux-box`, one stuck, one ready and one waiting for `Prova ao vivo: segunda rodada`
- **THEN** the lines read, in this order, `espera você`, `em andamento · esta máquina`, `em andamento · linux-box`, `travada: <reason>`, `pronta para começar` and `esperando “Prova ao vivo: segunda rodada”`

#### Scenario: No title
- **WHEN** an open line has no title
- **THEN** its id is drawn in the title's place

#### Scenario: Claimed by another machine with a worktree here
- **WHEN** the board gives a line in progress on `linux-box` while this clone holds a worktree of it
- **THEN** the line reads `em andamento · linux-box`, and its unfolded form has no Open press

#### Scenario: Another machine waiting for the owner
- **WHEN** the state of a line on `linux-box` is `waiting-for-owner`
- **THEN** it reads `em andamento · linux-box` and the banner does not count it as waiting for the owner

#### Scenario: Two states at once
- **WHEN** a line is archived but not ticked, or began under the previous script, and the board also gives it in progress
- **THEN** it reads `arquivada, falta marcar a linha` or `começada no roteiro anterior`, and not in progress

#### Scenario: The archive is under way
- **WHEN** an open line is in none of the board's groups and in no row of its `outsideLines`, as when its change ended as archived and this clone's default branch does not have the archive yet
- **THEN** it is drawn after the waiting lines as `arquivamento em andamento` (`being archived`), and its unfolded form has no Open press

#### Scenario: Another machine nobody names
- **WHEN** the board gives a line in progress with `machine` null and `state` null, as it does for a claim that names no machine
- **THEN** it reads `em andamento` (`in progress`), with no machine, and its unfolded form has no Open press

#### Scenario: No heading for an empty group
- **WHEN** a roadmap has no stuck and no waiting line
- **THEN** no heading, count or empty line of those groups is drawn

### Requirement: A press on an open line unfolds it
A press on an open line SHALL unfold it in place: its description when it has one, its stage and stage
count when its state gives them, its own text as the roadmap file has it, if any, and its id; a second press SHALL
fold it. A line in progress on this clone with its state read SHALL also have the press `› Abrir a change` (`› Open the
change`), which shows its change panel.

#### Scenario: A ready line
- **WHEN** the person presses a ready line with a title, a description and a text
- **THEN** the description, the line's own text and its id are drawn under it, with no Open press, and the pane stays on the roadmap panel

#### Scenario: A line of this clone
- **WHEN** the unfolded line is in progress on this clone at the third of 15 stages
- **THEN** it also reads its stage's title with `2 de 15 etapas feitas`, and `› Abrir a change`

#### Scenario: A line on another machine
- **WHEN** the unfolded line is in progress on `linux-box`
- **THEN** its description, stage when known, text and id are drawn, and no Open press

#### Scenario: No description
- **WHEN** the board gives a line no description
- **THEN** no line is drawn in its place, and the line's own text and id are

#### Scenario: No text
- **WHEN** the board gives a line an empty text
- **THEN** neither the text nor its label is drawn, and the id is

### Requirement: Every press carries one mark
On the roadmap panel every element a press acts on SHALL be drawn as a button whose label starts with `› `,
or with `⌄ ` when it is unfolded or selected, and no other element SHALL start with either sign. The text
form SHALL print the same signs.

#### Scenario: The marks
- **WHEN** the roadmap panel is drawn with one line unfolded
- **THEN** every button's label starts with `› ` or `⌄ `, the unfolded line's and the selected choice's with `⌄ `, and no text that is not a button starts with either

#### Scenario: The text form
- **WHEN** the same screen is printed by `/devkit-panel status roadmap`
- **THEN** the labels starting with `› ` or `⌄ ` are the labels of the screen's buttons, in the same order

### Requirement: Lines whose tick and archive disagree are listed apart
The selected roadmap SHALL draw, only when it has such lines, one row per kind with its number, that
unfolds to a plain explanation and the ids: ticked with no archive (`entregues sem registro próprio`),
archived but not ticked (`arquivada, falta marcar a linha`) and begun under the previous script
(`começada no roteiro anterior`). A line of the last two kinds SHALL also be among the open lines.

#### Scenario: Ticked with no archive
- **WHEN** a roadmap has 38 lines ticked with no archive
- **THEN** one row reads `38 entregues sem registro próprio` (`38 delivered with no record of their own`) and unfolds to the explanation and the 38 ids, and none of them is among the open lines

#### Scenario: Archived but not ticked
- **WHEN** a roadmap has one line archived but unticked
- **THEN** it counts as left, is drawn among the open lines as `arquivada, falta marcar a linha`, and one row `1 arquivada, falta marcar a linha` unfolds to its id

#### Scenario: The previous script
- **WHEN** a roadmap has one unticked line whose change began under the previous script
- **THEN** it counts as left, is drawn among the open lines as `começada no roteiro anterior`, and one row of that kind unfolds to its id

#### Scenario: None of them
- **WHEN** a roadmap has no line of the three kinds
- **THEN** none of the three rows is drawn

### Requirement: The delivered lines are folded
After the open lines and the lines listed apart, a roadmap with a delivered line SHALL draw one row with
their number, the ticked and the archived together, that unfolds to the first 20 ids with an archived
change, how many more there are, and how many are on the row of the lines with no record of their own.

#### Scenario: Many delivered
- **WHEN** a roadmap has 92 lines ticked, 54 of them archived and 38 with no archive, and the person presses `› Ver as 92 já entregues`
- **THEN** the 20 newest archived ids are listed, then `… e 34 mais`, then one line saying the other 38 are on the row `sem registro próprio`

#### Scenario: One delivered
- **WHEN** one line is delivered
- **THEN** the row reads `› Ver a 1 já entregue` (`› See the 1 delivered`)

#### Scenario: None delivered
- **WHEN** no line of the roadmap is ticked
- **THEN** the row is not drawn

### Requirement: One banner holds the figures over every roadmap
Under the title the roadmap panel SHALL draw one banner line over every roadmap: how many changes wait for
the owner, a stuck line among them, and how many others are in progress, a change on another machine among
these. An id on two roadmaps SHALL count once and a count of one SHALL read in the singular.

#### Scenario: Nothing waits
- **WHEN** two changes are in progress, one on this clone and one on `linux-box`, and none waits
- **THEN** the banner reads `Nada espera você · 2 changes em andamento` (`Nothing waits for you · 2 changes in progress`)

#### Scenario: One waits
- **WHEN** one change waits for the owner and one runs
- **THEN** the banner reads `1 change espera você · 1 em andamento` (`1 change waits for you · 1 in progress`)

#### Scenario: One in progress and none waiting
- **WHEN** one change is in progress and none waits
- **THEN** the banner reads `Nada espera você · 1 change em andamento` (`Nothing waits for you · 1 change in progress`)

#### Scenario: One waits and nothing else
- **WHEN** one change is in progress and waits for the owner
- **THEN** it counts once and the banner reads `1 change espera você · nada em andamento` (`1 change waits for you · nothing in progress`)

#### Scenario: Nothing in progress
- **WHEN** no change waits and none is in progress
- **THEN** the banner reads `Nada espera você · nada em andamento` (`Nothing waits for you · nothing in progress`)

### Requirement: The change panel's Now box shows how long the change has been in its state
The change panel's Now box SHALL show how long ago the state's `since` was by the pane's own clock:
`agora` (`now`) under one minute, then whole minutes, hours or days (`12 min`, `5 h`, `2 d`), in the
pack's language. A `since` that is `null` or cannot be read SHALL draw no time.

#### Scenario: The Now box of the change panel
- **WHEN** the change panel shows a change running whose `since` is 12 minutes old, then one waiting for the owner at 5 hours, then one with `since` `null`
- **THEN** the Now box draws `12 min` left of the `Claude age` pill, then `5 h` left of the `você age` pill, then no time

#### Scenario: The units
- **WHEN** a `since` is 59 seconds, 60 seconds, 59 minutes, 60 minutes, 23 hours and 59 minutes, 24 hours, or 48 hours old, or a few milliseconds after the pane's clock
- **THEN** the time reads `agora`, `1 min`, `59 min`, `1 h`, `23 h`, `1 d`, `2 d`, and `agora`

#### Scenario: English
- **WHEN** the pack's `language` is `en`
- **THEN** the same times read `now`, `12 min`, `5 h` and `2 d`
