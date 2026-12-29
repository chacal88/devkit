# change-state Specification

## Purpose
Gives every surface that shows where a change is (the status board, the session title, the panels)
one answer: the change's state, derived on each read from its files, git, GitHub and the roadmap run
file by the same code that decides the loop's next action, and stored nowhere.

## Requirements

### Requirement: The state command prints one change's state
`change-loop.mjs state --change <id> --lang <l>` SHALL print JSON holding, for that change, its state
(`running`, `waiting-for-owner`, `waiting-on-github`, `blocked` or `archived`), its reason when one
applies (a code and a phrase in the person's language), its stage with the stage's title in the
person's language, the stage icon, the state icon and the state's title. It SHALL exit 0, write
nothing, call no AI and print no run marker.

#### Scenario: A change waiting for the plan approval
- **WHEN** `state --change feat --lang en` runs on a change whose plan is reviewed and not yet approved
- **THEN** its entry says `waiting-for-owner`, the reason code `waiting-approval` with the phrase "your approval of the plan", the stage `approval` titled "Owner's approval", the stage icon 📝, the state icon 🙋 and the title `🙋 📝 feat`, and the exit code is 0

#### Scenario: The person's language
- **WHEN** the same command runs with `--lang pt-BR`
- **THEN** the reason's phrase and the stage's title are in Brazilian Portuguese and every code is the same

#### Scenario: Nothing is written
- **WHEN** the command runs in a project with a roadmap run file
- **THEN** `git status`, the run file and the list of worktrees are the same before and after, and a project with no run file still has none

#### Scenario: No run marker
- **WHEN** the command prints a change that is blocked or waiting
- **THEN** its output holds no `devkit-run:` line and no `devkit-end:` line

#### Scenario: A change that does not exist
- **WHEN** `--change` names an id with no folder, no line in the run file and no archived folder
- **THEN** the command exits 3 with the plain reply asking for the request again, and the raw message only in its `error` field

#### Scenario: A usage error
- **WHEN** the command gets an unknown option or a word it does not take
- **THEN** it exits 3 with the plain reply and prints no state

### Requirement: Without a change the command lists every change in play
Without `--change`, the command SHALL print one entry per unfinished change of `/devkit change` (an
open folder under `openspec/changes/` in any checkout, or an archive branch whose pull request is not
merged) and one per change the roadmap run file names in its starts, its changes in flight, its
declared ends, its claims or its lines for the owner, each id once, in id order, each as for one
change.

#### Scenario: Open folders and the run file
- **WHEN** changes `a` and `b` are open in the main checkout, `c` in a worktree, and the run file names `d` as a start handed, `e` as a declared end and `f` as a claim, none of the three with a folder
- **THEN** the command prints six entries, `a` to `f`, in that order

#### Scenario: What is not listed
- **WHEN** the project holds a `/devkit project` slice, a change archived on the default branch, and the run file announced another change as archived
- **THEN** none of the three is listed

#### Scenario: Nothing in play
- **WHEN** no change is open and the project has no run file
- **THEN** the command prints an empty list and exits 0

### Requirement: The state is the loop's own decision
The state and its reason SHALL come from the action `change-loop.mjs next` gives for the same files
and the same GitHub answers: an end's state and reason are the end's own (a wait on GitHub's reason
is what it waits for), the grill is `waiting-for-owner` with the reason `grill`, a stage or step
handed out is `running` with no reason, and `next` SHALL carry the same state in its action.

#### Scenario: A stage under way
- **WHEN** the loop hands the change's proposal to its agent
- **THEN** the state is `running`, with no reason, the stage `proposal` and the title `📝 <id>`

#### Scenario: The grill
- **WHEN** the loop's action is the grill
- **THEN** the state is `waiting-for-owner`, the reason code is `grill` with the phrase "your answers about its request", and the title is `🙋 ❓ <id>`

#### Scenario: Every end waiting for the owner
- **WHEN** the loop ends waiting for the owner for any reason it can give (the approval, the approval again, an unfinished file no role can finish, a merge by hand, the archive's merge by hand, a disputed review, the retro answers, a delivery by hand)
- **THEN** the state is `waiting-for-owner`, the reason code is the end's own and its phrase is the gate the board names for it

#### Scenario: Every wait on GitHub
- **WHEN** the loop ends waiting on GitHub for the checks, the merge, the archive's merge, or because GitHub did not answer
- **THEN** the state is `waiting-on-github` and the reason code is `checks`, `merge`, `archive-merge` or `silent`, with its phrase

#### Scenario: Every blocked reason
- **WHEN** the loop ends blocked for any reason it can give
- **THEN** the state is `blocked`, the reason code is the end's own, and its phrase is the blocked reason the board shows, with its details

#### Scenario: Archived
- **WHEN** the loop ends archived
- **THEN** the state is `archived`, with no reason, and the title is `📦 <id>`

#### Scenario: The command and next agree
- **WHEN** `next --change <id>` and `state --change <id>` run on the same files with the same GitHub answers, outside a roadmap run
- **THEN** the state in `next`'s action and the command's entry hold the same state, reason, stage and title

### Requirement: In a roadmap run the state follows the run file's ends, work, lines and claims
In a roadmap run the state SHALL follow the run file as the board does: an end the session declared
gives that end; a stage or wait in flight gives `running` or `waiting-on-github`; a line for the
owner gives `waiting-for-owner` with that gate; a live claim gives `running` at the change's stage.

#### Scenario: No session of its own
- **WHEN** a run file written before the run had a task says its changes run in sessions of their own, and roadmap change `a`, open at its plan approval, has no session recorded
- **THEN** that record is not read, and `a` is `waiting-for-owner` only when the run file holds a line for its approval, else `running` with the reason `ready`

#### Scenario: A change with its own session
- **WHEN** a run file written before the run had a task records a session of `a`'s own
- **THEN** that record is not read, and `a`'s state is the one its claim, its waits and its lines give

#### Scenario: A claimed change
- **WHEN** the run file holds a live claim on `a` at its design
- **THEN** `a` is `running` at its design, with no reason

#### Scenario: A line for the owner
- **WHEN** the run file holds a line for `a`'s plan approval
- **THEN** `a` is `waiting-for-owner` at the approval

#### Scenario: A declared end
- **WHEN** the run file holds a blocked end declared for `a` (a stage that could not finish its work) or a wait for the owner's decision on a pull request
- **THEN** `a` is `blocked` with that reason, or `waiting-for-owner` with the reason `waiting-pr-decision`

#### Scenario: Work in flight
- **WHEN** the run file holds a stage of `a` in flight, or a wait on GitHub of `b`
- **THEN** `a` is `running` at that stage and `b` is `waiting-on-github`

### Requirement: A GitHub that does not answer reads as a wait on GitHub
When the change's stage needs GitHub and GitHub does not answer, the state SHALL be
`waiting-on-github` with the reason `silent`, "GitHub did not answer"; a change whose stage does not
need GitHub SHALL show the state it has with GitHub answering.

#### Scenario: The delivery with GitHub silent
- **WHEN** the change waits on its pull request's checks and every `gh` call fails
- **THEN** the command prints `waiting-on-github`, reason `silent`, "GitHub did not answer", and the title `⏳ 🚀 <id>`

#### Scenario: The grill and the plan with GitHub silent
- **WHEN** every `gh` call fails and the change is at its grill, at a plan stage or at the plan approval, read from a checkout that is not on the change's branch
- **THEN** the command prints the same state, reason and stage as with GitHub answering

### Requirement: A change the loop cannot place is listed blocked
When a checkout of the repository holds change `<id>`'s folder but the checkout the loop reads
the change in does not, the state command SHALL list `<id>` as `blocked` with the reason
`wrong-branch` and its phrase in the person's language, its `root` and `branch` those of the
checkout that holds the folder, its stage fields null, and exit 0, with or without `--change`.

#### Scenario: The list, from the main checkout
- **WHEN** `state --lang en` runs in the main checkout, change `a` is open there, and change `x`'s folder is only in a worktree on branch `side`
- **THEN** the command exits 0, lists `a` exactly as it would without that worktree, and lists `x` as `blocked` with the reason code `wrong-branch` and the phrase "its folder is on a branch with another name", the stage, stage title, phase and stage icon null, the state icon ⛔, the title `⛔ x`, the script null, the root that worktree and the branch `side`

#### Scenario: The person's language
- **WHEN** the same command runs with `--lang pt-BR`
- **THEN** `x`'s reason code is the same and its phrase is the Brazilian Portuguese text of `wrong-branch` in the message table

#### Scenario: One change
- **WHEN** `state --change x` runs in the same setup
- **THEN** the command exits 0 and prints that one entry, equal to `x`'s entry in the list

#### Scenario: The run file weighs first
- **WHEN** the same setup is in a roadmap run whose run file declares an end for `x`, or holds a stage of `x` in flight
- **THEN** `x`'s state follows the run file as for any other change (a declared blocked end gives that end's reason, not `wrong-branch`; a stage in flight gives `running` with that stage), and the board shows the same

#### Scenario: An id nobody knows
- **WHEN** `state --change nope` runs and no checkout holds a folder of `nope`, none holds it archived and the run file does not name it
- **THEN** the command exits 3 with the plain reply and `no change named nope` in its `error` field, and prints no state

#### Scenario: A change the loop can place
- **WHEN** the change's folder is in the main checkout, in the worktree on branch `<id>`, or the change is on its archive branch
- **THEN** its entry is the one the loop's action gives, exactly as before

### Requirement: The archive is checked before a change is listed unplaced
Before the state command lists a change it cannot place as `blocked`, it SHALL check whether the
change is archived on the default branch; when it is and the folder a checkout holds records no
creation day after the archive day (a stale copy), the command SHALL list the change as `archived`,
as it lists an archived change that no checkout holds.

#### Scenario: A change archived on the default branch
- **WHEN** `state --change foo` runs in a main checkout whose default branch is behind `origin`, `origin`'s default branch holds `foo` archived, and `foo`'s active folder, recording no creation day after the archive, is only in a worktree on branch `old-wt`
- **THEN** the command exits 0 and prints `foo` as `archived` with no reason and the title `📦 foo`, not `blocked`

#### Scenario: A new change that reuses an archived id
- **WHEN** the same command runs and that active folder records a creation day after the archive day
- **THEN** the command exits 0 and prints `foo` as `blocked` with the reason `wrong-branch`, its branch `old-wt`

### Requirement: The checkout a change is read in
The loop SHALL read change `<id>` in the worktree on `chore/archive-<id>`, else the worktree on
branch `<id>`, else the checkout it is called from when that checkout holds the change's active
folder and the main checkout holds no folder of the change, else the main checkout.

#### Scenario: Called from a worktree on another branch
- **WHEN** `next --change x` runs in a worktree on branch `side` that holds `openspec/changes/x/`, no worktree is on `x` or `chore/archive-x`, and the main checkout holds no folder of `x`
- **THEN** the loop reads `x` in that worktree and gives its action, and the change run's stop lock in that worktree reads the same action

#### Scenario: The archive worktree wins
- **WHEN** the same call runs while a worktree on `chore/archive-x` exists
- **THEN** the loop reads `x` in the archive worktree

#### Scenario: The change's own worktree wins
- **WHEN** the same call runs while a worktree on branch `x` exists
- **THEN** the loop reads `x` in the worktree on branch `x`

#### Scenario: Called from the main checkout or the change's own worktree
- **WHEN** the call runs in the main checkout, or in the worktree on branch `x`
- **THEN** the loop reads `x` in the same checkout as before this change

#### Scenario: The main checkout holds a folder of the change
- **WHEN** the call runs in a worktree on branch `side` that holds `openspec/changes/x/` while the main checkout holds `x`'s folder, active or archived
- **THEN** the loop reads `x` in the main checkout, as before

#### Scenario: The caller holds only an archived folder
- **WHEN** the call runs in a worktree on branch `side` that holds `x` only under `openspec/changes/archive/`
- **THEN** the loop reads `x` in the main checkout, as before

### Requirement: Each entry lists the stages that apply to the change
Each entry of the state command SHALL carry `stages`: the ids of the stages of the change's own flow
that apply to it, in the flow's order, or `null` when the flow is not read (an archived change, a
start with no folder, a change of the previous script or one ended `marker-missing`). A stage applies unless the
stage walk reports it not applicable by a rule (a missing flag or setting, a skipped artifact, a point
already passed, a role not shipped). Every other field keeps its meaning.

