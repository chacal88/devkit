# roadmap-coordination Specification

## Purpose
Lets a person run the whole roadmap with one command, `/devkit roadmap`, which starts every change
whose dependencies are archived, several at once up to a number set per run, holds new starts while
the machine is loaded, and asks the owner's gates one change at a time; and see where everything is
with `/devkit status`.

## Requirements

### Requirement: The run and the status command run only where the change command runs
`/devkit roadmap` and `/devkit status` SHALL answer as `/devkit change` does, and run nothing, in a
folder without `openspec/`, in a project whose schema is not `devkit` or `devkit-lite`, with an
unknown setting, and with the `script` driver. With the `compozy` driver they SHALL run as the
requirement on the CompozyOS roadmap says.

#### Scenario: A project not set up
- **WHEN** `/devkit roadmap` or `/devkit status` is typed in a project whose schema is another one
- **THEN** the reply says the project is not set up for devkit, and nothing is started or written

#### Scenario: Another driver
- **WHEN** `devkit.driver` is `script` and `/devkit roadmap` is typed
- **THEN** the reply says that driver is not built yet and names round 22, and nothing is started

#### Scenario: The CompozyOS driver
- **WHEN** `devkit.driver` is `compozy` and `/devkit roadmap 2` is typed
- **THEN** the roadmap runs in CompozyOS, and the session starts no change itself

### Requirement: A roadmap line is started only when its dependencies are archived
A line of `openspec/roadmap.md` SHALL be a candidate when it is unticked and its change is not
archived on the default branch. A candidate SHALL start only when every change its `after:` names is
archived on the default branch, read as `/devkit change` reads it; the tick SHALL gate nothing.
Candidates SHALL start in the order of the file.

#### Scenario: Every dependency archived
- **WHEN** a line names `after: a` and `a` is archived on the default branch while its own line is still unticked
- **THEN** the line's change is started when a place is free

#### Scenario: A dependency not archived
- **WHEN** a line names `after: a` and `a` is ticked on the roadmap but has no archived folder on the default branch
- **THEN** the line's change is not started and waits for `a`

#### Scenario: A ticked line, or an archived change
- **WHEN** a line is ticked, or its change is archived on the default branch
- **THEN** its change is never started

#### Scenario: The order of the file
- **WHEN** two lines are ready and one place is free
- **THEN** the line that comes first in the file, round then line, is started

### Requirement: The number can change during a run
Typing `/devkit roadmap <n>` again while the run is under way (it records item sessions and no end) SHALL change the number of that run, from
any session of the clone. A higher number SHALL let more changes start; a lower one SHALL interrupt no
helper or item's session and only keep new claims and orders back until the changes holding places
fall below it.

#### Scenario: A higher number
- **WHEN** a run with the number 1 has one open change and the person types `/devkit roadmap 2` while another line is ready
- **THEN** the other change is started at a later tick, or by the order the run's session records on its next turn, and the change already open goes on

#### Scenario: A lower number
- **WHEN** a run with the number 3 has three changes holding places and the person types `/devkit roadmap 1`
- **THEN** no helper or item's session is stopped or interrupted, and no change takes a place or gets an order while two or more still hold one

### Requirement: Starts are held while the machine is loaded
Before a tick claims an item whose next stage takes a place, the processor load of the last minute
per logical core SHALL be read as a percentage. At or above the person's limit (`load_limit`, 80 when
unset or not a whole number from 1 to 1000) no such item SHALL be claimed on this machine; the hold
SHALL be said once and released by itself at a tick below the limit. A stage under way SHALL never be
stopped by the load.

#### Scenario: Loaded with nothing open
- **WHEN** no roadmap change holds a place, an item's implementation is ready, and the load reads 92 with the limit 80
- **THEN** the item is not claimed, and one line says the start is held, with 92% and the limit 80%, and that the owner can say to start it anyway

#### Scenario: The hold is said once
- **WHEN** the load stays at or above the limit at the next ticks
- **THEN** no new line about the hold is shown

#### Scenario: The load falls
- **WHEN** a start is held and a later tick reads the load below the limit
- **THEN** the item is claimed without a word from the owner

#### Scenario: The load falls in a run with a session per change
- **WHEN** line `a` is pending while the load reads 92 with the limit 80, and the load falls below it once `a` reaches its implementation
- **THEN** `a`'s grill and plan were driven by ticks meanwhile, because they take no place, and only its taking of a place waited for the load

#### Scenario: A change under way
- **WHEN** a helper is driving a stage and the load rises above the limit
- **THEN** that stage goes on to its end

#### Scenario: An unset or unreadable limit
- **WHEN** the person's `load_limit` is absent, `80%`, `0` or not substituted
- **THEN** the limit is 80

#### Scenario: A system that reports no load
- **WHEN** the system reports a load of 0
- **THEN** the machine never counts as loaded

#### Scenario: Loaded while another machine answers
- **WHEN** the machines setting lists `avel`, `avel` answers, a line is ready at a tick, and the load reads 92 with the limit 80
- **THEN** the change is not opened for `avel`, and the hold is said once

### Requirement: Stopping a run orders nothing new and records its end once none is in flight
`/devkit roadmap stop` SHALL claim and order nothing new and let each helper or item's session in
flight finish the step it is in and record its wait; once none is in flight the run SHALL record its
end, as "A run's end is recorded with no task to delete" (`roadmap-conductor`) says. On a run file that
records only an earlier task and no item session, the typed stop clears the task, names it and records no end.
The reply SHALL say where each open change stays.

#### Scenario: Stop with two stages under way
- **WHEN** the person types `/devkit roadmap stop` while two helpers or item sessions drive a stage each and a third change waits for the owner
- **THEN** the reply says the run is stopping and where each of the three stays, no claim or order is recorded after the two drives end, and the run's end is recorded once both released their claims

### Requirement: The roadmap command goes on from where a stop left each change
After `/devkit roadmap stop`, `/devkit roadmap` SHALL go on from the places where the stop's reply
said each open change stays.

#### Scenario: The run after a stop
- **WHEN** the two drives ended and the person types `/devkit roadmap`
- **THEN** no scheduled task is recorded or created, the run's end is cleared, the item sessions still open are kept and sessions are started only for the queued items that have none, and the run's session orders or wakes each change, when it is ready, to go on from its files

### Requirement: A blocked change keeps its place
A blocked change SHALL keep its place; the session SHALL say so once with the reason, the other
changes SHALL go on, and the changes whose `after:` names it SHALL wait.

#### Scenario: A stage fails
- **WHEN** a change's stage agent reports a failure on Opus, or its retry on the next model up fails too, in a run with two places
- **THEN** one line says the change stopped and why, the other open change goes on, and no new change takes its place

#### Scenario: A change that cannot be opened
- **WHEN** a ready line's change cannot be opened because its name is already taken by a branch
- **THEN** one line says it could not be opened, it fills its place as blocked, and its dependents wait

#### Scenario: A change stops while nothing else runs
- **WHEN** a change stops and no other change of the run is under way
- **THEN** its line says the change stopped, why, and that the changes after it wait, and does not say that the others go on

### Requirement: A project without a roadmap is offered a draft
In a project without `openspec/roadmap.md`, `/devkit roadmap` SHALL start nothing and offer to write
a draft. On a yes, the draft SHALL be written in the session's checkout with one unticked line, with
no `after:`, per unfinished change of the current script, committed nowhere; the reply SHALL name the
changes of the previous script left out. On a no nothing SHALL be created.

#### Scenario: The offer
- **WHEN** `/devkit roadmap` is typed in a project without a roadmap
- **THEN** the reply offers to write a draft, and no file is written and no change started

#### Scenario: The draft on a yes
- **WHEN** the owner says yes and the project has `a` and `b` unfinished on the current script and `c` on the previous one
- **THEN** `openspec/roadmap.md` holds a round with the lines `a` and `b` and no `after:`, it is not committed, the reply names `c` as left out, and no change is started

#### Scenario: A file that appeared meanwhile
- **WHEN** the draft is asked for and `openspec/roadmap.md` exists
- **THEN** the file is not overwritten

### Requirement: Changes outside the roadmap are left alone
A change that is not on the roadmap, and a change begun under the previous script, SHALL never be
started or resumed by a run, SHALL fill no place and SHALL raise no question. A roadmap line whose
change began under the previous script SHALL be skipped with one line, and its dependents SHALL wait.

#### Scenario: An unfinished change not on the roadmap
- **WHEN** a change is unfinished on the current script and not on the roadmap
- **THEN** the run never hands it a stage and it fills no place

#### Scenario: A roadmap line on the previous script
- **WHEN** a roadmap line's change is unfinished and the earliest stage of its script that has a file has no stage header on any of its files, with or without headed later files
- **THEN** one line says it is left alone, it fills no place, and every line whose `after:` names it waits

#### Scenario: A headerless file that does not make a change previous
- **WHEN** a roadmap line's change has a headed earliest stage file and a headerless later one, or a stage of several files of which only some are headerless
- **THEN** the change is open on the current script and fills its place

