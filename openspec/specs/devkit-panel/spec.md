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
- **THEN** the roadmap panel draws the board of `alpha` alone

### Requirement: The session's branch decides the panel shown first
When the branch of the session's worktree is the id of a change whose folder `openspec/changes/<id>/`
is in that worktree, the pane SHALL open on that change's panel; otherwise on the roadmap panel. A press
on a change's line of the roadmap panel SHALL show that change's panel in the same pane, and "› Roadmap"
SHALL show the roadmap panel again; neither SHALL open a session.

#### Scenario: A session on a change's branch
- **WHEN** the pane opens in a worktree on branch `feat` that holds `openspec/changes/feat/`
- **THEN** it shows the change panel of `feat`

#### Scenario: A branch that is no change of this worktree
- **WHEN** the worktree is on `main`, on a detached head, or on a branch `feat` with no folder `openspec/changes/feat/` in it
- **THEN** it shows the roadmap panel

#### Scenario: Switching inside the pane
- **WHEN** the person presses the line of `feat` under In progress, then "› Roadmap"
- **THEN** the pane shows the change panel of `feat`, then the roadmap panel, and no session is opened or listed

### Requirement: The roadmap panel draws one board per roadmap
The roadmap panel SHALL draw one board per roadmap, `default` first, then the named roadmaps by name.
Each board SHALL have its name, "N of M changes archived. K left.", the run's places or "no run under
way", a strip of one wagon per round with lines not yet complete with its delivered count out of its total, and the groups In
progress, Ready to start, Waiting for another change, Stuck and a folded Archived.

#### Scenario: Two roadmaps
- **WHEN** the project has `openspec/roadmap.md` with a run file of 4 places and `openspec/roadmaps/alpha.md` with no run file
- **THEN** the `default` board comes first with "up to 4 changes at a time, in this run", the `alpha` board second with "no run under way", each with its own counts, wagons and groups

#### Scenario: Only the default roadmap
- **WHEN** the project has only `openspec/roadmap.md`
- **THEN** one board is drawn

#### Scenario: Only the open rounds are wagons
- **WHEN** a board has 65 rounds, 54 of them with every line archived, 4 with lines not all archived and 7 with no line
- **THEN** its strip's title reads "54 of 58 complete" and 4 wagons are drawn, one per round with lines not yet complete in file order, and the 7 rounds with no line are neither wagons nor counted

#### Scenario: A board with no round
- **WHEN** a roadmap file has no `## ` heading, so its board has no round
- **THEN** the board draws neither the strip's title nor a wagon, and its count line and groups are still drawn

#### Scenario: Only rounds with no line
- **WHEN** every round of a board has no line
- **THEN** the board draws neither the strip's title nor a wagon

#### Scenario: Every round complete
- **WHEN** every round of a board that has lines has them all archived
- **THEN** the strip's title reads "N of N complete" and one line "Every round complete." stands where the wagons would be

#### Scenario: The count line with one left
- **WHEN** a board has 73 of 74 lines archived
- **THEN** its count line reads "73 of 74 changes archived. 1 left.", in Portuguese "73 de 74 changes arquivadas. Falta 1."

#### Scenario: The groups
- **WHEN** a board holds a change waiting for `a` and a stuck change with a reason
- **THEN** the waiting line names `a`, the stuck line carries the reason, and a board with nothing stuck reads the Stuck group's empty line

#### Scenario: The archived list
- **WHEN** a board has 68 archived changes and the person presses "› Archived 68"
- **THEN** the 20 newest ids are listed, then one line "… and 48 more"; with 20 or fewer, every id and no such line

### Requirement: The figures for the whole project count every roadmap
Each board SHALL keep its own count line, places line, strip and groups. The Now box SHALL be drawn once,
above the first board, and count the changes of every roadmap; the change panel's "› Roadmap" and the
band's roadmap line SHALL sum every roadmap's changes in progress, changes waiting for the owner, and
archived and total lines. With one roadmap these are that board's own figures.

#### Scenario: The work is on the named roadmaps
- **WHEN** the default roadmap has 69 of 74 lines archived, 4 ticked but not archived, and nothing in progress, and named roadmaps holding 15 more lines have 3 changes in progress, one of them `waiting-for-owner`
- **THEN** the Now box, above the `default` board, reads one change waiting for the owner; the band reads 3 in progress, 1 waiting for the owner and 69 of 89 archived; the change panel's "› Roadmap" reads 69 of 89 archived; and the `default` board's own count line still reads 69 of 74