#### Scenario: A change with the ui flag and no test settings
- **WHEN** `state --change feat` runs on a `devkit` change whose classification flags are `[ui, contract]` in a project that sets neither `tests.unit` nor `tests.e2e`
- **THEN** `stages` lists the 15 ids from `open` to `retro` in the flow's order, without `unit-tests` and `e2e-tests`

#### Scenario: A condition that does not hold
- **WHEN** the change has no `ui` flag and no `mockup.md`, or the project sets `tests.unit`
- **THEN** `mockup` is not listed in the first case, and `unit-tests` is listed in the second

#### Scenario: The list follows the change
- **WHEN** the same change, with no `mockup.md`, is read before and after its classification line gains the `ui` flag
- **THEN** `mockup` is missing from the first `stages` and listed in the second

#### Scenario: A stage its own file declares not applicable
- **WHEN** the change's `decisions.md` header says `result=not-applicable`
- **THEN** `decisions` is still listed

#### Scenario: No flow read
- **WHEN** the entry is an archived change, a start the run file names with no folder, a change begun under the previous script, or a change that ends blocked as `marker-missing`
- **THEN** its `stages` is `null`

#### Scenario: The other fields and next are unchanged
- **WHEN** the same change is read before and after this field exists
- **THEN** every other field of the entry holds the same value, and the action `next` prints has no `stages` field

