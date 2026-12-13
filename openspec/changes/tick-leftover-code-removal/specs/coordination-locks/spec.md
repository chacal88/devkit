<!-- devkit-stage specs result=passed attempt=1 commit=f38b1e1377ada5d5ac40b991d81753685a3aa94d -->
# Spec Delta

## ADDED Requirements

### Requirement: A change run is known from the typed command and the loop's printed line
A session SHALL be in a run of a change when the newest slash command typed in it is `/devkit
change` (bare or plugin-scoped) and a line `devkit-run: <id>` printed by the loop follows it; the
change of the run SHALL be the newest such id. A first message that carries a scheduler's envelope
SHALL be read as any other message.

#### Scenario: No run
- **WHEN** the session's record holds no typed `/devkit change`, or holds one with no `devkit-run:` line after it
- **THEN** the session is in no run and no lock of this capability refuses anything

#### Scenario: Another command typed after the run
- **WHEN** a slash command other than `/devkit` was typed after the newest `/devkit change`
- **THEN** the session is in no run

#### Scenario: The run's change
- **WHEN** two `devkit-run:` lines follow the newest `/devkit change`
- **THEN** the run's change is the id of the later line

#### Scenario: The scheduler's envelope
- **WHEN** a session's first message holds the `<scheduled-task>` tag around the line `devkit-roadmap-tick: <root>` of the session's own root, with or without the scheduler's header, and a `devkit-roadmap:` line follows it
- **THEN** the session is in no run of a change and in no roadmap run, and its stop, its hand-offs, its questions and its writes are judged as those of a session with no run

### Requirement: Lock decisions are recorded when the log is asked
When the session was started with `DEVKIT_HOOK_LOG` naming a file, each decision of the two stop locks
and of the hand-off lock SHALL be appended to it as one JSON line; without it nothing SHALL be written.
No hook SHALL record a prompt.

#### Scenario: A recorded refusal
- **WHEN** `DEVKIT_HOOK_LOG` names a file and the coordinator's stop is refused
- **THEN** the file gains one line with the mode, the session, the change, the decision and its reason

#### Scenario: A recorded entry
- **WHEN** `DEVKIT_HOOK_LOG` names a file and a session calls a skill
- **THEN** no line is written for the call, because no lock decides it

#### Scenario: A prompt is not recorded
- **WHEN** `DEVKIT_HOOK_LOG` names a file and a prompt whose first line is `devkit-roadmap-tick: <root>` is submitted
- **THEN** the file gains no line with the mode `prompt`

#### Scenario: No log asked
- **WHEN** `DEVKIT_HOOK_LOG` is not set
- **THEN** no lock writes any file other than its refusal record

### Requirement: The typed session of a run of item sessions may stop
In a run whose file records its item sessions or its end, the session the owner typed the run in SHALL
be allowed to stop, but as "The run's session holding the train's claim stops as a tick's does" says
while it holds the live train claim; an item's session SHALL be judged as the item's session
requirements say.

#### Scenario: The typed session while items wait
- **WHEN** the session the owner typed `/devkit roadmap 2` in tries to stop while `a`'s next stage is ready and the run file records `a`'s item session
- **THEN** the stop is allowed

#### Scenario: The typed session after the run's end
- **WHEN** the run file records the run's end and the session the owner typed the run in tries to stop
- **THEN** the stop is allowed

### Requirement: A run file that records only a scheduled task is no conducted run
A run file that records a scheduled task an earlier version installed and no item session still under
way SHALL be no conducted run for the locks, the board and the loop alike. The guard's reading of the
run files and the loop's SHALL agree on it.

#### Scenario: A task and no item
- **WHEN** the only run file of the project records a scheduled task, no item and no end
- **THEN** the guard reads no conducted run, the loop reads no conducted run, and a session that holds no claim stops as in a project with no run

#### Scenario: A task beside items
- **WHEN** the run file records a scheduled task and an item whose run has not ended
- **THEN** both readers read a conducted run, as for the items alone

### Requirement: A tick a lock requirement names is an item's session
Wherever a requirement of this capability names a tick's session, its stop, its hand-offs, its claim or
its questions, the rule SHALL apply to an item's session that holds its claim, and the train's rules
SHALL apply to the run's session that holds the train's claim. No session SHALL be read as a tick's.

#### Scenario: A tick's stop rule
- **WHEN** an item's session holds a live claim of its change, its drive has no wait and nothing runs in the background, and it tries to stop
- **THEN** the stop is refused once, as the requirement for a tick's session says

## MODIFIED Requirements

### Requirement: A roadmap run is known from the typed roadmap command and the loop's line
A session SHALL be in a roadmap run when the newest slash command typed in it, a typed `/devkit
status` aside, is `/devkit roadmap` (bare or plugin-scoped, with any argument) and
a line `devkit-roadmap: [<name> ][round <k> ]<number>` or `devkit-roadmap: [<name> ]stop` printed by
the roadmap loop follows it, naming the run's roadmap (none: the default) and round.

#### Scenario: No roadmap run
- **WHEN** the session's record holds no typed `/devkit roadmap`, or holds one with no `devkit-roadmap:` line after it
- **THEN** the session is in no roadmap run and no roadmap lock refuses anything

#### Scenario: Another command typed after the roadmap run
- **WHEN** a slash command other than `/devkit roadmap` and `/devkit status` is typed after the newest `/devkit roadmap`
- **THEN** the session is in no roadmap run

#### Scenario: A stop asked
- **WHEN** the newest typed command is `/devkit roadmap stop` and its `devkit-roadmap: stop` line follows it
- **THEN** the session is in a roadmap run that is stopping

#### Scenario: The run of a named roadmap and round
- **WHEN** the newest typed command is `/devkit roadmap alpha round 2 3` and its `devkit-roadmap: alpha round 2 3` line follows it
- **THEN** the session is in the run of round 2 of `alpha`, not stopping

#### Scenario: The newest roadmap command names the session's one run
- **WHEN** `/devkit roadmap alpha` and its line come first, then `/devkit roadmap 2` and its `devkit-roadmap: 2` line
- **THEN** the session is in the run of the default roadmap only

#### Scenario: A line that names no roadmap or a reserved word
- **WHEN** the line after `/devkit roadmap alpha` reads `devkit-roadmap: stop 2` or `devkit-roadmap: default 2`
- **THEN** the session is in no roadmap run

## REMOVED Requirements

### Requirement: The first message of the run's scheduled task counts as a typed tick
**Reason**: ADR 0054 decision 9 reverses ADR 0044 decision 2's detection of a tick by its envelope. The guard no
longer reads the envelope.
**Migration**: "A change run is known from the typed command and the loop's printed line", scenario "The scheduler's
envelope".

### Requirement: A tick's tag and project are the run's own
**Reason**: The tag is no longer read.
**Migration**: None.

### Requirement: A first message of text blocks is read for the tag as their joined text
**Reason**: The tag is no longer read. A first message of text blocks is still read for the item's line, as the item
session requirements say.
**Migration**: None.

### Requirement: A change run is known from the typed command and the loop's line
**Reason**: Its scenario "The tick's prompt" makes the envelope a roadmap run, which is deleted.
**Migration**: "A change run is known from the typed command and the loop's printed line".

### Requirement: Lock decisions can be recorded
**Reason**: Its scenario "A recorded tick" is the deleted prompt hook's.
**Migration**: "Lock decisions are recorded when the log is asked".

### Requirement: The typed session of a conducted run may stop
**Reason**: Its scenario "The typed session after the task is installed" and its run "whose file records its
scheduled task" name a run that is no longer conducted.
**Migration**: "The typed session of a run of item sessions may stop".