#### Scenario: One roadmap
- **WHEN** the project has only `openspec/roadmap.md`
- **THEN** the Now box, the band and "› Roadmap" read that board's figures

#### Scenario: A change on two boards
- **WHEN** the same id is in the in-progress group of two boards
- **THEN** it counts once in the figures for the whole project

### Requirement: A line under In progress shows the change's stages and who acts
Each line under In progress SHALL carry its stage's title, its phase when the state gives one, who
acts, "N of M stages" and one dot per stage of the state's `stages`: done before the current stage, now
at it, not started after it. A change in `waiting-for-owner` or `blocked` SHALL read "you act"; any
other state "Claude acts". A change open only on another machine SHALL read "open on <machine>", then
the above from its board row's state when it carries one, with no press.

#### Scenario: A change at its third stage
- **WHEN** the state gives `stages` of 15 entries and `stage` the third
- **THEN** the line reads "2 of 15 stages" with 2 done dots, 1 now dot and 12 not-started dots

#### Scenario: A change with no stage list
- **WHEN** the state gives a change no `stage` and no `stages`
- **THEN** its line has no dots and no stage count

#### Scenario: Who acts
- **WHEN** one change is `waiting-for-owner`, one `blocked`, one `running` and one `waiting-on-github`
- **THEN** the first two read "you act", the others "Claude acts", and the roadmap panel's Now box counts two changes waiting for the owner

#### Scenario: A stuck line and a line never read
- **WHEN** the `default` board has one in-progress change whose state was never read and one stuck line with the reason "a step of the archive failed", and a named board has one in-progress change `waiting-for-owner`
- **THEN** the Now box counts two changes waiting for the owner, the never-read line counts for nobody and reads no who-acts text, and the box names the stuck line of `default` with the board's reason, since boards come in drawn order and, inside one, in-progress lines before stuck lines

#### Scenario: Another machine
- **WHEN** the board lists a change open only on the machine `avell`, its row carrying no state
- **THEN** its line reads "open on avell" with no dots, no stage count and no press

#### Scenario: Another machine with its state
- **WHEN** the board lists `s` open only on `avell`, its row carrying a state at the implementation, phase 2 of 6, `running`, the third of 15 stages
- **THEN** its line reads "2 of 15 stages", the line under it `aberta em avell · implementação, fase 2 de 6 · Claude age` (`open on avell · implementation, phase 2 of 6 · Claude acts`), and its dots, with no press; on a machine with no name the line under it starts `aberta em outra máquina · `

#### Scenario: Another machine waiting for the owner
- **WHEN** the board holds `a` of this clone `running` and `s` open only on `avell` whose row's state is `waiting-for-owner`
- **THEN** `s`'s line reads "you act" in the accent colour, and the Now box, the counts line, the line of who owes the next action and the band count no change waiting for the owner

### Requirement: The change panel shows the change and its stages
The change panel SHALL show the change's id, the summary line of its proposal, the repository and
branch, the driver and the ship mode, a Now box with who acts, one row per stage of the state's
`stages` marked ✓ passed, – not applicable, ● current or ○ other, "N of M" counted as on the roadmap
panel, the agents the flow names per stage with that stage's state, the documents present (each a press that opens its text) and "›
Roadmap" with the archived and total counts of every roadmap.

#### Scenario: The stage rows
- **WHEN** the state lists 15 stages with `implementation` current and the stage results of the same state entry say `mockup` does not apply
- **THEN** 15 rows are drawn, `mockup` with –, `implementation` with ● and its phase and tasks, the later rows with ○, and "10 of 15" equals the count on the change's roadmap line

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
list or open a session, call another tool or write a file. A press SHALL only refresh, switch the panel
shown, unfold a list, open the stage detail, the help panel or a document's text in the second pane, or, on the band, open
the pane.

#### Scenario: Every trigger and every press
- **WHEN** the session starts, the pane opens, a turn ends, the timer ticks, `/devkit-panel status` is sent with no word and with each of `roadmap`, `change`, `stage` and `help`, and every button and link of the five screens is pressed
- **THEN** no prompt is filled or submitted, no tool of the app is called, no file is written, and no pane opens except on the press that asks for it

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
- **WHEN** the boards list `a` in progress on two roadmaps, `s` in progress on the machine `avell`, and `r` ready, in a session on no change's branch
- **THEN** no `state --change` runs; `a`'s line draws from its row's state entry, and `s`, whose row carries `state` null, draws with no state