### Requirement: The status command shows the whole picture
`/devkit status` SHALL change nothing and print a count line, a load line only while starts are held,
then, in order and each only when it has a row: the machines (only with the machines setting set),
waiting for the owner (from the run file's lines), under way, blocked, in the queue and outside the
roadmap. Each open change's row SHALL name its machine whenever a machine other than this one is
listed or holds a change. It SHALL work in any session, with or without a run.

#### Scenario: The owner's board
- **WHEN** a run with the number 4 holds one change at the plan approval, one in phase 2 of 4 of its implementation, one blocked by red tests, two lines in the queue (one ready, one waiting for another change), nine archived lines, an unfinished change of the previous script, and the load reads 92 with the limit 80, with the machines setting unset and no change open on another machine
- **THEN** the board's first line reads "Roadmap: 3 abertas de 4 · 2 na fila · 9 arquivadas" in Portuguese, the second "Começos segurados: processador em 92% (limite 80%)", and the five blocks follow in order with one row per change, ids aligned

#### Scenario: Blocks with nothing in them
- **WHEN** no change is blocked and none waits for the owner
- **THEN** those two blocks are not printed

#### Scenario: Nothing is changed
- **WHEN** `/devkit status` runs
- **THEN** no file, branch, worktree or bookkeeping is written and no change is started

#### Scenario: A ticked line not archived, and an archived line not ticked
- **WHEN** one line is ticked without an archived folder and another is archived but unticked
- **THEN** both are listed outside the roadmap, each saying which it is

#### Scenario: No roadmap
- **WHEN** `/devkit status` is typed in a project without `openspec/roadmap.md`
- **THEN** the reply says there is no roadmap and lists each unfinished change with where it stopped

#### Scenario: A ready line waits for a place only when the places are taken
- **WHEN** the number is 3, one change holds a place, three lines `a`, `b` and `c` are ready to take one in that order, and the load is below the limit
- **THEN** `a` and `b` read "ready to start", `c` reads "ready, waits for a place", and no load line is printed

#### Scenario: Every place taken
- **WHEN** the number is 1, one change holds the place and a line is ready to take one
- **THEN** the ready line reads "ready, waits for a place" whatever the load

#### Scenario: A free place and a loaded machine
- **WHEN** the number is 2, nothing holds a place, two lines are ready to take one and the load is at or above the limit
- **THEN** the load line is printed and both lines read "ready, held by the load"

#### Scenario: A line for the owner
- **WHEN** the run file holds a line for `a`'s plan approval
- **THEN** `a` is listed under the owner's block with that gate, and the row says the answer is given in the session the run was typed in

#### Scenario: A ready line waiting for the owner's next message
- **WHEN** a run file written before the run had a task records line `a` as a start left for the owner's next message
- **THEN** that record is not read, and `a`'s row reads as any ready line of the queue

#### Scenario: A claimed change
- **WHEN** `a` has a live claim and its helper drives its design
- **THEN** `a` is listed under way at its design

#### Scenario: A change open only on another machine
- **WHEN** line `a`'s branch is on `origin` with a claim naming `avel`, `a` is not open in this clone, and the machines setting is unset
- **THEN** `a` is listed under way with its row naming `avel` and saying it is open there, it is not in the queue, and the rows of this clone's open changes name this machine

#### Scenario: The machines block
- **WHEN** the machines setting lists `avel` with 2 places, the number is 1, `avel` answers and holds one change in its implementation and one at its grill, and this machine holds one change at its plan
- **THEN** the count line gives the open changes, the queue and the archived ones with no number of places, the machines block lists this machine first with 0 of 1 places taken and 1 open, then `avel` with 1 of 2 places taken and 2 open, and each open change's row names its machine and its stage

#### Scenario: GitHub cannot be read
- **WHEN** `/devkit status` runs and the branches on `origin` cannot be listed
- **THEN** the board is printed from this clone alone with one line saying the changes open on other machines could not be read

### Requirement: The run's replies come from the one message table
Every line and reply of `/devkit roadmap` and `/devkit status` SHALL come from the message table of
`/devkit change`, in the person's language (`pt-BR` or `en`), with no internal term.

#### Scenario: Both languages
- **WHEN** every new message of the table is rendered in English and in Brazilian Portuguese
- **THEN** both languages have the same keys and none holds a stage, role or step id, a file name, a script name or an option, except the budget stop's reply of `/devkit change`, which names the change's settings file

#### Scenario: A blocked line for every reason
- **WHEN** a change of the run stops for any reason a change can stop with (a stage failed too often, a change of the previous script, a change that could not be opened, and every other)
- **THEN** its line and its entry in the list of a run that ends say that reason in the person's language, with the reason's own details, and the run goes on

#### Scenario: A gate phrase for every owner gate
- **WHEN** a change of the run waits for the owner at any gate a change can wait at (the grill, the plan approval, the retro, a merge, a decision, a disputed review, an unfinished file, a delivery by hand, a token budget reached)
- **THEN** its line names the change and says what the owner is asked for in the person's language

### Requirement: The owner can start held changes anyway
While a start is held by the load, the owner's own message saying to start anyway, typed in the
session the run was typed in, SHALL let the next tick claim the changes held at that moment whatever
the load. It SHALL hold for those changes only: a change that becomes ready later SHALL be held again
and its hold line shown again. Nothing but the owner's own message SHALL start a held change.

#### Scenario: Start anyway
- **WHEN** two places are free, two items are held by the load at 95 with the limit 80, and the owner says to start anyway
- **THEN** the next ticks claim both items and no line about the hold is shown

#### Scenario: A change ready later
- **WHEN** after that, in the same run, a third item becomes ready to take a place with the load still at 95
- **THEN** its start is held, the hold line is shown again, and the owner is asked again

#### Scenario: No kept permission
- **WHEN** the held changes were claimed anyway
- **THEN** the run's bookkeeping holds nothing that starts a later change

### Requirement: The loop refuses an id that is not a change id
Every change id the session passes to the roadmap loop, to name the stage that came back, the change
an end is declared for, or the change a wait on GitHub is for, SHALL have the form of a change id on
the roadmap: a letter or a digit, then letters, digits, `_`, `.` or `-`. Any other id SHALL be
refused with a message naming it, before anything is read or written.

#### Scenario: A stage that came back with a strange id
- **WHEN** the session asks for the next decision naming the change `__proto__` as the one whose stage came back
- **THEN** the call exits with a message naming `__proto__` and the run's bookkeeping is unchanged

#### Scenario: An end declared for a strange id
- **WHEN** the session declares a blocked end for the change `../x`
- **THEN** the call exits with a message naming `../x`, no end is recorded and the bookkeeping is unchanged

### Requirement: The bookkeeping is written whole or not at all
Every write of the run's bookkeeping SHALL either replace the file whole or leave it as it was, and a
write that fails SHALL leave no temporary file beside it.

#### Scenario: A write that fails
- **WHEN** writing the run's bookkeeping fails after its temporary file was created
- **THEN** the call reports the failure, the file is as it was before the call, and no temporary file is left in its folder

### Requirement: The board places each open change by its state
`/devkit status` SHALL place the row of each open change by the change's state as the state command
gives it: `waiting-for-owner` in the block of changes waiting for the owner, `blocked` in the blocked
block, `running` and `waiting-on-github` under way; a roadmap line another machine claims SHALL be under way there.
Its blocks, its counts and the words of every row SHALL stay as they are, but for the row of a ready change
of a conducted run, which says how the change goes on.

#### Scenario: One change in each state
- **WHEN** a run holds one change at the plan approval, one claimed and driven by its helper, one waiting on GitHub's checks, one blocked by red tests and one archived
- **THEN** the board lists the first under "Waiting for you", the second and third under "Under way", the fourth under "Blocked", and the archived one in no block

#### Scenario: A change with no session of its own
- **WHEN** a run file written before the run had a task says its changes run in sessions of their own, and open change `a` has no session recorded
- **THEN** that record is not read, and `a`'s row is the one its claim, its waits and its lines give

#### Scenario: A change waiting for the next tick
- **WHEN** in a run whose file records its item sessions and no end, an open roadmap change has no claim and no wait recorded
- **THEN** its row is under "Under way" and says whether a session goes on with it, as "The row of a ready change says whether a
  session goes on with it" gives

#### Scenario: GitHub does not answer
- **WHEN** an open roadmap change waits on GitHub because GitHub did not answer
- **THEN** its row is under "Under way" and says it is waiting on GitHub, which did not answer

#### Scenario: The board and the command agree
- **WHEN** `/devkit status` and the state command run on the same project and run file
- **THEN** every open roadmap change's block on the board is the block of its state in the command's output, but for a roadmap line another machine claims

### Requirement: A line open on another machine is never opened again
A roadmap line whose branch exists on `origin` with its change's folder, and whose change is not open
in this clone and not archived on the default branch, SHALL be open on another machine. A run SHALL
never open it nor show it as ready; it SHALL fill no place of this machine, and lines whose `after:`
names it SHALL wait for its archive.

#### Scenario: Three changes opened on the Linux worker
- **WHEN** lines `a`, `b` and `c` were opened on another machine, their branches are on `origin`, and `/devkit roadmap 3` is typed on the Mac
- **THEN** none of them is opened on the Mac, no line says one started, and the board lists the three as open on their machine

#### Scenario: A dependent line
- **WHEN** line `d` names `after: a` and `a` is open on another machine
- **THEN** `d` waits for `a`

#### Scenario: Claimed between two decisions
- **WHEN** a decision chose to open `a`, and another machine's claim of `a` reached `origin` before this machine's push
- **THEN** the opening is refused, no blocked line is kept for `a`, and the next decision lists `a` as open on the other machine

### Requirement: The person's machines setting
The devkit-openspec pack SHALL have a per-person `machines` setting: a JSON list whose entries each give
`host` (the app's SSH connection name), `folder` (the absolute path of the repository there) and
`places` (a whole number from 1 up). Unset, empty or not substituted, every change SHALL run on this
machine exactly as before. A malformed setting, or an entry that lacks a field, SHALL be refused
naming it.

#### Scenario: Unset
- **WHEN** the setting is absent, empty, `[]` or not substituted, and `/devkit roadmap 2` is typed
- **THEN** the run behaves as before this change: every change opens on this machine, every open change fills one of the 2 places, and no machine is reached over SSH

#### Scenario: An entry that lacks a field
- **WHEN** the setting is `[{"host":"avel","folder":"/home/me/repos/devkit"}]` and `/devkit roadmap` or `/devkit status` is typed
- **THEN** the reply names the entry `avel` and its missing `places`, nothing is started or written, and no machine is reached

#### Scenario: Not a list
- **WHEN** the setting is `avel:/home/me/repos/devkit:2`
- **THEN** the reply says the machines setting is not a list it can read and shows the form of one entry, and nothing is started or written

#### Scenario: Read entries
- **WHEN** the setting is `[{"host":"avel","folder":"/home/me/repos/devkit","places":2}]`
- **THEN** the run reaches `avel` over SSH in `/home/me/repos/devkit`, counts 2 places there, and this machine comes first with the run's number as its places

### Requirement: A change opens on the machine with the fewest open changes
In a conducted run, each change a tick opens SHALL open on this machine, whatever the machines setting
lists: a machine the app reaches as an SSH host holds no scheduled task and runs no conductor, so no
change SHALL be opened for it. While this machine's load is at or above the limit, the start SHALL be
held, with its line. The machines setting SHALL serve the board and the claims read on `origin`.

#### Scenario: The fewest open changes
- **WHEN** this machine holds two open changes, `avel` holds one, both answer, the load is below the limit, and line `e` is ready at a tick
- **THEN** `e` is opened on this machine, not for `avel`

#### Scenario: A tie
- **WHEN** this machine and `avel` hold one open change each, both answer and the load is below the limit
- **THEN** the ready change is opened on this machine

#### Scenario: Several ready lines
- **WHEN** this machine and `avel` hold nothing, three lines are ready and the load is below the limit
- **THEN** the first three ticks open them, all on this machine, because the grill and the plan take no place

#### Scenario: Loaded and nobody answers
- **WHEN** the load reads 92 with the limit 80 and `avel` does not answer
- **THEN** no change is opened, and the hold line and the board say the start is held

#### Scenario: Loaded while a listed machine answers
- **WHEN** the load reads 92 with the limit 80 and `avel` answers
- **THEN** no change is opened, and the hold line and the board say the start is held

### Requirement: A place is taken from the implementation on
With the machines setting set, a change SHALL take a place on its machine only from its implementation
on; its grill and its plan SHALL start at once. This machine's places SHALL be the run's number,
counted over the places its run file holds; another machine's those of its entry, recorded in each
change's claim when it is opened and counted from `origin`.

#### Scenario: Grill and plan never wait
- **WHEN** the machines setting lists `avel`, which does not answer, this machine's only place is held by change `b` in its implementation, and line `c` is ready at a tick with the load below the limit
- **THEN** `c` is opened on this machine and its grill is driven by that tick's helper

#### Scenario: The board's places
- **WHEN** `avel`'s entry gives 2 places and `avel` holds one change in its review and two at their plan
- **THEN** the machines block reads 1 of 2 places taken and 3 open for `avel`

### Requirement: A machine that does not answer keeps its changes
A listed machine that does not answer over SSH within the bounded time SHALL get no new change. The
board SHALL mark it "no answer", and each of its open changes SHALL be shown with the machine and "no
answer" in place of the stage; they keep their places, and nothing reopens them on another machine.

#### Scenario: The Linux worker is asleep
- **WHEN** `avel` holds changes `a` and `b`, does not answer, and line `e` is ready at a tick with this machine below the load limit
- **THEN** `e` is opened on this machine, `a` and `b` are not opened anywhere, and one line says `avel` does not answer

#### Scenario: The board of a silent machine
- **WHEN** `/devkit status` runs while `avel` does not answer
- **THEN** the machines block reads "no answer" for `avel`, and the rows of `a` and `b` name `avel` and read "no answer" in place of their stage

#### Scenario: The machine answers again
- **WHEN** `avel` answers at a later tick
- **THEN** its changes show their stages again, and it takes no new change of a conducted run

### Requirement: A place is held only by a change that loads the machine
In a roadmap run, a change SHALL hold a place only while its current stage is the implementation, a
unit or E2E test stage, the evidence or the review, whatever its state. At most the run's number of
changes SHALL hold a place at once; the grill and the plan SHALL need none. A change that needs a place
and finds none, or finds the machine loaded, SHALL wait, recorded in the run file. A change no longer
open SHALL hold no place.

#### Scenario: Two changes reach the implementation with one place
- **WHEN** the number is 1 and changes `a` then `b` reach their implementation
- **THEN** `a` takes the place and is handed its implementation, and `b` waits for a place, recorded in the run file

#### Scenario: A place frees
- **WHEN** `a` moves to its delivery while `b` waits for a place
- **THEN** `a` leaves the place and the next tick claims `b`, before any change that started waiting after it

#### Scenario: Plans with every place taken
- **WHEN** the number is 1, `a` holds the place, and `c` finished its grill
- **THEN** the next tick drives `c`'s plan

#### Scenario: A loaded machine
- **WHEN** a place is free, `b` needs one and the load reads 92 with the limit 80
- **THEN** `b` waits, held by the load, until a tick reads the load below the limit or the owner says to start anyway

#### Scenario: A blocked change in its implementation
- **WHEN** `a` holds the place and its gate runs red
- **THEN** `a` keeps the place

#### Scenario: A change waiting with no helper
- **WHEN** the number is 1 and `a`, at its review, waits on GitHub with no helper running, and `b` reaches its implementation
- **THEN** `a` keeps the place, and `b` waits for a place, recorded in the run file

#### Scenario: A change that leaves the roadmap
- **WHEN** the number is 1, `a` holds the place, `b` waits for one, and `a`'s line is removed from the roadmap or `a` is archived
- **THEN** `a` holds no place and is no longer counted ahead of anyone, and the next tick claims `b`

### Requirement: A change's plan waits for its dependencies and starts from the code of that day
In a roadmap run, no plan file of a change SHALL be written while a change its roadmap line names in
`after:` is not archived on the default branch. Once every one is, the change SHALL merge the default
branch into its own branch before its first plan file, so the plan reads the code of that day.

#### Scenario: A dependency not archived
- **WHEN** `b` (after: `a`) finished its grill and `a` is not archived
- **THEN** no plan file of `b` is written and the run file records `b` waiting for `a`

#### Scenario: The dependency is archived
- **WHEN** `a` is archived on the default branch
- **THEN** the next helper of `b` merges the default branch, holding `a`'s archive, and then its plan is written

#### Scenario: The merge conflicts
- **WHEN** merging the default branch into `b` conflicts
- **THEN** the merge is undone, `b` stops blocked with the reason, and no plan file is written

### Requirement: The grill and the plan are pushed with the change's branch
In a roadmap run, once a change's grill has passed, and again once its plan approval is recorded, the
conductor SHALL commit those files on the change's branch and push the branch to `origin`. A push that
fails SHALL be said in one line and tried again at a later tick, not in the same one. A plan SHALL be
pushed once per recorded approval.

#### Scenario: A grill answered
- **WHEN** the owner answered the last question of `a`'s grill in the typed session, or the helper settled every question
- **THEN** `a`'s branch on `origin` holds its `requirements.md` with the passed header

#### Scenario: A plan approved
- **WHEN** the owner approved `a`'s plan in the typed session
- **THEN** `a`'s branch on `origin` holds its plan files and its `approval.md`

#### Scenario: A push that fails
- **WHEN** the push of `a`'s branch fails
- **THEN** one line says so with the reason, the helper asks for no other push of `a` in that tick, and a later tick asks for it again

#### Scenario: Tasks ticked after the plan was pushed
- **WHEN** `a`'s plan and approval are on `origin` and a helper ticks tasks in `a`'s `tasks.md`
- **THEN** no push of `a`'s plan is asked again

#### Scenario: A plan approved again
- **WHEN** `a`'s plan was pushed, then revised, and the owner approves it again in the typed session
- **THEN** `a`'s branch on `origin` holds the new approval with the plan files

### Requirement: The end of a run cleans up after itself
When a run ends with every line archived, or is stopped, the run file SHALL record the end, no
session SHALL delete, pause or run a scheduled task, and the watch of the typed session SHALL end once
no run is under way.
Only a process that is still a wait loop of the run SHALL be stopped; the record SHALL forget every wait
loop it was asked to stop.

#### Scenario: The last change archived
- **WHEN** the last change of the roadmap is archived and a tick, or the run's session's next call, finds it
- **THEN** the run file records the end, no claim and no wait loop of the run is left, and a scheduled task an earlier run left stays until the owner deletes it in the app

#### Scenario: A stop while two changes go on
- **WHEN** the owner types `/devkit roadmap stop` while `a`'s and `b`'s helpers or item sessions drive a stage each
- **THEN** no new claim or order is recorded, both drives finish their step and record their waits, and the next firing, or the run's session's next call, after that records the run's end

#### Scenario: A process that took a wait loop's number
- **WHEN** the run ends and a wait loop of the run is recorded under a process number that now belongs to a process that is not a wait loop
- **THEN** that process keeps running, and the run records no wait loop

### Requirement: On the CompozyOS driver the roadmap runs in CompozyOS
With the `compozy` driver, `/devkit roadmap [<n>]` SHALL start one CompozyOS roadmap run and reply
with where to follow it. The run SHALL start, on its own, every ready line up to `<n>` open at once,
each as one CompozyOS change run, SHALL hold new starts while the machine's load is above the
person's `load_limit`, and SHALL go on with Claude Code closed.

#### Scenario: Two places and three ready lines
- **WHEN** the roadmap has three ready lines, none open, and the owner types `/devkit roadmap 2`
- **THEN** two change runs start in CompozyOS and the third line waits for a free place

#### Scenario: A loaded machine
- **WHEN** a place is free and the load is above `load_limit`
- **THEN** no change run starts until the load falls below it

#### Scenario: An archive frees the next line
- **WHEN** a change of the run is archived and a line whose `after:` names it becomes ready
- **THEN** the roadmap run starts that line's change run, with no Claude Code session open

#### Scenario: A new number
- **WHEN** a roadmap run is under way with two places and the owner types `/devkit roadmap 3`
- **THEN** the run goes on with three places, and no change under way is interrupted

#### Scenario: The run ends
- **WHEN** every line of the roadmap is archived, or nothing can start and no change run is under way
- **THEN** the roadmap run ends

### Requirement: On the CompozyOS driver stop and status keep their meaning
With the `compozy` driver, `/devkit roadmap stop` SHALL start nothing new, let each change run under
way finish the step it is in and pause there, and reply where each open change stays; a later
`/devkit roadmap` SHALL resume the paused runs. `/devkit status` SHALL show the same board and add
how many requests wait for the owner in CompozyOS.

#### Scenario: Stop with two change runs under way
- **WHEN** the owner types `/devkit roadmap stop` while two change runs are under way
- **THEN** the roadmap run ends, each change run pauses after its current step, and the reply says where each change stays

#### Scenario: Status on the CompozyOS driver
- **WHEN** the owner types `/devkit status` and two CompozyOS requests wait for the owner
- **THEN** the board is shown as on the Claude driver, with one line saying two questions wait in CompozyOS

#### Scenario: CompozyOS not running
- **WHEN** the owner types `/devkit roadmap` on the CompozyOS driver and the daemon does not answer
- **THEN** the reply says CompozyOS is not running and names `compozy daemon start`, and nothing is started

### Requirement: A roadmap line the loop cannot place is shown blocked
When a roadmap line's change has its folder in a checkout the loop does not read it in,
`/devkit status` SHALL show that line in the blocked block with the reason the state command gives
it, in the person's language, exit 0 and show every other line as it would without that line; a
roadmap run SHALL treat that line as any blocked change.

#### Scenario: The board, from the main checkout
- **WHEN** `/devkit status` runs in the main checkout of a project whose roadmap holds lines `a` and `x`, `a` open in the main checkout and `x`'s folder only in a worktree on branch `side`
- **THEN** the board exits 0, lists `x` under "Blocked" with "its folder is on a branch with another name", and lists `a` in the block and with the words it has on the same project without that worktree

#### Scenario: The board in Brazilian Portuguese
- **WHEN** the same board is printed with `--lang pt-BR`
- **THEN** `x`'s row is in the Brazilian Portuguese blocked block, with the Brazilian Portuguese text of `wrong-branch` from the message table

#### Scenario: The board and the state command agree
- **WHEN** `/devkit status` and the state command run on that project
- **THEN** every open roadmap change's block on the board is the block of its state in the command's output, and `x`'s row text is the phrase of its reason in the command's output

#### Scenario: A roadmap run with such a line
- **WHEN** a tick decides on that project while `a` has a stage ready
- **THEN** the decision exits 0, one line says once that `x` stopped with that reason and that the others go on, and `a` is claimed as before

#### Scenario: The stop lock of a roadmap run with such a line
- **WHEN** the session of a tick that claimed `a` ends its turn with `a`'s claim live, no wait recorded and no stage of `a` under way, or a tick that found nothing to claim ends its turn
- **THEN** the stop is refused once naming `a`'s drive, or let through because nothing was claimed

### Requirement: The roadmap's delivery decisions are judged from a freshly fetched base
The roadmap command's `run`, `next`, `helper-next` and `wait` SHALL fetch the base, as the
change command's `next` does, before they decide the action of a change in its delivery part: at
most once per base in one call, and again at each poll of a wait.

#### Scenario: Three changes in delivery
- **WHEN** `next` decides a roadmap whose three open changes are in delivery against the same base
- **THEN** the base is fetched exactly once in that call

#### Scenario: The roadmap's wait
- **WHEN** the roadmap's wait for a change in delivery polls twice
- **THEN** the base is fetched before each poll

### Requirement: The helper's next judges whether its change is open or done from the fetched base
`helper-next` SHALL also fetch the base before it judges whether its change is open or done, and
SHALL count a change as open or done when any checkout of the clone holds its folder, active or
archived, or when the fetched base holds its folder or its archive.

#### Scenario: A change archived in its worktree after its merge
- **WHEN** `a`'s pull request merged, its worktree on `chore/archive-a` moved its folder under the archive with nothing committed, the main checkout is behind `origin`, and the tick's session calls `helper-next --change a`
- **THEN** the base is fetched once, `a` is not opened again, and the action is the change loop's for `a`'s archive

#### Scenario: A change whose folder is only on the fetched base
- **WHEN** no checkout of the clone holds `a`'s folder, the fetched `origin/<base>` holds its active folder, and the tick's session calls `helper-next --change a`
- **THEN** the base is fetched once, `a` is not opened again, it ends blocked with a reason naming its folder found only on `origin/<base>`, and the same write records the hold and the owner's line and releases its claim

#### Scenario: A change archived only on the fetched base
- **WHEN** no checkout of the clone holds `a`'s folder, the fetched `origin/<base>` holds its archive, and the tick's session calls `helper-next --change a`
- **THEN** the base is fetched once, `a` is not opened again, it ends archived, and the same write records the hold and releases its claim

### Requirement: A failed fetch of the base does not stop a roadmap decision
A failed fetch of the base SHALL NOT stop the roadmap command's decision.

#### Scenario: `helper-next` cannot fetch the base
- **WHEN** the tick's session calls `helper-next --change a` and the base cannot be fetched
- **THEN** whether `a` is open or done is judged from the local copy, and the action carries the failed fetch as `next`'s does

#### Scenario: The remote cannot be reached during a run
- **WHEN** `next` runs and the base cannot be fetched
- **THEN** the decision is made from the local copy, and each change in delivery records the failed fetch

### Requirement: A repository holds named roadmaps beside the default one
A named roadmap SHALL be the file `openspec/roadmaps/<name>.md`, read in the format of
`openspec/roadmap.md`, which SHALL stay the default roadmap and be named `default` in every output. A
name SHALL match `^[a-z0-9][a-z0-9-]*$` and SHALL NOT be `stop`, `round`, `default` or only digits; a
file under `openspec/roadmaps/` with any other name, or that cannot be read, SHALL never run. What this
capability says of `openspec/roadmap.md` SHALL hold for the roadmap a run names.

#### Scenario: A named roadmap runs alone
- **WHEN** `openspec/roadmap.md` and `openspec/roadmaps/alpha.md` each hold one ready line and `/devkit roadmap alpha` is typed
- **THEN** only the line of `alpha` is started, and the default roadmap's line is not

#### Scenario: No name runs the default roadmap
- **WHEN** the same project gets `/devkit roadmap` with no name, or `/devkit roadmap default`
- **THEN** only the line of `openspec/roadmap.md` is started

#### Scenario: A file with a reserved or malformed name
- **WHEN** `openspec/roadmaps/` holds `stop.md`, `round.md`, `default.md`, `12.md` and `Beta.md`
- **THEN** no command runs any of them, and `/devkit status` lists each as invalid

#### Scenario: A repository without named roadmaps
- **WHEN** a project has `openspec/roadmap.md` and no `openspec/roadmaps/` folder
- **THEN** `/devkit roadmap`, `/devkit roadmap <n>` and `/devkit roadmap stop` reply, write and start what they did before this change, and a word that is no number and no `stop` gets the reply it got before

### Requirement: The roadmap command names a roadmap and a round
`/devkit roadmap` SHALL read `[<name>] [round <k>] [<n>|stop]` in that order; `<n>` keeps its meaning.
`<k>` SHALL be a round label, the text between `Round ` and the first `:` of a `## Round <k>: ...` title,
compared without case; every round with that label belongs to it. With a named roadmap present, a name
with no file, or a label no round has, SHALL write nothing, start nothing and be answered with the
names, or that roadmap's labels, that exist.

#### Scenario: A round and a number
- **WHEN** `/devkit roadmap alpha round 2 3` is typed and round 2 of `alpha` holds four ready lines
- **THEN** three changes of round 2 are started and the fourth stays in the queue

#### Scenario: A number for a whole named roadmap
- **WHEN** `/devkit roadmap alpha 2` is typed and `alpha` holds three ready lines in two rounds
- **THEN** two changes of `alpha` are started, in the order of its file

#### Scenario: An unknown roadmap
- **WHEN** `openspec/roadmaps/alpha.md` exists and `/devkit roadmap nosuch` is typed
- **THEN** no run file is written, nothing starts, and the reply names `nosuch` and lists `default` and `alpha`

#### Scenario: An unknown round
- **WHEN** `alpha` has rounds labelled `1` and `2` and `/devkit roadmap alpha round 9` is typed
- **THEN** no run file is written, nothing starts, and the reply names round 9 and lists the labels `1` and `2`

#### Scenario: A label compared without case
- **WHEN** the default roadmap has `## Round 18c: live checks` and `/devkit roadmap round 18C` is typed
- **THEN** the run is the run of that round of the default roadmap

### Requirement: A round label has one form
A round label SHALL be a letter or a digit followed by letters, digits, `_`, `.` or `-`. A round whose
title text before the first `:` is not such a label SHALL have no label: it SHALL belong to no round run
and be listed among no labels, and a typed label of another form SHALL be answered as an invalid word.

#### Scenario: A round title with no label
- **WHEN** `alpha` has `## Round 1: a` and `## Round 2/3: b` and `/devkit roadmap alpha round 9` is typed
- **THEN** nothing starts, and the reply lists the label `1` only

#### Scenario: A malformed label typed
- **WHEN** `/devkit roadmap alpha round 2/3` is typed
- **THEN** no run file is written, nothing starts, and the reply is the one a word that is no number and no `stop` gets

### Requirement: A round run starts only the items of its round
A run given `round <k>` SHALL start only lines of that round. A line of the round whose `after:` names a
change outside it SHALL wait until that change is archived; no line of another round SHALL ever be
started or counted by that run. The run SHALL end as a whole run does, when nothing of the round can
start and nothing of it runs.

#### Scenario: Another round is never started
- **WHEN** a run of `alpha round 2` is under way and round 3 of `alpha` holds a ready line
- **THEN** that line is never started by the run

#### Scenario: A dependency outside the round
- **WHEN** a line of round 2 names `after: a`, `a` is a line of round 1 not yet archived
- **THEN** the line waits for `a`, `a` is not started by the run, and the line starts once `a` is archived

#### Scenario: The round is done
- **WHEN** every line of round 2 is archived while round 3 still has unticked lines
- **THEN** the run ends as done

#### Scenario: A round of the default roadmap
- **WHEN** `/devkit roadmap round 2` is typed in a project whose default roadmap has a round labelled `2`
- **THEN** only that round's lines of `openspec/roadmap.md` are started

### Requirement: Each roadmap's run keeps its own bookkeeping
The run of the default roadmap SHALL keep `roadmap-run.json` under `roadmap-run.lock` in
`<git-common-dir>/devkit/`; the run of a named roadmap SHALL keep `roadmap-run-<name>.json` under
`roadmap-run-<name>.lock` in the same folder, with the same fields. Runs of two roadmaps MAY be under way
at once, one session each. `/devkit roadmap [<name>] stop` SHALL stop only that roadmap's run.

#### Scenario: The file of a named run
- **WHEN** `/devkit roadmap alpha` starts a run
- **THEN** `<git-common-dir>/devkit/roadmap-run-alpha.json` is written under `roadmap-run-alpha.lock`, `roadmap-run.json` is not written, and no file of the run is in a commit

#### Scenario: The file of the default run
- **WHEN** `/devkit roadmap 2` starts a run
- **THEN** `roadmap-run.json` is written under `roadmap-run.lock`, as before this change

#### Scenario: Stopping one roadmap
- **WHEN** runs of `alpha` and of the default roadmap are under way and `/devkit roadmap alpha stop` is typed
- **THEN** `alpha`'s run is stopping and the default run's file is byte for byte what it was

#### Scenario: A change session finds its own run
- **WHEN** a change session started by the run of `alpha` asks for its next step, its place or its wait
- **THEN** it reads and writes `roadmap-run-alpha.json` only

### Requirement: The loop's commands act on the run they name
The loop's `next`, `check` and `hold` SHALL act on the run their `--roadmap <name>` names, the default
run when it is absent, and `next` and `check` on the round their `--round <k>` names. A roadmap that does
not exist, or a label no round of it has, SHALL be a usage error (exit 3) that writes no run file. A call
without `--roadmap` in a session whose newest run line names a named roadmap SHALL be the same usage
error, naming the missing flag, and SHALL never act on the default run.

#### Scenario: A forgotten roadmap flag
- **WHEN** the coordinating session's newest run line is `devkit-roadmap: alpha 2` and it runs the loop's `next` without `--roadmap`
- **THEN** the call exits 3 naming `--roadmap`, and neither `roadmap-run.json` nor `roadmap-run-alpha.json` changes

#### Scenario: No flag in a default run
- **WHEN** the coordinating session's newest run line is `devkit-roadmap: 2`, or it has no run line, and it runs the loop's `next` without `--roadmap`
- **THEN** the call acts on the default run as before this change

#### Scenario: An unknown roadmap or round on the loop's commands
- **WHEN** `next`, `check` or `hold` is given `--roadmap nosuch`, or `next` or `check` is given `--roadmap alpha --round 9` and `alpha` has no round 9
- **THEN** each call exits 3 and writes no run file

### Requirement: The runs of different roadmaps share one pool
Each run's number SHALL cap only that run's changes. The hold for the load SHALL apply to every run. A
machine listed in the person's machines setting SHALL be filled by the changes of every run together up
to its places, and the machine with the fewest open changes SHALL be counted over every run.

#### Scenario: A loaded machine holds both runs
- **WHEN** runs of `alpha` and of the default roadmap each have a ready line, a free place, and the load is above the limit
- **THEN** both starts are held

#### Scenario: The places of a listed machine
- **WHEN** the machines setting gives `avel` 2 places and the runs of `alpha` and of the default roadmap each ask 2
- **THEN** at most 2 changes of the two runs together hold a place on `avel`, and the next one waits for a place

#### Scenario: Each number caps its own run
- **WHEN** the run of `alpha` has the number 1 with one change open, and the default run has the number 2 with none open
- **THEN** the default run may start two changes while `alpha` starts none

### Requirement: A dependency may name another roadmap
An `after:` entry SHALL be a bare id, resolved in every roadmap, or `<roadmap>/<id>`, `default/<id>`
naming the default. A `<roadmap>/<id>` whose roadmap does not exist, or does not list that id, SHALL show
its line blocked with that reason, and no run SHALL start it. An entry that is neither form SHALL show
its line blocked naming that entry, and no run SHALL start it.

#### Scenario: A dependency on the default roadmap
- **WHEN** a line of `alpha` names `after: default/x` and `x` is a line of `openspec/roadmap.md`
- **THEN** the line waits while `x` is not archived, and may start once it is

#### Scenario: An unknown roadmap
- **WHEN** a line of `alpha` names `after: beta/x` and no `openspec/roadmaps/beta.md` exists
- **THEN** the line is shown blocked saying roadmap `beta` does not exist, and it is never started

#### Scenario: An id the roadmap does not list
- **WHEN** a line of `alpha` names `after: beta/x`, `beta` exists and lists no `x`
- **THEN** the line is shown blocked saying `beta` does not list `x`, and it is never started

#### Scenario: An entry that is neither form
- **WHEN** a line of `alpha` names `after: Alpha/x`, an entry that is neither a bare id nor `<roadmap>/<id>`
- **THEN** the line is shown blocked naming `Alpha/x`, the run says so once, and it is never started; a line whose entries are all of the two forms is never blocked for this reason

### Requirement: An id on two roadmaps is blocked on both
A change id SHALL be unique in the repository. An id on lines of two roadmaps SHALL be shown blocked on
each, naming the other roadmap, and no run SHALL start it; a change of that id already open SHALL be left
as it is.

#### Scenario: The same id on two roadmaps
- **WHEN** `openspec/roadmap.md` and `openspec/roadmaps/alpha.md` both list `x`
- **THEN** the run of each roadmap shows `x` blocked naming the other roadmap, and neither run starts it

### Requirement: The status command lists every roadmap
When at least one named roadmap file exists, `/devkit status` SHALL print, before the board, one line per
roadmap, `default` first when `openspec/roadmap.md` exists, then the named ones by name, each with its
name and its done and total line counts, an invalid file listed as invalid. With no named roadmap file
the output SHALL be what it was before this change.

#### Scenario: Two roadmaps
- **WHEN** the default roadmap has 40 lines of which 12 are archived or ticked, and `alpha` has 3 lines of which none is done
- **THEN** the first lines read the default roadmap with 12 of 40 done, then `alpha` with 0 of 3 done, then the board of the default roadmap as before

#### Scenario: An invalid file
- **WHEN** `openspec/roadmaps/` also holds `Beta.md`
- **THEN** a line names `Beta.md` as invalid, after the named roadmaps

#### Scenario: Only the default roadmap
- **WHEN** the project has no file under `openspec/roadmaps/`
- **THEN** `/devkit status` prints what it printed before this change

### Requirement: A project slice appends to the default roadmap only
A `/devkit project` slice SHALL append its rounds to `openspec/roadmap.md` and to no named roadmap, and
its check of that file SHALL be unchanged.

#### Scenario: A slice in a repository with named roadmaps
- **WHEN** a slice's roadmap record passes in a project that holds `openspec/roadmaps/alpha.md`
- **THEN** its rounds are appended to `openspec/roadmap.md`, and `openspec/roadmaps/alpha.md` is unchanged

### Requirement: The status board names the roadmap of a named roadmap's open change
When a named roadmap lists an unfinished change that `openspec/roadmap.md` does not, `/devkit
status` SHALL list it in the block its state gives (waiting for the owner, under way or blocked), on
a line that ends by naming that roadmap, and not outside the roadmap. The line of a default
roadmap's change SHALL be unchanged, a change no roadmap lists SHALL stay outside the roadmap with
its text, and this rule SHALL leave `status --json` as it is.

#### Scenario: A named roadmap's change under way
- **WHEN** `openspec/roadmaps/alpha.md` lists `a1`, `a1` is open at its design stage, and the language is English
- **THEN** the block "Under way" holds the row `a1` with the text `Design · roadmap alpha`, and no row `a1` is under "Outside the roadmap"

#### Scenario: A named roadmap's change waiting for the owner
- **WHEN** `a1` waits for the owner's plan approval
- **THEN** its row is in the block "Waiting for you", its text the reason that block gives today followed by ` · roadmap alpha`

#### Scenario: The default roadmap's change
- **WHEN** `openspec/roadmap.md` lists `d2`, which is open, beside the named roadmap `alpha`
- **THEN** the row of `d2` is byte for byte the row it had before this rule

#### Scenario: A change no roadmap lists
- **WHEN** an unfinished change `loose` is on no roadmap
- **THEN** it is listed under "Outside the roadmap" with the text `not on the roadmap: <where>`, as before

#### Scenario: In Portuguese
- **WHEN** the language is pt-BR
- **THEN** the row of `a1` ends with ` · do roadmap alpha`

### Requirement: The status command prints every roadmap's board as JSON
`roadmap-loop.mjs status --board --lang <l>` SHALL print one JSON object with `version` 1 and, per valid
roadmap, `default` first then by name: its names, its archived, total and left line counts, its open lines,
the run's places or null, its rounds with their delivered and total counts, and the groups in progress (each
row with its state entry), ready, waiting (with the id waited for), stuck (with the reason) and archived. It
SHALL write nothing.

#### Scenario: Two roadmaps
- **WHEN** the project has `openspec/roadmap.md` with a run file of 4 places and `openspec/roadmaps/alpha.md` with no run file, and `status --board --lang en` runs
- **THEN** the output's `roadmaps` lists `default` with `places` 4, then `alpha` with `places` null, each with its own counts, rounds and groups, and the exit code is 0

#### Scenario: The groups
- **WHEN** a roadmap holds one change under way, one ready line, one line after a change not archived, one blocked change and two archived lines
- **THEN** each id is in its group once, the waiting one with the id it waits for, the blocked one with the reason in the person's language, and the archived ids newest first

#### Scenario: One key per field
- **WHEN** the board of any roadmap is printed
- **THEN** its object holds `name`, `title` and `about` (the roadmap's name and sentence in the language asked for, or null), `file`, `archived`, `total` and `left` (the three counts), `places`, `rounds`, one `groups` object holding `inProgress`, `ready`, `waiting`, `stuck` and `archived` (the archived ids), `openLines` and `outsideLines`, and no key appears twice

#### Scenario: The state entry on an in-progress row
- **WHEN** `status --board --lang en` and `change-loop.mjs state --change a --lang en` run on the same project, `a` under way on this clone and claimed by no other machine
- **THEN** `a`'s in-progress row carries `state`, the same object as the state command's entry for `a` less its `stageResults`, which a row never carries, whichever roadmap's run file records `a`; a row whose change has no readable action carries `state` null

#### Scenario: A change another roadmap's run file records
- **WHEN** `a`'s line is on the roadmap `alpha`, which has no run file, while the default roadmap's run file records `a` (queued for a place, a declared blocked end, or an in-flight wait on GitHub)
- **THEN** `a`'s row in `alpha`'s board carries the same state entry as the state command's for `a` less its `stageResults`, its `state`, `reason`, `stateIcon` and `title` included

#### Scenario: A round with no line
- **WHEN** a roadmap holds a round heading with no line under it
- **THEN** that round is listed with a total of 0

#### Scenario: A change open on another machine
- **WHEN** a line's change is open only on the machine `avell`
- **THEN** it is in the in-progress group with the machine `avell`

#### Scenario: A change open on a machine that answered with its state
- **WHEN** the machines setting lists `avel`, `aaa` is open only on `avel`, and `avel`'s probe answers with `aaa`'s `state`
- **THEN** `aaa`'s in-progress row carries that entry less its `stageResults`, with `root` null, and `avel` was asked once for the whole board

#### Scenario: A machine that did not answer
- **WHEN** `aaa` is open only on `avel` and `avel` does not answer
- **THEN** `aaa`'s row carries `state` null, and the board is otherwise the one printed before this scenario

#### Scenario: An older probe
- **WHEN** `avel` answers with an object whose changes carry no `state`, or whose `state` for `aaa` is null, or does not list `aaa`
- **THEN** `aaa`'s row carries `state` null, and the text board reads `aaa`'s row as before

#### Scenario: A row of this clone beside a remote one
- **WHEN** `bbb` is under way on this clone while `avel` answers with `aaa`'s state
- **THEN** `bbb`'s row carries the entry built from its own action, as without `avel`, and no SSH call is made for `bbb`

#### Scenario: Nothing is written
- **WHEN** `status --board` runs in a project with a run file
- **THEN** `git status`, the run files and the list of worktrees are the same before and after

#### Scenario: With the probe's flag
- **WHEN** `status --board --json` runs
- **THEN** it exits 3 with the usage error and prints no board

#### Scenario: No roadmap
- **WHEN** the project has no roadmap file
- **THEN** `roadmaps` is empty and the exit code is 0

### Requirement: The JSON board and the text board place every line alike
The JSON board and the text board SHALL take each line's place from one placing: in progress under
"Waiting for you" or "Under way", stuck under "Blocked", ready or waiting under "In the queue", archived in
no block or outside the roadmap; the text's words as the base has them. A change another roadmap lists,
printed in its state's block naming that roadmap, SHALL be in no group of this board's JSON, only in the
JSON board of the roadmap that lists it.

#### Scenario: The same roadmap, both forms
- **WHEN** `status` and `status --board` run on the same project and run file
- **THEN** every id of the JSON's in-progress group is in the text's "Waiting for you" or "Under way" block, every stuck id in "Blocked", every ready or waiting id in "In the queue", and no archived id in those blocks

#### Scenario: A change another roadmap lists
- **WHEN** the default roadmap's text board prints `a1`, a change the named roadmap `alpha` lists and that is open here, under "Under way" with "· roadmap alpha"
- **THEN** the default roadmap's JSON board has `a1` in no group, and `alpha`'s JSON board has it in its in-progress group

#### Scenario: A change another roadmap lists that cannot be read here
- **WHEN** a change the named roadmap `alpha` lists is open in a worktree whose branch is not its id, and `status` and `status --board` run
- **THEN** `status` exits 0 with every board and that change a row of "Outside the roadmap"; `status --board` exits 0, its board of `alpha` shows the change under stuck with the reason that its folder is on a branch with another name, and every other board is as without that worktree

#### Scenario: A waiting line in a run with a session per change
- **WHEN** in a run with a session per change, line `b` names `after: a`, `a` is not archived, and the last decision left `b` for the owner's next message
- **THEN** the JSON lists `b` under waiting with `a`, and the text board's "In the queue" row of `b` reads what it read before this change

### Requirement: The typed session shows one line per event
While a run goes on, the session the owner typed the run in SHALL show, when its watch wakes it, one
short line per event and nothing else: a change started, waiting for the owner, archived, blocked
(with the reason), skipped as a previous-script change, a start held; and the stop and the end of the
run. Each SHALL be shown once. A tick's session SHALL show the owner nothing.

#### Scenario: A change starts
- **WHEN** a tick opens the first change of a run with 3 places while the typed session is open
- **THEN** that session shows one line saying the change was started and that 1 of 3 is under way

#### Scenario: A change reaches a gate
- **WHEN** `a` reaches its plan approval in a helper while the typed session is open
- **THEN** that session shows one line naming `a` and the gate, once

#### Scenario: A change reaches a gate while nothing else runs
- **WHEN** `a` reaches its plan approval and no other change of the run has a claim or a wait on GitHub
- **THEN** its line names the change and the gate and does not say that the others go on

#### Scenario: Moving from one stage to the next
- **WHEN** a change goes from one stage to the next, or starts waiting on GitHub
- **THEN** no line is shown

#### Scenario: The same state again
- **WHEN** a later tick finds a change in the same announced state
- **THEN** its line is not shown again

#### Scenario: The tick's own session
- **WHEN** a tick claims `a` and its helper ends at a wait
- **THEN** the tick's session asks nothing and opens no box

### Requirement: The owner's lines are asked one change at a time
When open changes wait for the owner, the session the owner typed the run in SHALL ask their lines one
change at a time, in the order of the roadmap file, naming the change, and write each answer into that
change's files; the next change's questions SHALL come only when that change's gate is answered. The
ticks SHALL go on driving the other changes meanwhile.

#### Scenario: Two changes at their grill
- **WHEN** the run file holds lines for the grills of `a` and `b`, `a` first in the file
- **THEN** the typed session asks `a`'s questions, naming `a`, writes the answers into `a`'s `requirements.md`, and asks `b`'s only after `a`'s are answered

#### Scenario: A gate of a change earlier in the file during another change's grill
- **WHEN** the grill of `b` is being asked and a line for `a`'s plan approval, earlier in the file, is written
- **THEN** the questions of `b`'s grill go on, and `a`'s approval is asked after them

#### Scenario: The others keep running
- **WHEN** `a` waits for the owner and `b` has a stage ready
- **THEN** a tick drives `b` while `a`'s line is asked

#### Scenario: A plan approval
- **WHEN** `a`'s line asks for its plan approval
- **THEN** the typed session shows the plan's summary and asks the owner; the owner's own typed answer there is written as `a`'s approval, and a later tick goes on from it

#### Scenario: The retro answers
- **WHEN** `a`'s line asks for its retro answers
- **THEN** the typed session shows each proposal and records the owner's own answers in `a`'s `retro.md`, and a later tick drives `a` to its archive

### Requirement: The board shows what each waiting change waits for
`/devkit status` SHALL show a change waiting for a place, the load or a dependency in the queue with
what it waits for, and a change with a line for the owner among those waiting for the owner. Such a
wait SHALL be the change's state, `running` with the reason `held-place`, `held-load` or `held-after`
and the row's words, alike in the state command, a helper's action and the board.

#### Scenario: Waits of each kind
- **WHEN** `a` holds the place, `b` waits for a place, `c` waits for `a` before its plan, and `d` has a line for its grill
- **THEN** `a` is under way, `b` reads "open, waits for a place", `c` reads "open, waits for a", and `d` is under "Waiting for you" with the grill

#### Scenario: The board, the state command and a helper agree on a held change
- **WHEN** `b` waits for a place and `c` waits for `a` before its plan
- **THEN** the state command prints `b` as `running` with the reason `held-place` and `c` with `held-after`, the action a helper of each gets carries the same state, and the board shows both in the queue with those words

### Requirement: A roadmap line whose change cannot be read is shown blocked
When the next step of an open roadmap line's change cannot be read here because of a usage error of
the change loop or of the stage checker, `/devkit status` and `status --board` SHALL exit 0 and print
every roadmap's board. The line SHALL sit in the blocked block and the stuck group with a reason that
names it and carries the error text, in the person's language. It SHALL keep its place, and no run
SHALL start anything on it. Any other error SHALL still stop the command.

#### Scenario: The JSON board with a line it cannot read
- **WHEN** the default roadmap holds the open lines `a` and `x` and the ready line `r`, the named roadmap `alpha` holds its own lines, reading `x`'s next step fails with the change loop's usage error, and `status --board --lang en` runs
- **THEN** it exits 0 and prints the boards of `default` and `alpha`; `x` is in the stuck group of `default` with a reason that names `x` and holds the error text, and in no other group

#### Scenario: A change whose script cannot be read here
- **WHEN** `x`'s change names a script that has no flow and is not a devkit script, so reading its next step fails with the stage checker's usage error, and `status --board` runs
- **THEN** it exits 0 with every board, and `x` is in the stuck group with a reason that names `x` and holds that error text

#### Scenario: The text board in both languages
- **WHEN** `/devkit status` runs on that project with `--lang en` and with `--lang pt-BR`
- **THEN** each exits 0 and lists `x` in the blocked block ("Blocked", "Travadas") with that reason in that language, and the count line counts `x` among the open changes

#### Scenario: Every other line and board is as without that failure
- **WHEN** `status --board` runs on the same project once with `x` unreadable and once with `x` readable
- **THEN** the board of `alpha` is the same both times, and on the board of `default` only `x`'s group differs

#### Scenario: Any other failure still stops the command
- **WHEN** reading `x`'s next step fails with any other error
- **THEN** `status`, `status --board` and the `next` of a run that records no task exit 3 with that error, as before

#### Scenario: A run with such a line
- **WHEN** a run that records no task decides while `x` cannot be read and `b` is ready
- **THEN** the decision exits 0, hands `x` no stage and no start, says once that `x` stopped because the change cannot be read, and `x` keeps its place: with one place `b` is not started, with two places `b` is started

#### Scenario: The stop lock of a run with such a line
- **WHEN** the session of a run that records no task ends its turn while `x` cannot be read and `b` has a stage ready
- **THEN** the stop is refused once, naming `b`'s ready stage

### Requirement: The JSON board's outside array lists the unfinished changes no roadmap lists
`roadmap-loop.mjs status --board` SHALL print a top-level `outside` array beside `roadmaps` and
`invalid`, `version` still 1: one row per change unfinished in this clone, or whose branch on `origin` holds
its unarchived folder, that no valid roadmap lists, with the keys `id`, `machine`, `phases` and `state` of an
in-progress row and `lastCommit`: the day of the branch's last commit as this clone knows it, null for a change
placed on this clone or when it does not know.

#### Scenario: Every unfinished change is listed
- **WHEN** every unfinished change of the project is a line of some roadmap
- **THEN** `outside` is an empty array

#### Scenario: No roadmap
- **WHEN** the project has no valid roadmap file
- **THEN** `roadmaps` and `outside` are empty arrays and the exit code is 0

#### Scenario: A change another roadmap lists
- **WHEN** `a1` is unfinished in this clone and only the named roadmap `alpha` lists it
- **THEN** `a1` is not under `outside`, and `alpha`'s board places it as before

#### Scenario: Roadmap lines the text board files outside
- **WHEN** a roadmap holds a line ticked but not archived, a line archived with its line unticked and a line whose change began under the previous script
- **THEN** none of the three is under `outside`

#### Scenario: A claim this clone cannot read
- **WHEN** a branch on `origin` that no roadmap lists has a remote-tracking ref that is missing or not current here
- **THEN** it is not under `outside`, and no GitHub call is made to read it

#### Scenario: The day of the last commit
- **WHEN** a branch no roadmap lists has no checkout here, and the last commit of its remote-tracking ref in this clone was made on 2026-11-24 by the committer's own clock
- **THEN** its row carries `"lastCommit": "2026-11-24"`; when the commit cannot be read, or the change is placed on this clone, `"lastCommit": null`

#### Scenario: A claim that names no machine
- **WHEN** such a branch's claim names no machine
- **THEN** its row carries `machine` null and the day in `lastCommit`

#### Scenario: Claimed by another machine with a worktree here
- **WHEN** an unfinished change of this clone that no roadmap lists is claimed by `linux-box` on `origin`, its remote-tracking ref current here, and no run file of this clone holds a place for it
- **THEN** it has one row, with `machine` `linux-box`, `phases` null and the day in `lastCommit`

### Requirement: An outside row of this clone carries the state command's entry
A row of the JSON board's `outside` array for a change of this clone SHALL carry the state command's
entry for the change, or `state` null when its next step cannot be read or it began under the previous script.

#### Scenario: A change no roadmap lists
- **WHEN** the change `loose` is unfinished in this clone with three phases in its `tasks.md`, the roadmaps `default` and `alpha` do not list it, and `status --board --lang en` runs
- **THEN** it exits 0 and `outside` is `[{ "id": "loose", "machine": null, "phases": 3, "state": <entry>, "lastCommit": null }]`, `<entry>` the object `change-loop.mjs state --change loose --lang en` prints for `loose` less its `stageResults`

### Requirement: An outside row open on another machine takes its state from that machine's probe
A row of the JSON board's `outside` array open on another machine SHALL take its `state` by the rule
of an in-progress row open on another machine: the entry its machine's probe answered for the change
less its `stageResults` and with `root` null, or null when that machine was not asked, did not
answer, did not list the change or answered with no `state`.

#### Scenario: A change open only on another machine
- **WHEN** a change no roadmap lists is not unfinished here and its branch on `origin`, current in this clone's remote-tracking refs, holds a claim naming the machine `linux-box`, and no machine answers with its state
- **THEN** `outside` holds `{ "id": <id>, "machine": "linux-box", "phases": null, "state": null, "lastCommit": <day> }`, after the rows of this clone

#### Scenario: A change open only on a machine that answered with its state
- **WHEN** the machines setting lists `avel`, `zzz` is on no roadmap and open only on `avel` by its claim on `origin`, and `avel`'s probe answers with `zzz`'s `state`
- **THEN** `outside`'s row of `zzz` is `{ "id": "zzz", "machine": "avel", "phases": null, "state": <entry>, "lastCommit": <day> }`, `<entry>` that answer's entry less its `stageResults` with `root` null, and `avel` was asked once for the whole board

### Requirement: The JSON board survives an outside change it cannot read
When the next step of an unfinished change that no roadmap lists cannot be read because of a usage error
of the change loop or of the stage checker, or names the previous script, `status --board` SHALL exit 0,
keep that change's row under `outside` with `state` null, and print every board as without it. Any other
error SHALL still stop the command.

#### Scenario: A usage error of the change loop
- **WHEN** reading the next step of the unlisted change `x` fails with the change loop's usage error, and `status --board --lang en` runs
- **THEN** it exits 0, `outside` holds `x` with `state` null, and every roadmap's board is the same as with `x` readable

#### Scenario: A usage error of the stage checker
- **WHEN** `x` names a script that has no flow and is not a devkit script
- **THEN** `status --board` exits 0 and `outside` holds `x` with `state` null

#### Scenario: Any other error
- **WHEN** reading `x`'s next step fails with any other error
- **THEN** `status --board` exits 3 with that error

### Requirement: The outside list leaves the text board and the roadmaps' boards as they are
The `outside` key SHALL change no line of the text `/devkit status`, in either language, and no row of
any roadmap's groups in the JSON board, the rows of lines open on another machine included.

#### Scenario: The text board
- **WHEN** `status` runs on a project with an unfinished change no roadmap lists, in `en` and in `pt-BR`
- **THEN** it prints, byte for byte, the text it printed before this requirement, that change a row of "Outside the roadmap" (`Fora do roadmap`)

#### Scenario: The roadmaps' groups
- **WHEN** `status --board` runs on a project with a line under way here, a line open only on the machine `avell` and an unlisted change open only on `avell`, and no machine is asked
- **THEN** every roadmap's `groups` are what they are without the unlisted change, the remote line still `{ "id": <id>, "machine": "avell", "phases": null, "state": null }` in its board's in-progress group

### Requirement: The JSON board asks GitHub each read once per run
Within one run of `roadmap-loop.mjs status --board`, a read-only `gh` call already answered with exit
status 0 SHALL NOT be made again with the same arguments and input: from any directory when the call
cannot depend on the checkout, and from the same directory for every other read-only call. The repeat
SHALL get that answer. The board SHALL be the one printed when every call is made.

#### Scenario: A read repeated across the board's reads
- **WHEN** `status --board` runs on a project of two roadmaps whose reads ask `gh pr view` twice in the worktree of a change in delivery
- **THEN** `gh` receives that call once from that worktree, and no read-only call with the same arguments from the same directory twice

#### Scenario: The same board
- **WHEN** `status --board` runs on a project of two roadmaps, once with each read made every time and once with repeats answered from the run
- **THEN** both exit 0 and print the same bytes

#### Scenario: A clone-wide read from two directories
- **WHEN** within one board run the same REST read under `repos/{owner}/{repo}`, the same list of pull requests without `--head`, or the same view or checks of a numbered pull request is made from two worktrees of the clone
- **THEN** `gh` receives it once for the whole run

#### Scenario: A read of the folder's branch from two directories
- **WHEN** within one board run the same view or checks of a pull request with no number, or the same list by `--head`, is made from two different folders
- **THEN** `gh` receives it once from each folder

#### Scenario: A GraphQL query or a named repository
- **WHEN** within one board run the same GraphQL query, or the same read naming a repository with `-R` or `--repo`, is made from two different folders
- **THEN** `gh` receives it once from each folder

#### Scenario: A write or a watch is always made
- **WHEN** within one board run a `gh` call is a pull request merge, close, edit, create or comment, a REST call with a method, a field or an input file, a GraphQL mutation, or `gh pr checks --watch`
- **THEN** `gh` receives it every time it is made

### Requirement: A GitHub read that fails is asked again
Within a `status --board` run, a `gh` call that exits non-zero or is cut by its timeout SHALL NOT be
remembered: the same call made later SHALL start `gh` again and return what that call returns, and the
answers remembered for other calls SHALL stay as they were.

#### Scenario: A failed read
- **WHEN** a read-only call fails and the same call is made again in the run
- **THEN** `gh` receives it twice and both calls return the failure

#### Scenario: A read that times out
- **WHEN** a read-only call is cut by its timeout and the same call is made again in the run
- **THEN** `gh` receives it twice and both calls report the timeout

#### Scenario: A failure, then an answer
- **WHEN** a read-only call fails once and succeeds when made again, and is then made a third time
- **THEN** `gh` receives it twice, the second and third calls return the answer, and the third starts no `gh`

#### Scenario: Other reads
- **WHEN** a read-only call answered earlier in the run is made again after another call failed
- **THEN** it gets its earlier answer and starts no `gh`

### Requirement: Only the JSON board remembers GitHub answers
No command of `roadmap-loop.mjs` other than `status --board` SHALL answer a `gh` call from an earlier
one, and nothing SHALL be kept after the run: `status`, `next` and every other command, and every other
script that calls `gh`, make each call they make today.

#### Scenario: status and next
- **WHEN** `status` and the roadmap's `next` run on a project whose reads ask the same read-only call twice
- **THEN** `gh` receives that call each time it is made

#### Scenario: After the run
- **WHEN** `status --board` has returned, and a read it made is made again in the same process
- **THEN** `gh` receives it

#### Scenario: A gh handed in
- **WHEN** a caller hands `status --board` its own `gh` function
- **THEN** that function receives every call the board makes, repeats included

### Requirement: The probe carries the state of the changes its machine holds
`roadmap-loop.mjs status --json` SHALL print, for each change it lists, after its other keys, a `state`
key: for a change this machine claims on `origin` or holds a place for in one of this clone's run
files, the entry `change-loop.mjs state` prints for it with `root` null; for any other change, null.
When the states cannot be read, every `state` SHALL be null. It SHALL exit 0 with the other keys as
before.

#### Scenario: A change this machine claims
- **WHEN** `xxx` is open in a clone with its claim on `origin` naming this machine, and `status --json --lang en` and `change-loop.mjs state --change xxx --lang en` run there
- **THEN** `xxx`'s object holds the keys `id`, `where`, `icon`, `waitsForPlace` and `state` in that order, and `state` is the state command's entry for `xxx` with `root` null, its `stageResults` included

#### Scenario: A change placed here
- **WHEN** `xxx` is open in a clone, its claim on `origin` names another machine, and one of the clone's run files holds a place for `xxx` in its `occupied` record
- **THEN** `xxx`'s `state` is the state command's entry for `xxx` with `root` null

#### Scenario: A change no claim names
- **WHEN** `xxx` is unfinished in a clone, no branch on `origin` claims it and no run file of the clone holds a place for it
- **THEN** `xxx`'s `state` is null and its `where`, `icon` and `waitsForPlace` print as they did before this requirement

#### Scenario: A change another machine claims
- **WHEN** `xxx` is open in a clone, its claim on `origin` names another machine, and no run file of the clone holds a place for it
- **THEN** `xxx`'s `state` is null and its `where`, `icon` and `waitsForPlace` print as they did before this requirement

#### Scenario: A claim read with no machine name
- **WHEN** `xxx` is open in a clone, the clone reads its claim on `origin` with no machine name (its remote-tracking branch is not current and GitHub cannot be read), and no run file of the clone holds a place for it
- **THEN** `xxx`'s `state` is null

#### Scenario: The run files cannot be read
- **WHEN** the clone's run files cannot be read, and its open changes are claimed by another machine
- **THEN** `status --json` exits 0, every change's `state` is null, and every change's `where`, `icon` and `waitsForPlace` print as they do when the run files can be read

#### Scenario: A change that cannot be read
- **WHEN** the clone holds two open changes this machine claims and one of them cannot be read by the state command
- **THEN** `status --json` exits 0, every change's `state` is null, the other change's included, and every change's `where`, `icon` and `waitsForPlace` print as they did before this requirement

#### Scenario: Through the probe
- **WHEN** another machine's probe is asked over SSH for its state, and a change open there is claimed by that machine
- **THEN** its answer carries that change's `state` with `root` null

### Requirement: The probe's states cost a bounded amount per change
For each change `roadmap-loop.mjs status --json` computes a `state` for, it SHALL add at most 400 git
calls, 6 gh calls and 8 s of cpu time (user plus sys) over the same command without the probe's states,
on the same repository; the call counts decide, the cpu time is recorded beside them.

#### Scenario: The cost of the selected changes
- **WHEN** on one repository whose clone claims or holds n changes, `status --json --lang en` without the probe's states and with them run back to back, their git and gh calls counted, their user and sys times and the load recorded
- **THEN** the second run's git calls exceed the first's by at most 400 times n and its gh calls by at most 6 times n, and its user plus sys time, recorded beside them, exceeds the first's by at most 8 s times n

### Requirement: The JSON board lists the roadmap lines its text board files outside the roadmap
`roadmap-loop.mjs status --board` SHALL give every roadmap's board, named ones included, an
`outsideLines` array beside `groups`: one row `{ "id", "kind", "text" }` per line of that roadmap
that is ticked but not archived (`ticked`), archived with its line unticked (`archived-unticked`) or
begun under the previous script (`previous`), `text` the words the text board prints for that class
in the run's language, in file order; `[]` with none, `version` still 1.

#### Scenario: A line ticked but not archived
- **WHEN** the default roadmap holds `[x] tk`, `tk`'s change is unfinished in this clone, and `status --board --lang en` runs
- **THEN** the default board's `outsideLines` holds `{ "id": "tk", "kind": "ticked", "text": "ticked on the roadmap but not archived" }`, the words of `tk`'s row under "Outside the roadmap" in `status --lang en`

#### Scenario: In Portuguese
- **WHEN** the same project runs `status --board --lang pt-BR`
- **THEN** `tk`'s row carries the text `marcada no roadmap, mas não arquivada`, the words of its row in `status --lang pt-BR`

#### Scenario: A line archived with its line unticked
- **WHEN** the default roadmap holds `[ ] d1` and `d1`'s change is archived on the default branch
- **THEN** `outsideLines` holds `{ "id": "d1", "kind": "archived-unticked", "text": "archived, its line not ticked yet" }` and `d1` is still in `groups.archived`

#### Scenario: A line begun under the previous script
- **WHEN** the default roadmap holds `[ ] p1` and `p1`'s change is unfinished with no stage header on any of its files
- **THEN** `outsideLines` holds `{ "id": "p1", "kind": "previous", "text": "began under the previous script" }` and `p1` is in no group

#### Scenario: A named roadmap's line
- **WHEN** the named roadmap `alpha` holds `[x] a2`, `a2`'s change is unfinished in this clone, and `status --board --lang en` runs
- **THEN** `alpha`'s board's `outsideLines` holds `{ "id": "a2", "kind": "ticked", "text": "ticked on the roadmap but not archived" }`, though the text `status`, which lists the default roadmap's lines only, prints no row for `a2`'s line

#### Scenario: A roadmap with none of the three
- **WHEN** a roadmap holds only lines under way, ready, waiting, stuck or archived with their lines ticked
- **THEN** its board's `outsideLines` is `[]` and the board's `version` is 1

#### Scenario: Only the text board's outside rows
- **WHEN** the run's end line of a conducted run names the id of a ticked line, and a change no roadmap lists is unfinished in this clone
- **THEN** `outsideLines` holds that ticked line once, with the outside row's words, and holds no row for the run's end line or for the change no roadmap lists

#### Scenario: The rest of the board is unchanged
- **WHEN** `status` and `status --board` run on a project whose roadmaps hold the three kinds of line
- **THEN** the text `status` prints what it printed before this requirement, and every board's groups and the top-level `outside` array are the ones printed before it

### Requirement: The roadmap's readers do not fetch the base
The status command, its machine-readable form, the draft and the run's stop lock SHALL never fetch.

#### Scenario: The status board on a stale base
- **WHEN** the status command reads a change in delivery whose base's tracking ref is behind the remote
- **THEN** no fetch runs and the tracking ref stays where it was

### Requirement: The roadmap command reads its number, a name or stop
`/devkit roadmap` SHALL take the number of changes that may be open at once from the word after it:
none is 1, a whole number written in digits from 1 to 99 is that number, and `stop` stops the run. `tick` SHALL
be no reserved word: it is read as any other word. Any other word, or a number below 1, SHALL be answered in one plain sentence
naming the word, and nothing SHALL be started or written.

#### Scenario: No number
- **WHEN** the person types `/devkit roadmap` in a project whose roadmap has three ready changes and none open
- **THEN** one change is started and the other two stay in the queue

#### Scenario: A number
- **WHEN** the person types `/devkit roadmap 3` in a project whose roadmap has three ready changes and none open
- **THEN** the three changes are started

#### Scenario: A word that is not a number
- **WHEN** the person types `/devkit roadmap many`, `/devkit roadmap 0`, `/devkit roadmap -1` or `/devkit roadmap 1.5`
- **THEN** the reply names the word and says the command takes a whole number from 1 up or `stop`, no change is started, and no file is written

#### Scenario: The arguments as typed
- **WHEN** the run receives the person's arguments as typed, `roadmap 2`, `roadmap stop`, `roadmap` or `roadmap many`, instead of the word alone
- **THEN** it reads them as `2`, `stop`, no number and `many`: the first call of `/devkit roadmap 2` starts the run with up to two changes, and `many` is answered by name

#### Scenario: Tick is a name
- **WHEN** the person types `/devkit roadmap tick` in a project with no `openspec/roadmaps/tick.md`
- **THEN** the reply says there is no roadmap named `tick` and lists the roadmaps there are, no change is started, and no file is written

### Requirement: A typed command resumes from the files
Nothing SHALL be remembered between turns but the run's bookkeeping in its run file, kept outside
every working tree; a typed run SHALL leave no scheduled task recorded there. A typed command, the run's session's call
or an item's turn SHALL continue every open change from its files, starting no change twice and losing
none.

#### Scenario: The typed session is killed
- **WHEN** the session the owner typed the run in is killed while two item sessions drive a stage each
- **THEN** both sessions record their waits, the next typed command goes on from the files, and no change is opened twice

#### Scenario: The command typed in a new session
- **WHEN** `/devkit roadmap 2` is typed in a new session while the run's item sessions are recorded
- **THEN** no session is started twice for an item whose session is live, the claims and lines are kept, and the new session shows the lines for the owner

#### Scenario: Another session reads the number
- **WHEN** `/devkit status` is typed in another session of the same repository during a run with the number 3
- **THEN** its first line shows the open changes of 3

#### Scenario: A change claimed by another machine
- **WHEN** `a` is claimed by `avel` on `origin` and the typed session was killed
- **THEN** `a` is not opened again, no session is started for it on this machine, and the next typed command says once that another machine holds it

### Requirement: A run of item sessions ends by itself
A run SHALL end when every roadmap line of its queue is archived, the run's session's call that finds
it recording the end, or when a stop was asked and no drive is in flight. A run whose every open change
waits for the owner or is blocked SHALL keep its item sessions waiting until an answer or a fix makes an
item ready. A wait on GitHub SHALL have no time limit.

#### Scenario: Everything archived
- **WHEN** the run's session runs its call and every line of the queue is archived
- **THEN** the run's end is recorded, and the reply says the roadmap is done

#### Scenario: Every place filled by changes waiting for the owner or blocked
- **WHEN** every open change waits for the owner or is blocked
- **THEN** no item's session is ordered, and `/devkit status` lists, for each, the owner's gate or the reason it is blocked

#### Scenario: A run that was stopped
- **WHEN** a stop was asked and the last item's session in flight records its wait
- **THEN** the run session's next call records the run's end, and no claim is recorded

### Requirement: The row of a ready change says whether a session goes on with it
On the board of a conducted run, the row of an open roadmap change with no claim, no wait and no line
SHALL say how it goes on: when the change's item holds a session not marked lost, in its own session,
or that the run is stopping while it is; else that it has no session and that typing its run's command
again starts one, in English and in Brazilian Portuguese. No row SHALL name a tick.

#### Scenario: An item with a live session
- **WHEN** a run of item sessions records a session for `a`'s item, not marked lost, and `a` is open with no claim, no wait and no line
- **THEN** `a`'s row is under "Under way", says in English and in Brazilian Portuguese that `a` goes on in its own session, and says nothing about a tick

#### Scenario: An item whose session was lost
- **WHEN** the same run marks `a`'s session lost
- **THEN** `a`'s row says that `a` has no session and that typing `/devkit roadmap` again starts one

#### Scenario: An item the host refused
- **WHEN** the same run records no session for `a`'s item and the host's refusal to start it
- **THEN** `a`'s row says that `a` has no session and that typing `/devkit roadmap` again starts one

#### Scenario: An item not started yet
- **WHEN** the typed run recorded `a`'s item and no session was reported for it yet
- **THEN** `a`'s row says that `a` has no session and that typing `/devkit roadmap` again starts one

#### Scenario: A change that is no item of the run
- **WHEN** a run of item sessions records items for other changes only, and `a` is open on the roadmap with no claim, no wait and no line
- **THEN** `a`'s row says that `a` has no session and that typing `/devkit roadmap` again starts one

#### Scenario: A change of a named roadmap with no session
- **WHEN** the named roadmap `alpha` lists `a1`, its run of item sessions records no session for `a1`'s item, and `a1` is open with no claim, no wait and no line
- **THEN** `a1`'s row on the board says that `a1` has no session and that typing `/devkit roadmap alpha` again starts one, while a change of the default roadmap in the same case still reads, byte for byte, that typing `/devkit roadmap` again starts one

#### Scenario: An item with a live session while the run stops
- **WHEN** the same run is stopping and records a session for `a`'s item, not marked lost, and `a` is open with no claim, no wait and no line
- **THEN** `a`'s row says, in English and in Brazilian Portuguese, that the run is stopping, and does not say that `a` goes on in its own session

#### Scenario: An item with no session while the run stops
- **WHEN** the same stopping run records no live session for `a`'s item
- **THEN** `a`'s row says, as when the run is not stopping, that `a` has no session and that typing its run's command again starts one

#### Scenario: A stopping run with a task an earlier version left
- **WHEN** the same stopping run also records, beside its items, a scheduled task an earlier version left
- **THEN** `a`'s row says that the run is stopping, as for the items alone

#### Scenario: A run file that records only a task
- **WHEN** a run file written by an earlier version records its scheduled task and no item, and holds `a` open with no claim, no wait and no line
- **THEN** the run is not conducted, and `a`'s row is the row of a change outside a conducted run

#### Scenario: The state keeps its reason
- **WHEN** `/devkit status` prints its JSON board for a run of item sessions whose open change `a` is ready
- **THEN** `a`'s in-progress row carries the state `running` with the reason `ready`, "ready, waiting for someone to continue", as before

### Requirement: A tick a requirement of this capability names is a session's turn
Wherever a requirement of this capability names the scheduled tick, a tick's session, a firing or the next tick, it
SHALL be read as the run's session's next call for the sweep, the orders and the train, and as the
item's session's next turn for a change's drive. No scheduled task SHALL be created, read or counted.

#### Scenario: A requirement that names the next tick
- **WHEN** a requirement of this capability says a change goes on at the next tick
- **THEN** the change goes on at its item's session's next turn after an order or a wake-up of the run's session

### Requirement: The command to type again names the item's roadmap and round
The command that the board's no-session row and the lost-session line name SHALL be `/devkit roadmap`,
then ` <name>` for a named roadmap, then ` round <k>` when the item's record was kept by a round run;
`default` and the number of places SHALL never be written. A typed run SHALL record its round on each
item of its queue it keeps, a typed run with no round SHALL remove it, and a stop SHALL change neither.

#### Scenario: An item of a round run of the default roadmap
- **WHEN** the owner typed `/devkit roadmap round 1` and `a`, an item of that run, has no live session
- **THEN** `a`'s board row and its lost-session line name `/devkit roadmap round 1`, in English and in Brazilian Portuguese

#### Scenario: An item of a round run of a named roadmap
- **WHEN** the owner typed `/devkit roadmap alpha round 2` and `a1`, an item of that run, has no live session
- **THEN** `a1`'s board row and its lost-session line name `/devkit roadmap alpha round 2`

#### Scenario: A run typed with no round after a round run
- **WHEN** the owner typed `/devkit roadmap round 1`, then `/devkit roadmap`, and `a` is an item of both runs with no live session
- **THEN** `a`'s board row and its lost-session line name `/devkit roadmap`, with no round

#### Scenario: A stop keeps the round
- **WHEN** the owner typed `/devkit roadmap round 1`, then `/devkit roadmap stop`, while another item's session holds a live claim
- **THEN** the run file still records round `1` on each item of the run

#### Scenario: A run file that records no round
- **WHEN** the run file of a named roadmap `alpha` records `a1`'s item with no round, as every run file written before this requirement does
- **THEN** `a1`'s board row and its lost-session line name `/devkit roadmap alpha`

#### Scenario: A change that is no item of the run
- **WHEN** after `/devkit roadmap round 1` the board reads `b`, open on the roadmap and no item of that run
- **THEN** `b`'s row names `/devkit roadmap`, with no round

### Requirement: The JSON board counts what the roadmap file leaves unticked
Each roadmap of the JSON board SHALL carry `left`, the number of its lines not ticked in the roadmap file,
an id listed twice in one file counted at its first line as in `total`. A line's archive, its checkout, its
machine and its class SHALL change nothing of `left`; `archived` and `total` SHALL keep their meaning, and
the tick SHALL still decide nothing about which line may start.

#### Scenario: Each kind of line
- **WHEN** a roadmap file holds one line of each kind: ticked and archived, ticked with no archive folder, archived and unticked, open in a checkout, claimed by another machine, waiting, stuck, ready, and unticked with its change begun under the previous script
- **THEN** `left` is 7: every kind but the two ticked ones

#### Scenario: The count can be checked in the file
- **WHEN** a roadmap file lists each id once
- **THEN** `left` equals the number of its lines that start with `- [ ]`

#### Scenario: Nothing starts by it
- **WHEN** a line `b` names `after: a` and `a` is ticked with no archive folder
- **THEN** `b` still waits for `a`, and `left` counts `b` and not `a`

### Requirement: The JSON board names each open line
Each roadmap of the JSON board SHALL carry `openLines`, one row `{ id, title, description, text }` per line
`left` counts, in file order: the title in the language asked for, else the roadmap file's title, else
null; the description in that language, else null; and the line's own text and notes, without its title. The
title SHALL be cut at 120 characters and the description at 400, the last one `…`; the text SHALL NOT be cut.

#### Scenario: A translated line
- **WHEN** a line has a title in the roadmap file and a title and a description in the data file of `pt-BR`, and `status --board --lang pt-BR` runs
- **THEN** its row carries the Portuguese title and description, not the file's title, and the text of the file

#### Scenario: Only the file names it
- **WHEN** the data file of the language has no entry for the line
- **THEN** its row carries the roadmap file's title and `description` null

#### Scenario: No title at all
- **WHEN** neither names the line
- **THEN** its row carries `title` null, and the board is printed as with a title

#### Scenario: A delivered line
- **WHEN** a line is ticked
- **THEN** it has no row in `openLines`, whatever the data file holds for its id

### Requirement: A roadmap file may name its lines and itself
In a roadmap file, a line's text MAY start with a short title in bold, and one line before the first round
MAY start with the roadmap's name in bold followed by one sentence. Neither SHALL change a line's id,
`after:`, tick, round or text for any reader, and no check, hook or run SHALL require one or decide anything
by one. The board SHALL cut a title and a name at 120 characters and a sentence at 400, the last one `…`.

#### Scenario: A titled line
- **WHEN** a roadmap holds `- [ ] add-export (after: auth) — **Export the table.** Writes a CSV.`
- **THEN** its title is `Export the table`, its id `add-export` and its dependency `auth`, and the change a run opens for it is asked for with the line's whole text

#### Scenario: A name and a sentence
- **WHEN** the file holds `**Exports.** What leaves the product as a file.` before its first round
- **THEN** the roadmap's name is `Exports` and its sentence `What leaves the product as a file.`

#### Scenario: Two names before the first round
- **WHEN** two lines before the first round each start with a bold
- **THEN** the roadmap's name and sentence are the first line's

#### Scenario: A bold that is no title
- **WHEN** a line's text has a bold that never closes, an empty bold, or a bold that is not at its start
- **THEN** the line has no title and its text is what the file has

#### Scenario: A file with none
- **WHEN** a roadmap file has neither
- **THEN** every command prints what it printed before this requirement, and the board's `title` and `about` are null

### Requirement: A data file per language holds the translated names
`openspec/roadmaps/titles.<lang>.json` MAY hold, for one language, the name and the sentence of each
roadmap and the title and the description of each line. A file that is missing, cannot be read, is not JSON
or has another shape SHALL count as absent, a value that is no text SHALL count as missing, and none of them
SHALL fail the board or list the file as an invalid roadmap. The board SHALL cut a name and a title at 120
characters and a sentence and a description at 400, the last one `…`.

#### Scenario: A malformed file
- **WHEN** `openspec/roadmaps/titles.pt-BR.json` holds text that is not JSON
- **THEN** `status --board --lang pt-BR` exits 0 with the roadmap files' titles, and `invalid` does not list it

#### Scenario: A text over its limit
- **WHEN** the data file gives a roadmap's name and sentence and a line's title and description, each 500 characters long
- **THEN** the board prints the first 119 characters and `…` of the name and of the title, and the first 399 and `…` of the sentence and of the description; a name of exactly 120 characters is printed whole

#### Scenario: A stale entry
- **WHEN** the data file holds an id or a roadmap that no roadmap file holds
- **THEN** the entry is not printed and changes nothing

#### Scenario: One language missing
- **WHEN** only `titles.pt-BR.json` exists and `status --board --lang en` runs
- **THEN** the names are the roadmap files' and every description is null

### Requirement: A roadmap line another machine claims is shown there
A line of a valid roadmap whose claim on `origin` names another machine, and for which no run file of this
clone holds a place, SHALL be under way on that machine on the JSON board and, in a project with
`openspec/roadmap.md`, on the text board, also when this clone holds a worktree of it, its state that machine's
answer or null. A claim with no machine or unread SHALL move nothing; an unreadable run file SHALL hold no
place. No read SHALL be added.

#### Scenario: A worktree left here
- **WHEN** in a project with `openspec/roadmap.md` line `a` is unfinished in a worktree of this clone, its claim on `origin` names `linux-box`, and no run file of this clone holds a place for it
- **THEN** the JSON board has `a` in progress with the machine `linux-box` and `state` null, and the text board lists it under way as open on `linux-box`

#### Scenario: A place held here
- **WHEN** the claim names `linux-box` and a run file of this clone, of that roadmap or of another, holds a place for the same change
- **THEN** both boards place it by its state here, as before

#### Scenario: A run file that cannot be read
- **WHEN** the claim names `linux-box` and the run file that held the place is broken
- **THEN** both boards show the line under way on `linux-box`

#### Scenario: A claim with no machine
- **WHEN** the claim names no machine, or neither this clone's refs nor GitHub give it
- **THEN** both boards place the change by its state here, as before

#### Scenario: A branch whose ref here is behind
- **WHEN** the line's branch moved on `origin` since this clone's last fetch, and GitHub gives its claim, which names `linux-box`
- **THEN** both boards show the line under way on `linux-box`

#### Scenario: A line of a named roadmap
- **WHEN** the change is a line of a named roadmap only
- **THEN** the text board of the default roadmap lists it as open on `linux-box`, naming the roadmap, and the named roadmap's JSON board has it in progress there

#### Scenario: A change no roadmap lists
- **WHEN** the change is a line of no roadmap
- **THEN** the text board lists it outside the roadmap with where it stopped, as before, and only the JSON board's `outside` names the machine

#### Scenario: Only named roadmaps
- **WHEN** the project has no `openspec/roadmap.md`, and the change is a line of the named roadmap `alpha`
- **THEN** `/devkit status` prints its reply for a project with no roadmap, the change with where it stopped, as before, and `alpha`'s JSON board has the line in progress on `linux-box`

#### Scenario: A project with no roadmap
- **WHEN** the project has no valid roadmap file
- **THEN** the text board lists its unfinished changes with where they stopped, as before, the JSON board's `roadmaps` and `outside` are empty, and no claim is read

#### Scenario: What a run does
- **WHEN** a run decides its next step in a clone holding that worktree
- **THEN** the changes it starts, drives, counts in its places or declares ended are the ones it chose before this requirement
