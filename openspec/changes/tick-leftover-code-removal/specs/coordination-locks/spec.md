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
- **THEN** the guard reads no conducted run, the loop reads no conducted run, and a session that holds no claim stops as under a run file that records nothing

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

### Requirement: In a typed roadmap run a hand-off names an open change and goes to its script's roles
In a run whose file records no item session, or records the run's end, the session SHALL
hand work only with a prompt that starts with the loop's brief naming an open change of the roadmap,
and only to a role or helper of that change's script under the rules of a change run, an allowed
hand-off marking that stage under way.

#### Scenario: A stage of an open change
- **WHEN** in a run file with no task and no item session the session hands `devkit-core:change-planner` the brief of open change `a`
- **THEN** the hand-off is allowed and `a`'s stage is under way

#### Scenario: No brief
- **WHEN** the session hands work to a role with a prompt that names no change
- **THEN** the hand-off is refused, and the reason says the prompt must be the brief the loop gave

#### Scenario: A change that is not open
- **WHEN** the brief names a change that is not an open change of the roadmap
- **THEN** the hand-off is refused, naming the open changes

#### Scenario: A role the change's script does not list
- **WHEN** the brief names a change on the short script and the agent is the plan readiness reviewer, which only the full script lists
- **THEN** the hand-off is refused, naming the change, its script and its roles

#### Scenario: A general-purpose agent
- **WHEN** the session in a roadmap run hands work to a general-purpose agent, or with no agent type
- **THEN** the hand-off is refused

#### Scenario: A subagent's own hand-off
- **WHEN** a subagent hands work to another agent during a roadmap run
- **THEN** the hand-off is allowed

#### Scenario: A hand-off when every change has its own session
- **WHEN** a run file written before this change says its changes run in sessions of their own and records no task, and the session hands `devkit-core:change-planner` the brief of open change `a`
- **THEN** that record is not read: the hand-off is allowed and `a`'s stage is under way

#### Scenario: The triage with no brief, or for a change not open
- **WHEN** in a run file with no task and no item session the session hands `devkit-core:requirements-triage` a prompt that names no change, or names a change that is not open on the roadmap
- **THEN** the hand-off is refused

#### Scenario: The triage for a change on an older flow
- **WHEN** in a run file with no task and no item session the session hands `devkit-core:requirements-triage` the brief of open change `a`, whose `.openspec.yaml` records no flow version or version 1, with flow 2 installed
- **THEN** the hand-off is refused, because the flow `a` follows does not list the triage among its grill's helpers


### Requirement: The roadmap coordinator does not stop while a run's work is ready
In a roadmap run whose file records no item session and no end, when the session
tries to end its turn while the run's decision has a stage of an open change ready that is not under
way, a session step, a wait to start or a change to start, the stop SHALL be refused once naming it.
It SHALL be allowed when every open change is under way, waits for the owner or is blocked, while
stopping, and on a repeat with nothing changed.

#### Scenario: One change under way, another with a stage ready
- **WHEN** the run file records no task and no item session, change `a` runs a stage in the background and change `b`'s next stage is ready and not handed
- **THEN** the stop is refused, the reason names `b`, its stage and the command that gives the run's next actions, and the decision's key is recorded

#### Scenario: Every change under way or waiting for the owner
- **WHEN** the run file records no task and no item session, change `a` runs a stage in the background and change `b` waits for the owner's approval
- **THEN** the stop is allowed

#### Scenario: A change could start
- **WHEN** the run file records no task and no item session, a place is free, a line is ready and the load is below the limit
- **THEN** the stop is refused, naming the change to start

#### Scenario: A held start being watched
- **WHEN** the run file records no task and no item session, a start is held by the load and the check of the load runs in the background
- **THEN** the stop is allowed

#### Scenario: The end of one change releases no other
- **WHEN** the run file records no task and no item session, change `a` was just archived and change `b` has a stage ready that is not handed
- **THEN** the stop is refused, naming `b`

#### Scenario: A stop asked
- **WHEN** the roadmap run is stopping
- **THEN** the stop is allowed

#### Scenario: The same state a second time
- **WHEN** the stop is attempted again and the run's decision has the same key as the one recorded at the refusal
- **THEN** the stop is allowed

#### Scenario: A stage whose end did not reach the session
- **WHEN** the run file records no task and no item session, a background stage agent of `a` stopped, its end never reached the session, and `a`'s next stage is ready
- **THEN** the session's next stop is refused, naming `a`'s ready stage

#### Scenario: A watch of the load that died
- **WHEN** the run file records no task and no item session, a start is held by the load, the run's mark says a watch runs, but the process of that watch has ended
- **THEN** the stop is refused once, naming the held change and the watch to start

#### Scenario: Every change in its own session
- **WHEN** a run file written before this change says its changes run in sessions of their own and records no task and no item session
- **THEN** that record is not read, and the stop is judged as in a run whose changes run in the coordinating session

#### Scenario: A change session to start on a typed turn
- **WHEN** in such a run file an open change `a` has no session of its own recorded
- **THEN** no session start is asked for, and the stop is refused only for `a`'s ready stage, as for any change of the run

#### Scenario: A start on a turn nobody typed
- **WHEN** in such a run file the last decision recorded a turn nobody typed
- **THEN** that record is not read, and a ready line with a place free refuses the stop once, naming it


