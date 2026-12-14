<!-- devkit-stage specs result=passed attempt=1 commit=f38b1e1377ada5d5ac40b991d81753685a3aa94d -->
# Spec Delta

## ADDED Requirements

### Requirement: A delegated gate is recorded by the run's session quoting the standing answer
A gate the standing answers delegate by name SHALL be recorded by the run's session on its turn, never
by the drive that reached it or a stage agent, quoting the standing answer and its line and naming who
decides; a gate not delegated SHALL never be recorded by the conductor. A gate handed and not recorded
SHALL NOT be handed again until a turn of the run takes the train's claim. A claim of its item SHALL
drop the delegated wait, and a drive that reaches the gate again records the wait anew.

#### Scenario: A delegated plan approval
- **WHEN** the standing answers delegate the plan approval to the coordinator on line 12 and `a`'s plan is ready
- **THEN** `a`'s drive ends with the gate waiting, the run session's next turn is asked to write `a`'s `approval.md` quoting line 12 and naming who decides, and no line for the owner is written for it

#### Scenario: A delegated gate the run's session does not record
- **WHEN** a turn of the run hands `b`'s delegated plan approval and its session does not record it
- **THEN** the next turn hands it no more, and a turn after one that takes the train's claim hands it again

#### Scenario: An item's session claims a delegated item
- **WHEN** `b`'s item holds an order and a delegated wait, and its session runs `item-turn`
- **THEN** the session claims `b` and the delegated wait is gone

#### Scenario: A retro not delegated
- **WHEN** the standing answers delegate only the plan approval and `a`'s retro waits for answers
- **THEN** no retro answer is written, and the run file holds one line for `a`'s retro answers


### Requirement: A change opens on its own machine and is left to the machine that claims it
A change SHALL be opened on the machine whose session drives it, and its branch SHALL be pushed to
`origin` after the opening. A typed run SHALL start no session for a queued change whose claim on
`origin` names another machine, and SHALL say once that another machine holds it. No step SHALL run on
another machine from this one, and no session of this machine SHALL take over a change that another
machine claimed.

#### Scenario: Opened here
- **WHEN** the machines setting lists `avel` and the item's session of `e` opens `e`
- **THEN** `e` is opened on this machine, its branch is on `origin` and its claim names this machine

#### Scenario: Loaded with another machine listed
- **WHEN** the machines setting lists `avel`, this machine's load is above the limit and `e`'s implementation is ready
- **THEN** `e` is held for the load and not opened for `avel`

#### Scenario: Claimed by another machine
- **WHEN** the owner types `/devkit roadmap` while `e` is queued with no local folder and its claim on `origin` names `avel`
- **THEN** no session is started for `e`, the reply says once that another machine holds `e`, and the run file records no hold for `e`

### Requirement: A run's places count the changes whose stage loads the tests
A conducted run's places SHALL count the changes whose current stage loads the tests (the
implementation, a test stage, the evidence or the review), whether a session drives them or not, and
never sessions as such.

#### Scenario: Places count test load
- **WHEN** the number is 1, `a` is at its review waiting on GitHub with no session driving it, `b` reaches its implementation, and `c`'s session drives its grill
- **THEN** `b` waits for a place, and `c`'s grill goes on

#### Scenario: The place freed by an archive
- **WHEN** the number is 1, `a` holds the place at its review and `b` waits for a place, and then `a` is archived
- **THEN** the run's session's next call orders `b`'s session, and `b`'s next `helper-next` takes the place

### Requirement: A tick a requirement names is the work of the run's session or the item's session
Every roadmap run SHALL be a run of item sessions. Wherever a requirement of this capability names a
tick, a tick's session, a firing or the next tick, the sweep, the delegated gates, the train's dispatch
and the orders SHALL be done by the run's session on its next turn, and a change's drive SHALL be done
by its item's session on its turn after its order or a wake-up, under the same rules. No scheduled task
SHALL serve a run, and no hook SHALL read a firing.