#### Scenario: The shown change's files wait for its state
- **WHEN** a change panel is shown for `feat`, whose worktree is not the session's
- **THEN** `tasks.md` and `proposal.md` are read only after `state --change feat` answered, in the worktree that answer names; when that read fails or names no worktree, neither is read and the panel shows one line saying the change could not be read, with no stage rows

#### Scenario: A row with no state
- **WHEN** an in-progress row of the board carries `state` null (no readable action or no run facts for its change, or a row open on another machine)
- **THEN** its line shows no dots, no stage count and no who-acts text, with no error line, and the other lines are drawn

#### Scenario: The roadmap panel alone
- **WHEN** a session on no change's branch, with the roadmap panel shown, reads
- **THEN** no `flow-check.mjs` runs and no `tasks.md` or `proposal.md` is read

#### Scenario: The session's change behind the roadmap panel
- **WHEN** a session on the branch of `feat` shows the roadmap panel
- **THEN** each refresh still reads `feat`'s state and its `tasks.md`, runs no `flow-check.mjs` and reads no `proposal.md` for it, and the band reads `feat`'s phase and tasks

#### Scenario: A pressed change is read while it is shown
- **WHEN** a session on the branch of `feat` presses the line of `bar`, then "› Roadmap"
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
No panel SHALL show a time of day or a duration other than the footer's "updated ... ago, next in ..."
and how long a change has been in its state, which the state command gives as `since`.

#### Scenario: A running change
- **WHEN** a change has run its stage for hours and its state gives `since` `null`
- **THEN** its line, its panel and its detail carry no time

#### Scenario: The screens with no time
- **WHEN** a change's state gives a `since`
- **THEN** the roadmap panel's Now box, the band, the stage detail and the change panel's stage rows carry no time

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
`stage` and `help` SHALL print that screen instead, switching nothing. `/devkit-panel` SHALL open the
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

### Requirement: A line under In progress and the Now box show how long the change has been in its state
A line under In progress whose state was read, of this clone or carried by its row from another
machine, and the change panel's Now box, SHALL show how long ago the state's `since` was by the pane's
own clock: `agora` (`now`) under one minute, then whole minutes, hours or days (`12 min`, `5 h`, `2 d`),
in the pack's language. A `since` that is `null` or cannot be read SHALL draw no time.

#### Scenario: The cards of the approved mock
- **WHEN** at the pane's clock the board holds `coordination-panels` running whose `since` is 30 seconds old, `compozy-driver-gaps` running at 12 minutes and `helper-conductor` waiting for the owner at 5 hours
- **THEN** their lines end with ` · agora`, ` · 12 min` and ` · 5 h`, the first two in the body ink and the third in the accent colour

#### Scenario: No time known
- **WHEN** a line's state gives `since` `null`, the line is open on another machine and its row carries no state, or its state was never read
- **THEN** the line draws no time and reads as it did before this requirement

#### Scenario: A line on another machine with its state
- **WHEN** a line open only on `avell` carries a state whose `since` is 12 minutes old
- **THEN** its line ends with ` · 12 min`, and the pane's own state read of that id, if any, is not used

#### Scenario: The Now box of the change panel
- **WHEN** the change panel shows a change running whose `since` is 12 minutes old, then one waiting for the owner at 5 hours, then one with `since` `null`
- **THEN** the Now box draws `12 min` left of the `Claude age` pill, then `5 h` left of the `você age` pill, then no time

#### Scenario: The units
- **WHEN** a `since` is 59 seconds, 60 seconds, 59 minutes, 60 minutes, 23 hours and 59 minutes, 24 hours, or 48 hours old, or a few milliseconds after the pane's clock
- **THEN** the time reads `agora`, `1 min`, `59 min`, `1 h`, `23 h`, `1 d`, `2 d`, and `agora`

#### Scenario: English
- **WHEN** the pack's `language` is `en`
- **THEN** the same times read `now`, `12 min`, `5 h` and `2 d`

### Requirement: The roadmap panel counts the work of every board in one line
Once, under the Now box and above the first board's rounds strip, the roadmap panel SHALL draw one
line of five counts over every roadmap, an id on two boards counted once: delivered (the archived
lines), working (the changes in progress not waiting for the owner), waiting for you (the Now box's
count), in line (Ready to start) and waiting on another change. With no roadmap it SHALL draw none.

