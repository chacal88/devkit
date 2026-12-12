<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: A change run is known from the typed command and the loop's line
A session SHALL be in a run of a change when the newest slash command typed in it is `/devkit
change` (bare or plugin-scoped) and a line `devkit-run: <id>` printed by the loop follows it; the
change of the run SHALL be the newest such id.

#### Scenario: No run
- **WHEN** the session's record holds no typed `/devkit change`, or holds one with no `devkit-run:` line after it
- **THEN** the session is in no run and no lock of this capability refuses anything

#### Scenario: Another command typed after the run
- **WHEN** a slash command other than `/devkit` was typed after the newest `/devkit change`
- **THEN** the session is in no run

#### Scenario: The run's change
- **WHEN** two `devkit-run:` lines follow the newest `/devkit change`
- **THEN** the run's change is the id of the later line

#### Scenario: The tick's prompt
- **WHEN** the scheduled task of a roadmap run fires, its first message holding the `<scheduled-task>` tag around the line `devkit-roadmap-tick: <root>`, with or without the scheduler's header before the tag
- **THEN** the session is in no run of a change, and is in the roadmap run once the tick's `devkit-roadmap:` line follows

### Requirement: A started session's task counts as a command typed in it
The task another session started this session with, in the host's form of a started session, SHALL
count as a command typed in it, whatever lines follow its first line and whatever notes of the host
come before that form.

#### Scenario: A session started by another session
- **WHEN** a session's first message is the host's form of a session started by another session, with a background block and then the task `/devkit-openspec:devkit change a`, and a `devkit-run: a` line follows it
- **THEN** the session is in a run of `a`, and its product edits and its hand-offs follow the rules of a change run

#### Scenario: A started task after a note of the host
- **WHEN** the session's first message begins with a note of the host (a `<system-reminder>` block), then the started form with the task `/devkit-openspec:devkit change a`, and a `devkit-run: a` line follows the message
- **THEN** the session is in a run of `a`

#### Scenario: Words before the started form
- **WHEN** the session's first message begins with any other line before the started form
- **THEN** that message is not read as the started form

#### Scenario: A command named inside a message
- **WHEN** a message the owner typed holds `/devkit change a` on a line other than its first, and is not the host's form of a started session
- **THEN** that message is not a typed command

#### Scenario: A started task with a start line
- **WHEN** the task is `/devkit-openspec:devkit change a` followed by a line of its own, and a `devkit-run: a` line follows the message
- **THEN** the session is in a run of `a`

#### Scenario: The periodic check's prompt
- **WHEN** a scheduled task fires in a session with a prompt whose first line is no slash command
- **THEN** the prompt is no typed command

### Requirement: A change run's last recorded action is an end only when the end names its change
The run's last recorded action SHALL be an end while the newest `devkit-run:` or `devkit-end:` line
after the run's typed command is an end line that names the run's change; an end line that names
another change SHALL be read as if it were absent. Nothing else SHALL be remembered.

#### Scenario: The run's last recorded action is an end
- **WHEN** the newest line after the newest `/devkit change` is `devkit-end: <id> blocked`, printed after the `devkit-run: <id>` line of the same output or by the session's own declaration of an end
- **THEN** the session is still in a run of that change, and its last recorded action is an end

#### Scenario: A new action after an end
- **WHEN** a `devkit-run:` line follows the newest `devkit-end:` line
- **THEN** the run's last recorded action is not an end

#### Scenario: The other locks after an end
- **WHEN** the run's last recorded action is an end and the session edits `src/a.ts` of a short-script change or hands work to a general-purpose agent
- **THEN** the edit and the hand-off are refused as in any run: only the stop lock reads the end

#### Scenario: An end naming another change
- **WHEN** the run's change is `feat`, the newest line after the newest `/devkit change` is `devkit-end: other blocked` after the newest `devkit-run: feat`, and a stage of `feat` is ready
- **THEN** the run's last recorded action is not an end, and the stop is refused once, naming that stage

#### Scenario: An end naming the run's change
- **WHEN** the run's change is `feat`, its record ends with `devkit-end: feat waiting-for-owner` after the newest `devkit-run: feat`, and a stage of `feat` is ready
- **THEN** the run's last recorded action is an end, and the stop is allowed at the first attempt

#### Scenario: The owner's pause declared
- **WHEN** the session ended its turn after `change-loop.mjs reply waiting-pause --param id=feat` printed `devkit-end: feat waiting-for-owner`, while a stage of `feat` is ready
- **THEN** the stop is allowed at the first attempt