### Requirement: The state is read without GitHub on request
With `--offline` the state command SHALL make no GitHub call, with or without `--change`; GitHub then
reads as not answering, so the state follows the requirement "A GitHub that does not answer reads as a
wait on GitHub". It still writes nothing and exits 0. Without `--offline` nothing changes.

#### Scenario: No call at all
- **WHEN** `state --offline --lang en` runs, with and without `--change`, with a `gh` on `PATH` that records each call
- **THEN** no call is recorded and the exit code is 0

#### Scenario: A plan stage offline
- **WHEN** `state --change feat --offline` runs on a change waiting for the plan approval
- **THEN** its entry holds the same state, reason, stage and title as with GitHub answering

#### Scenario: A delivery offline
- **WHEN** `state --change feat --offline` runs on a change waiting on its pull request's checks
- **THEN** its entry is `waiting-on-github` with the reason `silent`

#### Scenario: A value given to the option
- **WHEN** the command gets `--offline yes`
- **THEN** it exits 3 with the plain reply and prints no state

### Requirement: The listing reads its changes concurrently
Without `--change`, the state command run as a process SHALL read the changes of its listing
concurrently, at most as many at once as the cores the machine makes available and at least one,
and SHALL print what reading them one after another prints, byte for byte, failures included,
except that a read process that gives neither its entry nor a failure of the command SHALL fail
the command with exit 3.