#### Scenario: Two boards
- **WHEN** `default` has 3 archived lines, in progress `a` running, `w` waiting for the owner, `s` open on the machine `avell` and `u` whose state was never read, ready `r1` and `r2`, `x` waiting for `a` and `k` stuck, and `alpha` has 2 archived lines, `a` in progress and `r1` and `r3` ready
- **THEN** the line reads `entregues 5 · trabalhando 3 · esperando você 2 · na fila 3 · esperando outra change 1`, in English `delivered 5 · working 3 · waiting for you 2 · in line 3 · waiting on another change 1`

#### Scenario: The line keeps the Now box and the rounds in place
- **WHEN** the roadmap panel is drawn on the six boards of this repository's board fixture
- **THEN** the counts line comes right after the Now box's last line and before the rounds heading, it is drawn once, and the title, the first board's header and the Now box read as before

#### Scenario: No roadmap
- **WHEN** the board lists no roadmap
- **THEN** no counts line is drawn

### Requirement: The roadmap panel draws who owes the next action before its help link
After the last board and the block of the changes outside the roadmaps, and before the help link,
the roadmap panel SHALL draw one line `quem deve: você (n) · agentes (m)` (`who owes: you (n) ·
agents (m)`). With no roadmap it SHALL draw none.

#### Scenario: The figures of the counts line
- **WHEN** the boards are those of the scenario "Two boards"
- **THEN** after `alpha`'s last line the panel reads `quem deve: você (2) · agentes (3)`, in English `who owes: you (2) · agents (3)`, then the help link's space, then the help link

### Requirement: The who-owes line counts the owner's waits and the agents' work
In the who-owes line of the roadmap panel, n SHALL be the Now box's count of the changes waiting for
the owner plus the outside changes of this clone waiting for the owner, and m the working count of
the counts line plus the other outside changes in progress, a change open on another machine among
them whatever its row's state says.

#### Scenario: Nothing waits
- **WHEN** one board holds `a` and `b` in progress, both running, and nothing stuck
- **THEN** the line reads `who owes: you (0) · agents (2)`

#### Scenario: Changes outside the roadmaps
- **WHEN** the boards are those of the scenario "Two boards" and `outside` holds `o1` waiting for the owner, `o2` running, `o3` whose state was never read and `o4` open only on the machine `avell`
- **THEN** the line reads `quem deve: você (3) · agentes (6)`, in English `who owes: you (3) · agents (6)`

#### Scenario: A change outside on another machine waiting for the owner
- **WHEN** the boards are those of the scenario "Two boards" and `outside` holds only `o4`, open only on `avell`, its row's state `waiting-for-owner`
- **THEN** the line reads `quem deve: você (2) · agentes (4)`, and the Now box, the counts line and the band read as without `o4`

#### Scenario: A change outside that is archived
- **WHEN** a row of `outside` of this clone carries a state entry whose state is `archived`
- **THEN** it counts neither for you nor for the agents

### Requirement: A card of this clone names its machine and opens its change
Each line under In progress of a change on this clone SHALL carry one more row, after its stage marks:
this machine's name and an `Abrir` (`Open`) press that shows that change's panel in the pane, as the
press on the card's id does, and opens no session. A line open on another machine SHALL keep its
`aberta em <machine>` row and carry no Open press. The row SHALL change no other text of the card.

#### Scenario: A card with a machine name
- **WHEN** the pane draws a running card of this clone with stage marks and a `since` 12 minutes old, and this machine's name is `mesa-7`
- **THEN** the card reads its id, its stage count, its sub line ending `· Claude age · 12 min` and its marks as before, then a row `mesa-7` with the press `Abrir`

#### Scenario: A card never read
- **WHEN** a card of this clone has no state read
- **THEN** it still carries the machine row with its Open press, and no sub line, stage count or marks

#### Scenario: A card on another machine
- **WHEN** the board lists `s` open only on the machine `avell`, its row carrying no state
- **THEN** its card reads `aberta em avell` as before, with no machine row and no press, Open or other

#### Scenario: A card on another machine with its state
- **WHEN** the board lists `s` open only on `avell`, its row carrying a state
- **THEN** its sub line starts `aberta em avell · ` and goes on with the stage and who acts, and the card has no machine row and no press, Open or other

#### Scenario: The Open press
- **WHEN** the person presses `Abrir` on the card of `a`
- **THEN** the pane shows the change panel of `a`, and no session is opened, listed or sent to