#### Scenario: A change that stopped with work left
- **WHEN** `a`'s session released its claim without recording a wait, and `a`'s next stage is ready
- **THEN** the run session's next call wakes `a`'s session once, and `a`'s session claims `a` and goes on from its files

#### Scenario: A firing of a task an earlier version left
- **WHEN** a scheduled task an earlier version left fires in a project whose run files record item sessions
- **THEN** no hook of the pack reads its prompt, no item is claimed for it, and the run files are byte for byte as before

#### Scenario: The tick verb
- **WHEN** a session runs `roadmap-loop.mjs tick --session T1`
- **THEN** it exits 3 with the usage error of an unknown verb, and no run file is written

### Requirement: A train's pull request outside a conducted train passes on its train record
With no live train claim and outside an item's session, the pull request hook SHALL judge a `train/<n>` pull
request by the train's record alone, whatever changes are active. It SHALL let it through only when
the branch `train/<n>` holds `openspec/trains/<n>.md`, that file reads as a train record, and the
record names train `<n>`. Otherwise it SHALL refuse it with a message naming the missing or invalid
record. The verdict SHALL NOT depend on the folder the command runs in.

#### Scenario: A valid record with two active changes
- **WHEN** a session that is no item's, with no live train claim, runs `gh pr create --base main --head train/3 ...` at the root checkout while two change folders are active on `main`, and the branch `train/3` holds `openspec/trains/3.md` recording train 3
- **THEN** the hook does not refuse it

#### Scenario: No record on the train's branch
- **WHEN** the same command runs while the branch `train/3` does not exist, or exists and holds no `openspec/trains/3.md`
- **THEN** the hook refuses it with a message saying that the branch `train/3` holds no `openspec/trains/3.md`, and the message does not name several active OpenSpec changes

#### Scenario: No record and no active change
- **WHEN** a session that is no item's, with no live train claim, runs `gh pr create --base main --head train/3 ...` while no change folder is active on `main` and the branch `train/3` holds no `openspec/trains/3.md`
- **THEN** the hook refuses it with a message saying that the branch `train/3` holds no `openspec/trains/3.md`, where it let it through before

#### Scenario: A record of another train
- **WHEN** the same command runs while `openspec/trains/3.md` on `train/3` records train 4
- **THEN** the hook refuses it with a message saying that the file is the record of train 4