#### Scenario: The reads overlap
- **WHEN** `state --offline --lang en` runs as a process over a listing of three changes, on a machine that makes at least two cores available, with an `openspec` on `PATH` that records when each call starts and ends
- **THEN** the calls of at least two different changes are running at the same instant, and at no instant are more changes being read than the cores the machine makes available

#### Scenario: One core
- **WHEN** the machine makes one core available to the process, or reports none
- **THEN** the changes are read one at a time, and the output is the same

#### Scenario: The same output as one after another
- **WHEN** the listing runs as a process, and the same repository, unchanged, is read one change after another
- **THEN** the two outputs are byte-identical, and each entry equals the one entry that `state --change <id>` prints for its id with the same flags

#### Scenario: A change that cannot be read
- **WHEN** the listing holds a change whose delivery read fails
- **THEN** that change is listed `blocked` with the reason `unreadable`, every other change is listed as it is when read alone, and the command exits 0

#### Scenario: A read that fails the command
- **WHEN** the read of one change of the listing fails the command, as the read of a change whose checkout's `openspec/config.yaml` holds an unknown `merge_method` does
- **THEN** the command exits 3 with the output the read one after another gives: that of the first such id in id order, and no entry

#### Scenario: A read process that gives no entry
- **WHEN** the read process of one change of the listing ends by a signal, fails to start, exits with a code other than 0 or 3, or prints no single entry for its id
- **THEN** the command exits 3 with `state of <id> could not be read: <why>` in its `error` field and prints no entry, when that id is the first in id order whose read gives no entry; when an earlier id's read fails the command, that earlier failure is the output, as in the scenario before

#### Scenario: A small listing
- **WHEN** the listing holds one change or none
- **THEN** no read process is started, and the output is that of the read one after another

#### Scenario: One change and next
- **WHEN** `state --change <id>` or `next --change <id>` runs
- **THEN** it reads that one change in its own process, as before this requirement, and prints what it printed before; an id that no file can place still exits 3 with `no change named <id>`

### Requirement: Each entry carries the time its state began
Each entry of the state command SHALL carry `since`: the ISO UTC time of the roadmap run file's record
that decided its state (a stage or a wait in flight, a declared end, a line for the owner, a hold for a
place, the load or a dependency), or `null` when no such record decided it or the record holds no
readable time. A hold for a place, the load or a dependency SHALL keep its start time only through
its claim's mark. The time SHALL never come from the clock, file times, git or GitHub.

#### Scenario: A stage in flight
- **WHEN** the run file holds a stage of `a` in flight recorded at `2026-12-06T09:48:00.000Z`
- **THEN** `a` is `running` at that stage and its `since` is `2026-12-06T09:48:00.000Z`