### Requirement: The pane reads this machine's name once and draws it only on the pane
When the pane opens in a devkit project it SHALL run `hostname` once, with no `--lang`, and take its
first line up to its first dot, each character outside letters, digits, `.`, `_` and `-` made a dash,
at most 64 characters. It SHALL keep the name in memory only and draw it only on the pane; the text of
`/devkit-panel status` and the status tool SHALL read `esta máquina` (`this machine`) in its place.

#### Scenario: Once per opening
- **WHEN** the pane opens, then Refresh is pressed, a turn ends and the timer ticks
- **THEN** `hostname` ran once, after the branch read and before the board read, and a second opening runs it once more

#### Scenario: A name with a domain
- **WHEN** `hostname` prints `mesa-7.local`
- **THEN** the cards of this clone read `mesa-7`

#### Scenario: No name
- **WHEN** `hostname` fails, passes its time limit, prints nothing, or prints a name that does not start with a letter or digit
- **THEN** the cards of this clone read `esta máquina` (`this machine`), and the other reads of the opening still run

#### Scenario: The text form never names the machine
- **WHEN** `hostname` prints `mesa-7` and the session sends `/devkit-panel status roadmap`, or the model calls the status tool
- **THEN** each card of this clone prints `esta máquina · Abrir`, and no printed line holds `mesa-7`

#### Scenario: Outside a devkit project
- **WHEN** the pane opens in a project that did not choose devkit
- **THEN** `hostname` does not run

### Requirement: The roadmap panel draws the changes outside the roadmaps
After the last board and before the who-owes line, the roadmap panel SHALL draw a block headed
`Fora dos roadmaps` (`Outside the roadmaps`) with its count, the note
`Changes não terminadas que nenhum roadmap lista` (`Unfinished changes that no roadmap lists`) and
one line per row of the board's `outside`, drawn as a line under In progress, a row open on another
machine with the state its row carries. With no such row the block SHALL not be drawn.

#### Scenario: One change outside
- **WHEN** the board's `outside` holds `loose`, running at its implementation stage, on this clone, and the boards are those of the scenario "Two boards"
- **THEN** after `alpha`'s last line the panel reads the heading `Fora dos roadmaps` with `1`, the note, the line of `loose` with its stage count, sub line and marks as a card under In progress reads them, and its machine row with `Abrir`, then the who-owes line, in English `Outside the roadmaps` and `Unfinished changes that no roadmap lists`

#### Scenario: The press
- **WHEN** the person presses the line of `loose` in the block, or its `Abrir`
- **THEN** the pane shows the change panel of `loose`, and no session is opened, listed or sent to

#### Scenario: A change outside on another machine
- **WHEN** the board's `outside` holds `s` open only on the machine `avell`, its row carrying no state
- **THEN** its line reads `aberta em avell`, with no machine row and no press

#### Scenario: A change outside on another machine with its state
- **WHEN** the board's `outside` holds `s` open only on `avell`, its row carrying a state at the implementation, phase 2 of 6, `waiting-for-owner`
- **THEN** its line reads its stage count, the line under it `aberta em avell · implementação, fase 2 de 6 · você age` in the accent colour, and its dots, with no machine row and no press, and no `state --change` runs for `s`

#### Scenario: A change outside never read
- **WHEN** a row of `outside` carries `state` null on this clone
- **THEN** its line has no dots, no stage count and no who-acts text, and still its machine row with its Open press

#### Scenario: Nothing outside
- **WHEN** the board's `outside` is empty, or the board answer has no `outside` key
- **THEN** no heading, note or line of the block is drawn, and the who-owes line follows the last board as before

#### Scenario: The rows carry the states
- **WHEN** the board's `outside` holds `loose` with its state entry, in a session on no change's branch
- **THEN** no `state --change` runs for `loose`, and its line draws from its row's entry

### Requirement: The figures over the boards leave the outside changes out
The counts line under the Now box, the Now box and the band's roadmap line SHALL count only the
roadmaps' changes; a row of the board's `outside` SHALL change none of their figures.

#### Scenario: A change outside waiting for the owner
- **WHEN** the boards are those of the scenario "Two boards" and `outside` holds one change waiting for the owner and one running
- **THEN** the counts line still reads `entregues 5 · trabalhando 3 · esperando você 2 · na fila 3 · esperando outra change 1`, the Now box counts 2 changes waiting for the owner, and the band reads the same figures as without them