#### Scenario: A decision outside the gates declared
- **WHEN** the session ended its turn after `change-loop.mjs reply waiting-owner-decision --param id=feat --param decision="the dependency upgrade"` printed `devkit-end: feat waiting-for-owner`, while a stage of `feat` is ready
- **THEN** the stop is allowed at the first attempt

#### Scenario: The same turn without the declared end
- **WHEN** the session tries to stop with neither declared end in its record and a stage of `feat` ready
- **THEN** the stop is refused once, naming that stage

### Requirement: A roadmap run is known from the typed roadmap command and the loop's line
A session SHALL be in a roadmap run when the newest slash command typed in it, a typed `/devkit
status` aside, is `/devkit roadmap` (bare or plugin-scoped, with any argument, `tick` included) and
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

### Requirement: The first message of the run's scheduled task counts as a typed tick
A first message that the run's scheduled task started (a `<scheduled-task>` tag of the run's task
holding the line `devkit-roadmap-tick: <root>` for the session's own project, with or without the
scheduler's header line before the tag) SHALL count as a typed `/devkit roadmap tick`.

#### Scenario: A tick's session
- **WHEN** the session's first message is the scheduler's firing of the run's task, its tag holding `devkit-roadmap-tick: <root>` for this project, and a `devkit-roadmap: 2` line follows it
- **THEN** the session is in the roadmap run

#### Scenario: A real firing's first message
- **WHEN** the session's first message starts with the `<scheduled-task>` tag of the run's task for this project, with no scheduler's header line, and a `devkit-roadmap: 1` line follows it
- **THEN** the session is in the roadmap run, and its stop, hand-off and stage agents' stops are judged by the roadmap locks

#### Scenario: A tick's session on a named roadmap's run
- **WHEN** the session's first message is the scheduler's firing of the run's task for this project, and the tick's `devkit-roadmap: alpha 1` line follows it
- **THEN** the session is in `alpha`'s run, and its locks read `alpha`'s run file

#### Scenario: The words typed later
- **WHEN** the owner types the line `devkit-roadmap-tick: <root>` in a later message of a session
- **THEN** that message does not make the session a tick's

### Requirement: A tick's tag and project are the run's own
For a first message of the run's scheduled task, the tag SHALL be the run's task's when its name is
the project's task id or that id followed by `-<n>`, `<n>` a whole number of one to four digits with
no leading zero, and the project SHALL be the session's own when the hook's working directory is in
its root or in a linked worktree of the same repository.

#### Scenario: Another scheduled task, or another project
- **WHEN** the session's first message is the scheduler's firing of a task of another name, or its line names another project's root
- **THEN** the session is in no roadmap run

#### Scenario: A tick's session working in its change's worktree
- **WHEN** the session's first message is the scheduler's firing of the run's task for this project, the tick's `devkit-roadmap: 1` line follows it, and the session's stop comes from the claimed change's linked worktree of the project while its claim is live
- **THEN** the session is in the roadmap run, and its stop is refused once as it is from the project's root

#### Scenario: A linked worktree of another project
- **WHEN** the session's first message is the scheduler's firing of a task for one project, and the hook's working directory is a linked worktree of another repository
- **THEN** the session is in no roadmap run

#### Scenario: The task's id with the app's suffix
- **WHEN** the session's first message is the scheduler's firing of a task named the project's task id followed by `-2`, its line naming this project, and a `devkit-roadmap: 1` line follows it
- **THEN** the session is in the roadmap run

### Requirement: A first message of text blocks is read for the tag as their joined text
A first message whose content is a list of text blocks SHALL be read for the tag as their joined
text, and never as a typed command.

#### Scenario: A first message as a list of text blocks
- **WHEN** the session's first message is a list of text blocks whose joined text is the scheduler's firing of the run's task for this project, and a `devkit-roadmap: 1` line follows it
- **THEN** the session is in the roadmap run

### Requirement: A typed status command neither starts nor ends a run
A typed `/devkit status` SHALL neither start nor end a roadmap run. The run of `/devkit change`
SHALL be read as before.

#### Scenario: The status command during a roadmap run
- **WHEN** `/devkit status` is typed after `/devkit roadmap 2` and its `devkit-roadmap: 2` line
- **THEN** the session is still in the roadmap run

#### Scenario: A change run is unchanged
- **WHEN** `/devkit status` is typed after `/devkit change x` and its `devkit-run: x` line
- **THEN** the session is in no change run, as before this change

### Requirement: The roadmap coordinator does not stop while a run's work is ready
In a roadmap run whose file records no scheduled task, no item session and no end, when the session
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

