<!-- devkit-stage specs result=passed attempt=1 commit=ad0204d49ed38db01e74b0a051afbd0b806ca22b -->
# Spec Delta

## ADDED Requirements

### Requirement: An item's session is a roadmap run known from its first message
A session whose first message, in the host's form of a started session, names a roadmap item with the
run's marker SHALL be an item's session for the locks: once a line of its run follows, it is in that
roadmap's run, and the change it drives is the one whose live claim it holds. The same line typed later
in a session, or carried by any message but the first, SHALL make no item's session.

#### Scenario: The started form
- **WHEN** a session's first message is the host's started form whose task's first line names `alpha`, `b` and a marker, and a tool result printed `devkit-roadmap: alpha 1`
- **THEN** the session is in `alpha`'s roadmap run as an item's session

#### Scenario: The host's notes before it
- **WHEN** the same first message is preceded by the host's notes
- **THEN** the session is an item's session as well

#### Scenario: The line typed later
- **WHEN** the owner types a message holding that line after the session's first message
- **THEN** the session is no item's session

### Requirement: An item's session never asks the owner
In an item's session, from its first turn, AskUserQuestion SHALL be refused, from the main thread and
from every agent it hands, telling it to write the question as a line for the owner. It SHALL not write
the owner's standing answers, a plan approval, a retro answer or a request's answer; it MAY write its
claimed change's retro proposals, never an answer or a passed result.

#### Scenario: A question while waiting
- **WHEN** an item's session that has no order calls AskUserQuestion
- **THEN** the call is refused, naming the line for the owner

#### Scenario: A question while driving
- **WHEN** an item's session holds `a`'s claim and a stage agent it handed calls AskUserQuestion
- **THEN** the call is refused

#### Scenario: A gate file
- **WHEN** an item's session holding `a`'s claim writes `openspec/changes/a/approval.md`
- **THEN** the write is refused, naming the run's session as the one that records a gate

### Requirement: An item's session stops and hands off as a tick's session does
An item's session SHALL be refused a stop once while it holds a live claim whose drive recorded no wait
and nothing of it runs in the background, and allowed otherwise; it SHALL hand off only a role of its
claimed change's script, with the brief naming that change, and nothing while it holds no claim.

#### Scenario: A claim with no wait
- **WHEN** an item's session holds `a`'s live claim, `a`'s drive recorded no wait, nothing runs in the background, and it tries to stop
- **THEN** the stop is refused once, naming the loop call that records the wait or releases the claim

#### Scenario: A waiting session
- **WHEN** an item's session with no order and no claim ends its turn
- **THEN** the stop is allowed

#### Scenario: A hand-off with no claim
- **WHEN** an item's session with no claim hands a stage agent
- **THEN** the hand-off is refused

#### Scenario: A stage of its claimed change
- **WHEN** an item's session that holds `a`'s live claim hands `devkit-core:change-planner` the brief of `a`
- **THEN** the hand-off is allowed

#### Scenario: A hand-off for another change
- **WHEN** an item's session that holds `a`'s live claim hands a role the brief of `b`
- **THEN** the hand-off is refused, naming `a` as the session's claimed change

#### Scenario: A stop after the run's end
- **WHEN** a run of item sessions has recorded its end and an item's session that holds no claim tries to stop
- **THEN** the stop is allowed

### Requirement: The run's session holding the train's claim stops as a tick's does
In a run whose file records its scheduled task, its item sessions or its end, the session the owner
typed the run in SHALL be allowed to stop, except while the run is not stopping and the session holds
the live train claim with no train wait recorded and no train work in the background: then the stop
SHALL be refused once, and allowed on a repeat with nothing changed. A run whose file records none of
the three is judged as "The roadmap coordinator does not end its turn while work is ready" says.

#### Scenario: The typed session with no train claim
- **WHEN** the run's session tries to stop while `a` is ready for its order
- **THEN** the stop is allowed, and no stop is refused for a change to start, as it would be in a run with no item session

#### Scenario: The typed session holding the train
- **WHEN** the run's session holds the live train claim, no train wait is recorded, nothing runs in the background, and it tries to stop
- **THEN** the stop is refused once, naming the train loop's next call and the call that records the train's end

#### Scenario: The stopping run's typed session holding the train
- **WHEN** the run is stopping (its run word is `stop`) and the typed run's session holds the live train claim and tries to stop
- **THEN** the stop is allowed: the stop wins over the train claim, as it already does on the base (`roadmap-loop.mjs`, `if (current.stopping && !isDriver) return allow('stopping')`), and no behaviour changes