#### Scenario: A wait on GitHub in flight
- **WHEN** the run file holds a wait on GitHub of `b` recorded at `2026-12-06T08:00:00.000Z`
- **THEN** `b` is `waiting-on-github` and its `since` is `2026-12-06T08:00:00.000Z`

#### Scenario: A line for the owner
- **WHEN** in a run whose file records item sessions and no end, the run file holds a line for `a`'s plan approval written at `2026-12-06T05:00:00.000Z`
- **THEN** `a` is `waiting-for-owner` and its `since` is `2026-12-06T05:00:00.000Z`

#### Scenario: A held change
- **WHEN** in a run whose file records item sessions and no end, the run file holds a hold of `c` for a place, the load or a dependency recorded at `2026-12-06T10:00:00.000Z`
- **THEN** `c` is `running` with that hold's reason and its `since` is the hold's time

#### Scenario: A declared end
- **WHEN** the run file holds an end declared for `a` with a time
- **THEN** `a`'s state is that end and its `since` is the end's time

#### Scenario: No record decides the state
- **WHEN** the project has no run file, or the run file names `a` only as a start, a live claim or a ready change with no line, or its state comes from the loop's action alone
- **THEN** `a`'s `since` is `null`

#### Scenario: A record with no readable time
- **WHEN** the record that decides `a`'s state was written before this field existed, or its time is not a string a date can be read from
- **THEN** `a`'s `since` is `null` and every other field of the entry is the one the same record gives

#### Scenario: The rest of the entry
- **WHEN** the same change is read with its run file's records holding their times, and with every time removed
- **THEN** both entries hold the same state, reason, stage, stage title, phase, icons, title, script, root, branch and stages, in the same order of changes

#### Scenario: The board and next
- **WHEN** `status --board` prints an in-progress row of this clone, and `next` prints an action outside a roadmap run
- **THEN** the row's state entry carries the same `since` as the state command's entry for that change, and the action's `state` carries `since` `null`

#### Scenario: The same hold recorded again
- **WHEN** in a conducted run a hold of `c` for a place, the load or a dependency is recorded at `2026-12-06T10:00:00.000Z`, `c`'s own item turn claims `c`, and the drive records the same hold again at `2026-12-06T10:05:00.000Z` with no work handed to `c`'s session in between
- **THEN** `c`'s `since` is `2026-12-06T10:00:00.000Z`, and the hold's own record time is `2026-12-06T10:05:00.000Z`, so a wake-up of `c`'s session is given exactly as it was before the hold kept its first time

#### Scenario: Another hold, or work in between
- **WHEN** the second record is a hold for another reason, or for another dependency, or `c`'s session was handed work between the claim and the second record
- **THEN** `c`'s `since` is the second record's time

#### Scenario: The change's opening is work handed
- **WHEN** a hold of `c` for the load is recorded, `c`'s item turn claims `c`, the drive gives the session `c`'s opening, and a later call of the same drive records the hold for the load again
- **THEN** `c`'s `since` is the second record's time, and the same pair of records with no opening between them gives the first record's time

#### Scenario: A hold that does not say when it began
- **WHEN** a hold of `c` for a place, the load or a dependency holds only the time of its record, as every hold of a run file written before holds kept their first time does
- **THEN** `c`'s `since` is that record's time

### Requirement: A declared end records when it was declared
When a session declares an end of a change in a roadmap run (blocked, or waiting for the owner), or the
loop declares one itself (an id the change loop cannot open, a change only the base holds), the run
file's record of that end SHALL hold the time it was written, as an ISO UTC string. Nothing else that
the declaration writes or prints SHALL change.

#### Scenario: The session declares an end
- **WHEN** `roadmap-loop.mjs reply blocked --param id=a --param why=held` runs, then `reply waiting-pr-decision --param id=b --param url=<url>`
- **THEN** each record holds a time between the start and the end of its command, each command prints what it printed before, and `state --change a` gives `since` equal to `a`'s record's time

#### Scenario: The loop declares an end
- **WHEN** an item's drive ends `x` blocked because the change loop cannot open its id, or because only the base holds its folder
- **THEN** the declared record's time is the time the same write gives the hold and the line for the owner

### Requirement: The time changes no text output
The text outputs that read the state SHALL print the same text with and without `since`: the session
title, the status line and the text board of `/devkit status`.