### Requirement: The run's session holding the train's claim stops as a tick's does
In a run whose file records its item sessions or its end, the session the owner
typed the run in SHALL be allowed to stop, except while the run is not stopping and the session holds
the live train claim with no train wait recorded and no train work in the background: then the stop
SHALL be refused once, and allowed on a repeat with nothing changed. A run whose file records neither is
judged as "The roadmap coordinator does not stop while a run's work is ready" says.

#### Scenario: The typed session with no train claim
- **WHEN** the run's session tries to stop while `a` is ready for its order
- **THEN** the stop is allowed, and no stop is refused for a change to start, as it would be in a run with no item session

#### Scenario: The typed session holding the train
- **WHEN** the run's session holds the live train claim, no train wait is recorded, nothing runs in the background, and it tries to stop
- **THEN** the stop is refused once, naming the train loop's next call and the call that records the train's end

#### Scenario: The stopping run's typed session holding the train
- **WHEN** the run is stopping (its run word is `stop`) and the typed run's session holds the live train claim of the default run file, nothing runs in its background, and it tries to stop
- **THEN** the stop is allowed at once and the claim is released first: the default run file's train claim is empty and its train wait is kept as it was, so a train that is ready can be claimed at once, without waiting for the idle bound; a train claim of another session is left as it was

#### Scenario: The stopping run's typed session holding the train with work in the background
- **WHEN** the run is stopping, the typed run's session holds the live train claim, a task of the session runs in the background, and it tries to stop
- **THEN** the stop is allowed and the claim is kept; the claim is released at the session's next stop with nothing in the background

#### Scenario: The stopping run's typed session cannot release the train claim
- **WHEN** the run is stopping, the typed run's session holds the live train claim, nothing runs in its background, and the default run file is locked by another call or cannot be read
- **THEN** the stop is allowed, and the run file is left as it was

### Requirement: A tick's session does not stop while its claim's drive has no wait
In a run whose file records its item sessions or its end, a tick's session SHALL
be refused once while it holds a live claim whose drive has recorded no wait and no stage of it runs
in the background; it SHALL be allowed otherwise, while a stage agent or the review round of its
claim runs in the background (its notice wakes the session), after a drive that ended at a delegated
gate, and on a repeat with nothing changed.

#### Scenario: A claim with no wait
- **WHEN** a tick's session holds a live claim on `a`, `a`'s drive recorded no wait, no stage of `a` runs in the background, and the session tries to stop
- **THEN** the stop is refused once, naming `a` and the loop call that records its wait or releases its claim

#### Scenario: A stage in the background
- **WHEN** a tick's session handed `a`'s implementation to its agent in the background and tries to end its turn
- **THEN** the stop is allowed, and the agent's completion notice resumes the drive

#### Scenario: A stopping run
- **WHEN** the run is stopping, a tick's session holds `a`'s claim with no wait, and it tries to stop
- **THEN** the stop is refused once, naming the loop call that ends `a`'s drive at the stop and releases the claim

#### Scenario: A drive that ended at a delegated gate
- **WHEN** `a`'s drive ended at a plan approval the standing answers delegate, and the tick's session tries to stop with no `approval.md` written
- **THEN** the stop is allowed, and a later tick's sweep records the approval

#### Scenario: A tick that claimed nothing
- **WHEN** a tick's session found nothing to claim and tries to stop
- **THEN** the stop is allowed

#### Scenario: The same state a second time
- **WHEN** the stop is attempted again with nothing changed since the refusal
- **THEN** the stop is allowed

### Requirement: In a conducted roadmap run only a claiming session hands work, for its claimed change
In a run whose file records its item sessions and no end, the typed session SHALL hand
nothing, and a tick's session or an item's session SHALL hand only a role of its claimed change's
script, or the read-only researcher of the check before its opening, with the brief naming that
change; a tick's session or an item's session with no live claim SHALL hand nothing.

#### Scenario: The grill's triage when every change has its own session
- **WHEN** the run file records its item sessions and no end and the typed session hands `devkit-core:requirements-triage` the brief of open change `a`'s requirements
- **THEN** the hand-off is refused, because the triage runs in `a`'s helper

#### Scenario: The typed session of a conducted run
- **WHEN** the run file records its item sessions and no end, and the typed session hands `devkit-core:change-planner` the brief of open change `a`
- **THEN** the hand-off is refused, the reason says the item sessions drive each change, and nothing is marked under way

#### Scenario: A tick's stage hand-off
- **WHEN** a tick's session that claimed `a` hands `devkit-core:change-planner` the brief of `a`
- **THEN** the hand-off is allowed

#### Scenario: A tick's check before an opening
- **WHEN** a tick's session that claimed `a`, not yet opened, hands `devkit-core:codebase-researcher` the brief of `a`'s check
- **THEN** the hand-off is allowed

#### Scenario: A tick's hand-off for another change
- **WHEN** a tick's session that claimed `a` hands a role the brief of `b`
- **THEN** the hand-off is refused, naming `a` as the change the session claimed

#### Scenario: A tick's session with no claim
- **WHEN** a tick's session that claimed nothing hands any role the brief of `a`
- **THEN** the hand-off is refused

### Requirement: A conducted roadmap run's stop is judged by its sessions' rules
A roadmap run whose file records its item sessions or its end SHALL be judged as "The typed session of a run of item sessions may stop" and "A tick's session does not stop while its claim's
drive has no wait" say.

#### Scenario: A run whose file records its task, its item sessions or its end
- **WHEN** a session of a roadmap run whose file records its item sessions or its end tries to end its turn
- **THEN** the stop is judged as "The typed session of a run of item sessions may stop" and "A tick's session does not stop while its claim's drive has no wait" say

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