## MODIFIED Requirements

### Requirement: The roadmap coordinator does not end its turn while work is ready
In a roadmap run whose file records no scheduled task, no item session and no end, when the session
tries to end its turn while the run's decision has a stage of an open change ready that is not under
way, a session step, a wait to start or a change to start, the stop SHALL be refused once naming it.
It SHALL be allowed when every open change is under way, waits for the owner or is blocked, while
stopping, and on a repeat with nothing changed. A run whose file records its task, its item sessions
or its end SHALL be judged as "A conducted run's sessions stop as its ticks need" says.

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

### Requirement: A conducted run's sessions stop as its ticks need
In a run whose file records its scheduled task, its item sessions or its end, the session the owner
typed the run in SHALL be allowed to stop, but as "The run's session holding the train's claim stops
as a tick's does" says while it holds the live train claim; an item's session SHALL be judged as a
tick's session. A tick's session SHALL be refused once while it holds a live claim whose
drive has recorded no wait and no stage of it runs in the background; it SHALL be allowed otherwise,
while a stage agent or the review round of its claim runs in the background (its notice wakes the
session), after a drive that ended at a delegated gate, and on a repeat with nothing changed.

#### Scenario: The typed session after the task is installed
- **WHEN** the session the owner typed `/devkit roadmap 2` in tries to stop while `a`'s next stage is ready and the run file records the task
- **THEN** the stop is allowed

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

#### Scenario: The typed session after the run's end
- **WHEN** the run file records the run's end and the session the owner typed the run in tries to stop
- **THEN** the stop is allowed

#### Scenario: A tick that claimed nothing
- **WHEN** a tick's session found nothing to claim and tries to stop
- **THEN** the stop is allowed

#### Scenario: The same state a second time
- **WHEN** the stop is attempted again with nothing changed since the refusal
- **THEN** the stop is allowed

### Requirement: In a roadmap run a hand-off names its change
In a run whose file records no task, and either no item session or the run's end, the session SHALL
hand work only with a prompt that starts with the loop's brief naming an open change of the roadmap,
and only to a role or helper of that change's script under the rules of a change run, an allowed
hand-off marking that stage under way. In a run whose file records its task, or its item sessions and
no end, the typed session SHALL hand nothing, and a tick's session or an item's session SHALL hand
only a role of its claimed change's script, or the read-only researcher of the check before its
opening, with the brief naming that change; a tick's session or an item's session with no live claim
SHALL hand nothing.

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

#### Scenario: The grill's triage when every change has its own session
- **WHEN** the run file records its task and the typed session hands `devkit-core:requirements-triage` the brief of open change `a`'s requirements
- **THEN** the hand-off is refused, because the triage runs in `a`'s helper

#### Scenario: The triage with no brief, or for a change not open
- **WHEN** in a run file with no task and no item session the session hands `devkit-core:requirements-triage` a prompt that names no change, or names a change that is not open on the roadmap
- **THEN** the hand-off is refused

#### Scenario: The triage for a change on an older flow
- **WHEN** in a run file with no task and no item session the session hands `devkit-core:requirements-triage` the brief of open change `a`, whose `.openspec.yaml` records no flow version or version 1, with flow 2 installed
- **THEN** the hand-off is refused, because the flow `a` follows does not list the triage among its grill's helpers

#### Scenario: The typed session of a conducted run
- **WHEN** the run file records its task, or its item sessions and no end, and the typed session hands `devkit-core:change-planner` the brief of open change `a`
- **THEN** the hand-off is refused, the reason says the ticks drive each change, and nothing is marked under way

#### Scenario: A tick's stage hand-off
- **WHEN** a tick's session that claimed `a` hands `devkit-core:change-planner` the brief of `a`
- **THEN** the hand-off is allowed

#### Scenario: A tick's check before an opening
- **WHEN** a tick's session that claimed `a`, not yet opened, hands `devkit-core:codebase-researcher` the brief of `a`'s check
- **THEN** the hand-off is allowed

#### Scenario: A tick's hand-off for another change
- **WHEN** a tick's session that claimed `a` hands a role the brief of `b`
- **THEN** the hand-off is refused, naming `a` as the tick's claimed change

#### Scenario: A tick's session with no claim
- **WHEN** a tick's session that claimed nothing hands any role the brief of `a`
- **THEN** the hand-off is refused