#### Scenario: The text board
- **WHEN** `status` prints the board of a run whose records hold their times, and of the same run with every time removed
- **THEN** both outputs are byte-identical

#### Scenario: The status line
- **WHEN** the status line prints a change whose state entry carries a `since`
- **THEN** the line is the one it prints for the same entry with `since` `null`

### Requirement: Each entry carries the result of each stage it lists
Each entry of the state command SHALL carry `stageResults`: one object per id of `stages`, in the same
order, holding the stage's `id`, `title`, `file`, `state`, `result`, `attempt`, `role`, `skills`,
`reasonCode` and `reason` as the stage checker reports them, with `title` and `reason` in the language
of `--lang`, or `null` wherever `stages` is `null`. `next`'s action and the JSON board's rows SHALL NOT
carry it.

#### Scenario: A change in the middle of its flow
- **WHEN** `state --change feat --lang en` runs on a change at its implementation stage
- **THEN** `stageResults` holds one object per id of `stages`, in the same order, and each object's `state`, `result` and `attempt` equal those of the same stage in `flow-check feat --json --lang en` run in the same checkout

#### Scenario: The fields of one stage
- **WHEN** the same command runs
- **THEN** each object has exactly the keys `id`, `title`, `file`, `state`, `result`, `attempt`, `role`, `skills`, `reasonCode` and `reason`, and its `title` and `reason` equal the `titleText` and `reasonText` of the same stage in `flow-check feat --json --lang en`

#### Scenario: The person's language
- **WHEN** the same command runs with `--lang pt-BR` and with `--lang en`
- **THEN** each `title` is the stage's title in that language and each `reason` is the stage checker's reason in that language, and every `state`, `result`, `attempt` and `reasonCode` is the same in both

#### Scenario: A stage its own file declares not applicable
- **WHEN** the change's `decisions.md` header says `result=not-applicable`
- **THEN** `decisions` is listed in `stages` and its object in `stageResults` has the state `not-applicable`

#### Scenario: No flow read
- **WHEN** the entry is an archived change, a start the run file names with no folder, a change begun under the previous script, or a change that ends blocked as `marker-missing`
- **THEN** its `stageResults` is `null`, as its `stages` is

#### Scenario: The listing
- **WHEN** the state command runs without `--change` over changes that each have a flow
- **THEN** each listed entry carries `stageResults` and equals the one entry `state --change <id>` prints for its id with the same flags

#### Scenario: next and the board are unchanged
- **WHEN** `next --change feat` runs, and `roadmap-loop.mjs status --board` prints a board with `feat` in progress on this clone
- **THEN** neither the action nor the row's state entry holds a `stageResults` key, and both print what they printed before this requirement, byte for byte

### Requirement: A change session's title shows a mark, the machine, the stage word and the change id
The action `change-loop.mjs next` prints SHALL carry `sessionTitle`, the session's own title, `<mark> <machine> · <stage> · <change id>`, the parts joined by a space, U+00B7 and a space. The stage SHALL be the word of its group in the call's language: request (`pedido`), plan (`plano`), build (`implementação`), tests (`testes`), review (`revisão`), delivery (`entrega`), archiving (`arquivando`). A stage of no group SHALL have no stage part.

#### Scenario: A change at its plan
- **WHEN** `next --change feat --lang en` runs on a change at its proposal, claimed by the machine `box-a`
- **THEN** the action's `sessionTitle` is `🏃 box-a · plan · feat`

#### Scenario: The call's language
- **WHEN** the same command runs with `--lang pt-BR`
- **THEN** the `sessionTitle` is `🏃 box-a · plano · feat`

#### Scenario: Each stage group
- **WHEN** the title is built for each stage of the `devkit` and `devkit-lite` scripts
- **THEN** the opening and the grill read `request`, the mock-up to the approval `plan`, the implementation `build`, the unit tests, the end-to-end tests and the evidence `tests`, the review `review`, the delivery `delivery`, and the retro and an archived change `archiving`

#### Scenario: A stage of no group
- **WHEN** the title is built for a stage id that is in no group
- **THEN** the title is `🏃 box-a · feat`, with no stage part

### Requirement: The title's mark follows the change's state
The mark SHALL be the first that applies: 🏁 archived; 🚂 boarded or on a train, its stage part ending ` #<n>` of the change's pull request when known; 💤 held for a place, the load or a dependency, waiting for its order, ready for a session to go on, or blocked waiting for a place; 🙋 any other wait for the owner or block; 🏁 its pull request merged (the retro, the archive, the release tag, the archive branch); 🏃 otherwise, a wait on the checks, the merge or a silent GitHub included.