#### Scenario: A record that cannot be read
- **WHEN** the same command runs while `openspec/trains/3.md` on `train/3` does not read as a train record (its first line is not the train's header)
- **THEN** the hook refuses it with a message saying that the file cannot be read and giving the reader's reason

#### Scenario: The record reader cannot be loaded
- **WHEN** a session that is no item's, with no live train claim, runs `gh pr create --base main --head train/3 ...` while the branch `train/3` holds `openspec/trains/3.md`, and `deliver-check.mjs` cannot be loaded beside `guard.mjs`
- **THEN** the hook refuses it with a message saying that `deliver-check.mjs`, which reads the record, could not be loaded beside `guard.mjs`, and giving the load error, and the message does not name several active OpenSpec changes

#### Scenario: A head that is no train
- **WHEN** a session that is no item's, with no live train claim, runs `gh pr create --head feat` or `gh pr create --head train/x` while two change folders are active on `main`
- **THEN** the hook refuses it naming the several active OpenSpec changes, as before

#### Scenario: The claim rules stay
- **WHEN** a session runs `gh pr create --head train/3` while another session holds the train's live claim, or an item's session runs it with no live train claim, and the branch `train/3` holds a valid record of train 3
- **THEN** the hook refuses it, saying that the pull request of `train/3` is opened only by the session that holds the train's live claim

#### Scenario: The same verdict in every folder of the clone
- **WHEN** the same `gh pr create --head train/3` input reaches the hook once at the root checkout and once in the worktree of `train/3`, with no live train claim and outside an item's session
- **THEN** both runs give the same verdict: both let it through when `train/3` holds a valid record of train 3, and both refuse it with the same message when it does not

## MODIFIED Requirements

### Requirement: A tick's session hands each stage one level below it
An item's session SHALL hand each stage of its claimed item to that stage's role as an agent one level
below it, in the background, with no agent in between, ending its turn after each hand-off and going
on when the agent's completion notice wakes it. It SHALL run the review round with the Agent
tool, never as a Workflow.

#### Scenario: The stages of a drive
- **WHEN** an item's session drives `a` from its approved plan
- **THEN** each stage of `a` is handed by that session to its role's agent in the background, the session ends its turn and goes on at each completion notice, no agent hands a stage of `a` on for it, and the session itself writes no product code

#### Scenario: The review round of a drive
- **WHEN** an item's drive of `a` reaches its review
- **THEN** the round runs from the item's session with the Agent tool, each reviewer's file is written by its own agent, and `review.md` names the path that ran


### Requirement: One read-only mediator per overlapping group
An item's session SHALL start exactly one mediator for a group of the change
it holds when the group has no recorded map or a member's plan changed since the map was recorded, and
none otherwise. The mediator SHALL run on `haiku`, hold no tool that writes, edits or runs commands,
and dispatch no agent. A change in no group SHALL get no mediator.

#### Scenario: Two overlapping changes
- **WHEN** `a` and `b` share a function, `a`'s drive starts, and the run's overlaps file holds no map for them
- **THEN** one mediator is started for the group of `a` and `b`, and the drive of `b` that follows the recorded map starts none

#### Scenario: No overlap
- **WHEN** `a`'s drive starts and `a` shares nothing with any queued change
- **THEN** no mediator is started

#### Scenario: A third change in another group
- **WHEN** `a` and `b` share a test file, `c` and `d` share a message key, and `c`'s drive starts with no map recorded
- **THEN** one mediator is started, for the group of `c` and `d` only

#### Scenario: The mediator's tools
- **WHEN** the mediator's agent file is read
- **THEN** its model is `haiku` and its tools are only Read, Glob and Grep

#### Scenario: The mediator for another change
- **WHEN** an item's session that holds `a`'s claim hands the mediator with the brief of `c`
- **THEN** the hand-off is refused, naming `a`

#### Scenario: The mediator from an item's session
- **WHEN** an item's session that holds `a`'s claim hands the mediator with `a`'s brief, and then with the brief of `b`
- **THEN** the first hand-off is allowed as the mediator's, with nothing marked under way, and the second is refused

### Requirement: The mediator's proposal decides nothing
No plan approval, retro answer, request answer, delegation or other gate file SHALL be written from
the mediator's proposal, and the mediator SHALL write no file. Its proposal SHALL go only to the
item's session that started it; the planner and the owner's approval decide
what a plan takes from it.

#### Scenario: The mediator tries a gate file
- **WHEN** the mediator, as a subagent, writes `openspec/changes/a/approval.md` or a request's answer file
- **THEN** the write is refused

#### Scenario: A recorded map and a delegated approval
- **WHEN** the run's overlaps file holds a map proposing `b first` and the sweep of the run's session records `a`'s delegated plan approval
- **THEN** the recorded words are the standing answer's, and the siblings line's order is the default rule

### Requirement: The overlap map is kept in a file beside the run file, one entry per group
The mediator's map SHALL be written into the run's overlaps file (`roadmap-overlaps.json`, or
`roadmap-overlaps-<name>.json`, beside the run file) only through the run's command, under its own
lock, one entry per group. The run file SHALL hold no overlap field. When a member's plan changes,
the next mediator SHALL be given the recorded map; a member that merged or was archived SHALL leave
its group.

#### Scenario: The map is recorded
- **WHEN** the mediator of the group of `a` and `b` returns its map and the item's session that started it records it
- **THEN** the run's overlaps file holds one entry for `a` and `b` with that map

#### Scenario: The run file holds no overlap field
- **WHEN** the map of the group of `a` and `b` is recorded, and the run file is read, including a run file that an earlier build wrote with an `overlaps` key
- **THEN** the run read holds only the fields of the closed list and no `overlaps` field, and the overlaps file beside it holds the entry

#### Scenario: The overlaps file is no run
- **WHEN** the folder of the run files holds `roadmap-overlaps.json` and `roadmap-overlaps-x.json` and no named run file
- **THEN** the run files listed are the default run's only

#### Scenario: A sibling's plan changes
- **WHEN** `b`'s tasks name a new shared function after the map was recorded, and `a`'s next drive starts
- **THEN** one mediator is started with the recorded map and the names of the members whose plan moved, and the entry holds its new map once recorded

#### Scenario: A map for a group that does not exist
- **WHEN** the item's session records a map for a group key that is not a current group of the change it names
- **THEN** the command exits 3 and the overlaps file and the run file are unchanged

## REMOVED Requirements

### Requirement: A delegated gate is recorded with the quoted standing answer
**Reason**: Its hand-off rules were the tick's and do not hold in a run of item sessions.
**Migration**: "A delegated gate is recorded by the run's session quoting the standing answer".


### Requirement: An empty tick is refused before the model
**Reason**: ADR 0054 decision 9 reverses ADR 0044 decision 2. No scheduled task is created, and the prompt hook
`tick-gate.mjs` is deleted with its `UserPromptSubmit` entry.
**Migration**: None. A task an earlier version left is named by the typed run's `roadmap-task-left`, and the owner
deletes it in the app.

### Requirement: A tick claims at most one item
**Reason**: The `tick` verb is deleted (ADR 0054 decision 10). Each item's session claims its own change through
`item-turn`.
**Migration**: "One typed command starts one waiting session per item" and "An ordered session drives its change with
the typed run as its go-ahead".

### Requirement: A tick's prompt is the run's command
**Reason**: No scheduled task carries a prompt any more (ADR 0054 decision 9), and the guard no longer reads the
scheduler's envelope.
**Migration**: The item's session is known by its first message (`devkit-roadmap-item:`), as before.

### Requirement: The task fires every five minutes and a tick sweeps the run
**Reason**: No task fires (ADR 0054 decision 9). The run's session sweeps the run on its own turns (ADR 0054
decision 7).
**Migration**: "The run's session sweeps and dispatches the train on its own turns".