### Requirement: A conducted roadmap run's stop is judged by its sessions' rules
A roadmap run whose file records its task, its item sessions or its end SHALL be judged as "The
typed session of a conducted run may stop" and "A tick's session does not stop while its claim's
drive has no wait" say.

#### Scenario: A run whose file records its task, its item sessions or its end
- **WHEN** a session of a roadmap run whose file records its task, its item sessions or its end tries to end its turn
- **THEN** the stop is judged as "The typed session of a conducted run may stop" and "A tick's session does not stop while its claim's drive has no wait" say

### Requirement: In a typed roadmap run a hand-off names an open change and goes to its script's roles
In a run whose file records no task, and either no item session or the run's end, the session SHALL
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

### Requirement: In a conducted roadmap run only a claiming session hands work, for its claimed change
In a run whose file records its task, or its item sessions and no end, the typed session SHALL hand
nothing, and a tick's session or an item's session SHALL hand only a role of its claimed change's
script, or the read-only researcher of the check before its opening, with the brief naming that
change; a tick's session or an item's session with no live claim SHALL hand nothing.

#### Scenario: The grill's triage when every change has its own session
- **WHEN** the run file records its task and the typed session hands `devkit-core:requirements-triage` the brief of open change `a`'s requirements
- **THEN** the hand-off is refused, because the triage runs in `a`'s helper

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

### Requirement: The typed session of a conducted run may stop
In a run whose file records its scheduled task, its item sessions or its end, the session the owner
typed the run in SHALL be allowed to stop, but as "The run's session holding the train's claim stops
as a tick's does" says while it holds the live train claim; an item's session SHALL be judged as a
tick's session.

#### Scenario: The typed session after the task is installed
- **WHEN** the session the owner typed `/devkit roadmap 2` in tries to stop while `a`'s next stage is ready and the run file records the task
- **THEN** the stop is allowed

#### Scenario: The typed session after the run's end
- **WHEN** the run file records the run's end and the session the owner typed the run in tries to stop
- **THEN** the stop is allowed

### Requirement: A tick's session does not stop while its claim's drive has no wait
In a run whose file records its scheduled task, its item sessions or its end, a tick's session SHALL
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

## MODIFIED Requirements

### Requirement: The run's session holding the train's claim stops as a tick's does
In a run whose file records its scheduled task, its item sessions or its end, the session the owner
typed the run in SHALL be allowed to stop, except while the run is not stopping and the session holds
the live train claim with no train wait recorded and no train work in the background: then the stop
SHALL be refused once, and allowed on a repeat with nothing changed. A run whose file records none of
the three is judged as "The roadmap coordinator does not stop while a run's work is ready" says.

#### Scenario: The typed session with no train claim
- **WHEN** the run's session tries to stop while `a` is ready for its order
- **THEN** the stop is allowed, and no stop is refused for a change to start, as it would be in a run with no item session

#### Scenario: The typed session holding the train
- **WHEN** the run's session holds the live train claim, no train wait is recorded, nothing runs in the background, and it tries to stop
- **THEN** the stop is refused once, naming the train loop's next call and the call that records the train's end

#### Scenario: The stopping run's typed session holding the train
- **WHEN** the run is stopping (its run word is `stop`) and the typed run's session holds the live train claim and tries to stop
- **THEN** the stop is allowed: the stop wins over the train claim, as it already does on the base (`roadmap-loop.mjs`, `if (current.stopping && !isDriver) return allow('stopping')`), and no behaviour changes

## REMOVED Requirements

### Requirement: A run is known from the session's own record
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A change run is known from the typed command and the loop's line", "A started session's task counts as a command typed in it", "A change run's last recorded action is an end only when the end names its change"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: A roadmap run is known from the session's own record
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A roadmap run is known from the typed roadmap command and the loop's line", "The first message of the run's scheduled task counts as a typed tick", "A tick's tag and project are the run's own", "A first message of text blocks is read for the tag as their joined text", "A typed status command neither starts nor ends a run"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The roadmap coordinator does not end its turn while work is ready
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The roadmap coordinator does not stop while a run's work is ready", "A conducted roadmap run's stop is judged by its sessions' rules"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: In a roadmap run a hand-off names its change
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "In a typed roadmap run a hand-off names an open change and goes to its script's roles", "In a conducted roadmap run only a claiming session hands work, for its claimed change"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: A conducted run's sessions stop as its ticks need
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The typed session of a conducted run may stop", "A tick's session does not stop while its claim's drive has no wait"; every scenario of this requirement is under exactly one of them, unchanged.