#### Scenario: A change on a train or waiting for one
- **WHEN** `next` ends a change carried by an open train, or one waiting for the train that left it, whose own pull request is number 12
- **THEN** its `sessionTitle` is `🚂 <machine> · delivery #12 · <id>`

#### Scenario: A change on its archive branch
- **WHEN** `next` runs on a change whose worktree is on the branch `chore/archive-<id>`, before its retro and its release tag
- **THEN** its `sessionTitle` starts with 🏁

### Requirement: An end the session declares carries its title
The marks SHALL reach an end the session declares through `change-loop.mjs reply` (the keys `blocked`, `waiting-pr-decision`, `waiting-pause`, `waiting-owner-decision`): for a change with a folder in a checkout the reply SHALL end with the line `devkit-title: <title>`, the change's title with the mark of the declared end's state; for a change with no folder it SHALL print no such line. Its first line SHALL stay `devkit-end: <id> <state>`.

#### Scenario: A pause the session declares
- **WHEN** `change-loop.mjs reply waiting-pause --param id=feat --lang en` runs on a change at its proposal
- **THEN** the first line is `devkit-end: feat waiting-for-owner`, the reply follows, and the last line is `devkit-title: 🙋 <machine> · plan · feat`, with `plano` under `--lang pt-BR`

#### Scenario: Each end a session declares
- **WHEN** the same change's session runs `reply` with `waiting-owner-decision`, `waiting-pr-decision`, `blocked` for a red gate or `blocked` for a hold
- **THEN** each output's last line is `devkit-title: 🙋 <machine> · plan · feat`

#### Scenario: The stop after a declared end with its title
- **WHEN** the record's last output is such a reply
- **THEN** the stop hook lets the turn end at the first attempt

#### Scenario: A change with no folder
- **WHEN** `reply waiting-pause` runs for an id no checkout holds a folder of
- **THEN** it prints the end line and the reply only, with no `devkit-title:` line

#### Scenario: A boarded change
- **WHEN** `next` ends a change boarded on the delivery train whose pull request is number 12
- **THEN** its `sessionTitle` is `🚂 <machine> · delivery #12 · <id>`

#### Scenario: A change waiting for the owner
- **WHEN** `next` ends a change at its grill, its approval, its budget, a pause, a red gate or a pull request left to the owner
- **THEN** its `sessionTitle` starts with 🙋

#### Scenario: A change held for a place
- **WHEN** `next` ends a change blocked for no free place on its machine
- **THEN** its `sessionTitle` starts with 💤

#### Scenario: A change waiting on the checks
- **WHEN** `next` ends a change waiting on its pull request's checks or its merge
- **THEN** its `sessionTitle` starts with 🏃

#### Scenario: A merged change at its retro
- **WHEN** `next` gives a change whose pull request is merged its retro step
- **THEN** its `sessionTitle` is `🏁 <machine> · archiving · <id>`

#### Scenario: An archived change
- **WHEN** `next` runs on an archived change
- **THEN** its `sessionTitle` is `🏁 <machine> · archiving · <id>`

#### Scenario: Only the train marks carry the number
- **WHEN** the title of a change at work is built with a pull request number
- **THEN** the title holds no `#`

### Requirement: A task key goes after the stage and a title holds at most 59 code points
A change whose `requirements.md` records a Jira task SHALL carry its key after the stage part, followed by the change id less the key's id prefix and its dash; an id equal to the prefix SHALL have no last part, and an id not starting with it SHALL be kept whole. A title SHALL hold at most 59 code points: a longer one SHALL be cut at 59, and a cut ending in a space or a middle dot SHALL lose them.

#### Scenario: A change opened from a task
- **WHEN** `next` runs on the change `proj-482-add-login` whose request records the task `PROJ-482`
- **THEN** its `sessionTitle` is `🏃 <machine> · plan · PROJ-482 · add-login`, holding `PROJ-482` once and `proj-482` never

#### Scenario: An id that is the prefix alone
- **WHEN** the title is built for the change `proj-482` with the key `PROJ-482`
- **THEN** the title ends with `· PROJ-482`

#### Scenario: An id that does not start with the prefix
- **WHEN** the title is built for the change `other-name` with the key `PROJ-482`
- **THEN** the title ends with `· PROJ-482 · other-name`

#### Scenario: A long change id
- **WHEN** the title is built for a change id of 70 characters
- **THEN** the title holds 59 code points and keeps whole everything before the change id