### Requirement: The tick's note says which pack settings it did not get
**Reason**: The note was the prompt hook's, which is deleted.
**Migration**: The item's message carries its settings, as before.

### Requirement: A firing is read by its task's id or that id with the app's suffix
**Reason**: The prompt hook that read a firing's tag is deleted.
**Migration**: None.

### Requirement: A firing in another folder is refused naming both folders
**Reason**: The prompt hook that refused it is deleted, and ADR 0051 is moot with it.
**Migration**: None.

### Requirement: A task an earlier run left is blocked and named once
**Reason**: No hook blocks a firing any more. The typed run alone clears and names a task an earlier version left
("A typed run creates no scheduled task", scenario "A task left by an earlier run").
**Migration**: The owner deletes the named task in the app.

### Requirement: A change splits over machines by its pushed branch
**Reason**: The takeover of a released change by this machine's tick and the `elsewhere` hold are deleted with the
tick (ADR 0054 decision 9 reverses ADR 0044 decision 10's takeover).
**Migration**: "A change opens on its own machine and is left to the machine that claims it".

### Requirement: A run's places count the changes that load the tests
**Reason**: Its second sentence and the scenario "The hook and the tick agree" name the deleted hook and verb.
**Migration**: "A run's places count the changes whose stage loads the tests".

### Requirement: In a run of item sessions the run's session and the item's session do the tick's work
**Reason**: Its scenario "A firing of a task an earlier run left" names the hook's block, which is deleted.
**Migration**: "A tick a requirement names is the work of the run's session or the item's session".

### Requirement: A train's pull request outside a conducted train passes on its record
**Reason**: Its scenario "The claim and tick rules stay" and its refusal name the tick's session, which no longer
exists; the refusal now says the pull request is opened only by the session that holds the train's live claim.
**Migration**: "A train's pull request outside a conducted train passes on its train record".