#### Scenario: A title of exactly 59 code points
- **WHEN** the title built has 59 code points
- **THEN** it is not cut, and one of 60 is cut to 59

### Requirement: The title's machine is the one the change's claim names
The machine SHALL be the name the change's `.openspec.yaml` records in `x-devkit-machine`: the host of the run's `machines` setting for a change placed on another machine, and this machine's claim name for a change opened here. A missing file or an unreadable name SHALL read as this machine's claim name. No hostname SHALL be written into the repository for a title.

#### Scenario: A change claimed here
- **WHEN** `next` runs on a change whose claim names `box-a`
- **THEN** its `sessionTitle` names `box-a`

#### Scenario: A change placed on another machine
- **WHEN** `next` runs on a change opened for the machine `box-b` of the `machines` setting
- **THEN** its `sessionTitle` names `box-b`

#### Scenario: An unreadable claim
- **WHEN** the change's claim holds a name the claim reader refuses
- **THEN** its `sessionTitle` names this machine's claim name

### Requirement: The state's title keeps its form
`state.title`, the board, the state command, the status line and the panels SHALL keep the state's own title: the stage icon and the id, the state icon first while the change is stopped, 📦 once archived. The session's title SHALL NOT replace it in any of them. The roadmap panel SHALL label a line by its short title, or by its id, and not by the state's title.

#### Scenario: The state's title beside the session's
- **WHEN** `next` runs on a change waiting for its plan approval
- **THEN** its `state.title` is `🙋 📝 <id>` and its `sessionTitle` is `🙋 <machine> · plan · <id>`

#### Scenario: An archived change
- **WHEN** `next` runs on an archived change
- **THEN** its `state.title` is `📦 <id>`

#### Scenario: A line of the roadmap panel
- **WHEN** the roadmap panel draws an open line titled `Live proof: a second run`
- **THEN** its label is that title, and the change's `state.title` is what it was

### Requirement: A ready roadmap change of a run of item sessions is running with the reason ready
In a conducted roadmap run, a run of item sessions, an open roadmap change with no claim, no wait and no line, and a start not yet
open, SHALL give `running` with the reason `ready`, "ready, waiting for someone to continue", and
only its stage icon in the title.

#### Scenario: Waiting for its session
- **WHEN** in a run whose file records item sessions, roadmap change `a` is open at its design with no claim, no wait and no line
- **THEN** `a` is `running`, its reason is `ready` with "ready, waiting for someone to continue", and its title is `📝 a`

#### Scenario: A start waiting for a place
- **WHEN** the run file records change `x`, which has no folder yet, as a start handed
- **THEN** `x` is `running` with the reason `ready`, its stage is the opening of the change, and its title is `❓ x`

#### Scenario: No roadmap run file
- **WHEN** the project has no run file and the loop hands `a`'s proposal to its agent
- **THEN** `a` is plain `running`, with no reason

#### Scenario: A change outside the roadmap
- **WHEN** in a run whose file records item sessions, open change `z` is not a line of the roadmap
- **THEN** `z`'s state is the loop's, with no `ready` reason

#### Scenario: A run file that records only a task
- **WHEN** the only run file records a scheduled task an earlier version installed and no item, and roadmap change `a` is open at its design with no claim, no wait and no line
- **THEN** `a`'s state is the loop's, with no `ready` reason

### Requirement: A hold keeps its start time only through its claim's mark
A hold for a place, the load or a dependency SHALL keep its start time only when the drive that records
it again holds a claim taken from that hold, of the same reason and dependency, with no work handed to
the session in between. A hold recorded with no such claim (none, one the sweep or `helper-release`
dropped, or a session's own stale claim taken again) SHALL start a new time.

#### Scenario: A session's own stale claim taken again
- **WHEN** `c`'s item turn runs in the session whose own claim of `c`, marked from a hold, is stale, and the run file holds no hold of `c`
- **THEN** the claim the turn records carries no mark, and the hold its drive records next starts a new time

#### Scenario: A claim given back before the hold is recorded again
- **WHEN** a hold of `c` for the load is recorded, `c`'s item turn claims `c`, `helper-release` gives the claim back, and the next item turn's drive records the hold for the load again
- **THEN** `c`'s `since` is the time of that last record

#### Scenario: A hold recorded with no claim
- **WHEN** the run file holds a hold of `c` for the load that began earlier, no claim of `c`, and a drive's end records the same hold again
- **THEN** the hold records no start time of its own, and `c`'s `since` is the time of that record
