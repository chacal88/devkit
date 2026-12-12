# coordination-locks Specification

## Purpose
Holds a `/devkit change` run in the Claude driver: the session running it does not end its turn
while a stage is ready, a stage agent does not stop before delivering its stage file, and the session
writes no product code and hands work only to the roles of the change's script. No lock acts outside
a run, and none can trap a session.

## Requirements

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

### Requirement: The coordinator does not end its turn while a stage is ready
When the session in a run tries to end its turn while the loop's next action hands a stage to an
agent or is a session step, the stop SHALL be refused once with that stage named; it SHALL be allowed
in the four end states, whether the loop computes the end or the run's record holds one, during the
grill, while a background task runs, and on a repeat with nothing changed.

#### Scenario: A stage is ready
- **WHEN** the session in a run tries to stop, the run's last recorded action is not an end, and the next action is an agent hand-off or a session step whose progress key was not refused before
- **THEN** the stop is refused, the reason names the change, the stage and the command that gives the next action, and the key is recorded

#### Scenario: An end state
- **WHEN** the next action is an end (archived, waiting for the owner, waiting on GitHub or blocked)
- **THEN** the stop is allowed

#### Scenario: An end the session declared after a failed stage agent
- **WHEN** a stage agent returned a failure, the session declared the run blocked (its record ends with `devkit-end: <id> blocked`), and the next action computed now would hand that stage to its agent again
- **THEN** the stop is allowed at the first attempt

#### Scenario: An end the session declared after a red gate
- **WHEN** a phase gate ran red, the session declared the run blocked, and the next action computed now would be the same gate step
- **THEN** the stop is allowed at the first attempt

#### Scenario: A no-progress end
- **WHEN** the loop, called with the previous action's progress key, ended the run blocked because nothing changed (its output ends with `devkit-end: <id> blocked`), and the next action computed now with no previous key hands that stage to its agent
- **THEN** the stop is allowed at the first attempt

#### Scenario: The owner goes on after a declared end
- **WHEN** after a declared end the owner's next message leads the session to call the loop again, which prints `devkit-run: <id>` and a ready stage whose progress key was not refused before, and the session tries to stop
- **THEN** the stop is refused, naming that stage

#### Scenario: A change session waiting for a place
- **WHEN** a session whose first message is the started form of `/devkit-openspec:devkit change a` tries to stop, `a`'s implementation is ready, and every place of a roadmap run is taken
- **THEN** the stop is judged as in any change run: refused once, naming the implementation

#### Scenario: A change session with its place
- **WHEN** the same session tries to stop again with nothing changed
- **THEN** the stop is allowed

#### Scenario: The grill waits for the owner
- **WHEN** the next action is the grill
- **THEN** the stop is allowed

#### Scenario: A background task runs
- **WHEN** the stop's input lists a background task
- **THEN** the stop is allowed

#### Scenario: The same state a second time
- **WHEN** the stop is attempted again and the next action's progress key equals the one recorded at the refusal
- **THEN** the stop is allowed

#### Scenario: The owner interrupts
- **WHEN** the person interrupts the session's turn
- **THEN** no stop event reaches the lock and nothing is refused

### Requirement: A stage agent does not stop before its stage file is delivered
When a subagent whose role is the role of the stage the checker names next tries to stop while that
stage's file is missing, or its header still says pending or is not a valid header for the stage, the
stop SHALL be refused once with the file named.

#### Scenario: The stage file is missing
- **WHEN** the planner's agent tries to stop in a run and the next stage is the proposal with no `proposal.md`
- **THEN** the stop is refused and the reason names `proposal.md`

#### Scenario: The stage file is pending
- **WHEN** the readiness reviewer's agent tries to stop and `readiness.md` says `result=pending` or has no valid stage header
- **THEN** the stop is refused and the reason names `readiness.md`

#### Scenario: The same state a second time
- **WHEN** that agent tries to stop again with nothing changed since the refusal
- **THEN** the stop is allowed

#### Scenario: The stage is delivered
- **WHEN** the agent's stage file has a passed, failed or not-applicable header, so the checker's next stage belongs to another role
- **THEN** the stop is allowed

#### Scenario: An agent that has no stage file
- **WHEN** a reviewer, a helper, the implementer or the commit-and-pr agent stops
- **THEN** the stop is allowed

#### Scenario: Outside a run
- **WHEN** a stage agent stops in a session that is in no run
- **THEN** the stop is allowed

#### Scenario: A stage agent of a change in its own worktree
- **WHEN** the change lives in its own worktree, the session runs from the main checkout (the stop's working directory is the main checkout, which has no folder for the change), and the planner's agent tries to stop while the worktree has no `proposal.md`
- **THEN** the stop is refused and the reason names `proposal.md`

### Requirement: The coordinator writes no product code in a run
In a run, an edit or a shell write by the session itself to a file outside `openspec/` and `.claude/`
SHALL be refused with the reason, on both scripts. Planning files, the approval record and every
subagent's writes SHALL follow the existing rules, and so SHALL everything outside a run.

#### Scenario: A product edit by the session
- **WHEN** the session in a run of a short-script change edits `src/a.ts`, by an edit tool or a shell redirect
- **THEN** the edit is refused and the reason says the implementation is handed to the implementer by the loop

#### Scenario: A planning file
- **WHEN** the session in a run edits the change's `tasks.md` or writes `approval.md`
- **THEN** the existing rules decide, as outside a run

#### Scenario: Outside a run
- **WHEN** the session edits `src/a.ts` of a short-script change in a session with no run
- **THEN** the edit is allowed, as today

#### Scenario: A subagent's edit
- **WHEN** the implementer's agent edits product code during a run
- **THEN** the existing rules decide, as outside a run

### Requirement: The coordinator hands work only to the script's roles
In a run, the session SHALL hand work only to a role or a helper of a stage of the change's script,
named with no prefix or with the prefix of the devkit pack that ships that role's agent; any other
hand-off, one with no agent type included, SHALL be refused with the reason listing the roles it may
use. Outside a run every hand-off SHALL be allowed, as today.

#### Scenario: A role of the script
- **WHEN** the session in a run hands work to `devkit-core:change-planner`, a reviewer of `devkit-core`, `devkit-openspec:openspec-validator` or another role or helper of the change's script under the prefix of the pack that ships it
- **THEN** the hand-off is allowed

#### Scenario: A project's own agent named like a role
- **WHEN** the session in a run hands work to `change-planner` with no prefix
- **THEN** the hand-off is allowed

#### Scenario: Another agent
- **WHEN** the session in a run hands work to a general-purpose agent, the explore agent or an agent of another plugin whose name is not a role
- **THEN** the hand-off is refused and the reason names the script and its roles

#### Scenario: Another plugin's agent named like a role
- **WHEN** the session in a run hands work to `other-plugin:change-planner`, or to a devkit pack's prefix that does not ship that role, such as `devkit-openspec:change-planner`
- **THEN** the hand-off is refused and the reason names the script and its roles

#### Scenario: A hand-off with no agent type
- **WHEN** the session in a run calls the agent tool with no agent type, or with an empty one
- **THEN** the hand-off is refused and the reason says an agent type of the script's roles is needed and lists them

#### Scenario: A hand-off from the main checkout to a change in its own worktree
- **WHEN** the change lives in its own worktree, the session runs from the main checkout, and the session hands work to `devkit-core:change-planner` and then to a general-purpose agent
- **THEN** the first hand-off is allowed and the second is refused, the roles being read from the script of the change in its worktree

#### Scenario: Outside a run
- **WHEN** the session hands work to any agent, with or without an agent type and whatever its prefix, in a session with no run
- **THEN** the hand-off is allowed

#### Scenario: A subagent's own hand-off
- **WHEN** a subagent hands work to another agent during a run
- **THEN** the hand-off is allowed

### Requirement: Lock decisions can be recorded
When the session was started with `DEVKIT_HOOK_LOG` naming a file, each decision of the two stop locks,
of the hand-off lock and of the tick's prompt hook SHALL be appended to it as one JSON line; without it
nothing SHALL be written.

#### Scenario: A recorded refusal
- **WHEN** `DEVKIT_HOOK_LOG` names a file and the coordinator's stop is refused
- **THEN** the file gains one line with the mode, the session, the change, the decision and its reason

#### Scenario: A recorded entry
- **WHEN** `DEVKIT_HOOK_LOG` names a file and a session calls a skill
- **THEN** no line is written for the call, because no lock decides it

#### Scenario: A recorded tick
- **WHEN** `DEVKIT_HOOK_LOG` names a file and the tick's prompt hook blocks an empty tick
- **THEN** the file gains one line with the mode `prompt`, the session, the decision and its reason

#### Scenario: No log asked
- **WHEN** `DEVKIT_HOOK_LOG` is not set
- **THEN** no lock writes any file other than its refusal record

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

### Requirement: A stage agent of a roadmap change delivers before it stops
In a roadmap run, a stage agent's stop SHALL be judged against its own change, found from its
prompt, else from the stage under way for its role when only one is; a stage agent whose change
cannot be found SHALL be allowed to stop. A stop that is allowed SHALL clear that stage as under way.

#### Scenario: Two planners of two changes
- **WHEN** the planners of `a` and `b` run at once, `a`'s proposal is written and `b`'s is missing, and `b`'s planner tries to stop
- **THEN** the stop is refused naming `b`'s missing file, and `a`'s planner is allowed to stop

#### Scenario: The same state a second time
- **WHEN** `b`'s planner tries to stop again with nothing changed
- **THEN** the stop is allowed and `b`'s stage is no longer under way

#### Scenario: An agent whose change cannot be found
- **WHEN** a stage agent's prompt names no change and two stages of its role are under way
- **THEN** the stop is allowed

### Requirement: The session writes no product code in a roadmap run
In a roadmap run, an edit or a shell write by the session itself to a file outside `openspec/` and
`.claude/` SHALL be refused, whatever the script of the changes; planning files, the approval record
and every subagent's writes SHALL follow the existing rules.

#### Scenario: A product edit by the session
- **WHEN** the session in a roadmap run edits `src/a.ts`, by an edit tool or a shell redirect
- **THEN** the edit is refused and the reason says the implementation is handed to the implementer by the loop

#### Scenario: A planning file
- **WHEN** the session in a roadmap run writes a change's `approval.md` or the draft roadmap
- **THEN** the existing rules decide, as outside a run

### Requirement: The hand-off lock answers within the hook's time when the bookkeeping is busy
In a roadmap run, the hand-off lock SHALL stop waiting for the run's bookkeeping before half of the
host's time limit for that hook has passed. It SHALL then let the hand-off through, as every lock
does when it cannot record, and the decision log SHALL name the busy bookkeeping as its reason.

#### Scenario: A hand-off while another call holds the bookkeeping
- **WHEN** the session hands a stage of an open change while another call holds the run's bookkeeping, and the log is asked for
- **THEN** the hook answers before its time limit, the hand-off goes through, the stage is not marked as under way, and the log's line names the busy bookkeeping

#### Scenario: The wait stays below the hook's time limit
- **WHEN** the host's time limit for the hand-off hook is read from the pack's hook settings
- **THEN** the longest wait for the bookkeeping is at most half of it

### Requirement: A project run holds no lock of a change run
A typed `/devkit project` (bare or plugin-scoped, with any argument) SHALL end a change run and a
roadmap run for every lock of this capability, and no lock of this capability SHALL refuse anything
while the newest typed slash command is `/devkit project`: the session writes the phase documents
itself.

#### Scenario: The session writes a phase document
- **WHEN** the newest typed slash command is `/devkit project billing` and the session writes `docs/design/billing/1-business-vision.md`
- **THEN** no lock of this capability refuses the write

#### Scenario: A change run followed by the project command
- **WHEN** `/devkit change` ran with a `devkit-run: <id>` line and `/devkit project billing` was typed after it
- **THEN** the session is in no change run, its stop is not refused for that change, and a hand-off to any agent is not refused by the hand-off lock

#### Scenario: A roadmap run followed by the project command
- **WHEN** a roadmap run printed `devkit-roadmap: 2` and `/devkit project billing` was typed after it
- **THEN** the session is in no roadmap run

### Requirement: The test branch never enters a task branch
In an opted-in project whose model is `two-prs`, a Bash command SHALL be refused when one of its
`git merge`, `git rebase` or `git pull` runs on a branch other than the test branch or a branch named
`<name>-<test_branch>` and would bring the test branch in. The reason SHALL name the support branch
`<branch>-<test_branch>` as the way out. Every other command, and every other project, SHALL be
allowed as before.

#### Scenario: Merging the test branch into the task branch
- **WHEN** the checkout is on `feat` and the command is `git merge origin/develop`
- **THEN** the command is refused and the reason names `feat-develop`

#### Scenario: Rebasing onto it
- **WHEN** the checkout is on `feat` and the command is `git rebase develop` or `git rebase --onto develop main`
- **THEN** the command is refused

#### Scenario: Pulling it
- **WHEN** the checkout is on `feat` and the command is `git pull origin develop`, or `git pull` with `origin/develop` as the branch's upstream
- **THEN** the command is refused

#### Scenario: On the support branch
- **WHEN** the command is `git -C <support worktree> merge origin/develop` and that worktree is on `feat-develop`
- **THEN** the command is allowed

#### Scenario: Names that only look alike
- **WHEN** the checkout is on `feat` and the command is `git merge develop-tools`, `git merge feature/develop` with no remote named `feature`, or `git log develop`
- **THEN** the command is allowed

#### Scenario: Another model
- **WHEN** the project's model is `trunk-auto`, or names none, and the command is `git merge origin/develop`
- **THEN** the command is allowed

#### Scenario: A configuration that cannot be read
- **WHEN** the project's `devkit:` block cannot be read or its delivery settings are invalid
- **THEN** the command is allowed

### Requirement: The roles of a run are those of the flow the change follows
In a run, the roles and helpers the session may hand work to, and the stage files a stage agent must
deliver before it stops, SHALL be those of the flow version the change follows, not of the installed
flow when it differs.

#### Scenario: A role of a stage removed later
- **WHEN** a change records flow version 1, the installed version 2 has no readiness stage, and the session in a run hands work to `devkit-core:plan-readiness-reviewer`
- **THEN** the hand-off is allowed

#### Scenario: A role of a stage the change's flow lacks
- **WHEN** a change records flow version 2, which has no readiness stage, and the session in a run hands work to `devkit-core:plan-readiness-reviewer`
- **THEN** the hand-off is refused

#### Scenario: A change on the installed flow
- **WHEN** a change follows the installed flow version and the session in a run hands work to a role of that flow
- **THEN** the hand-off is allowed, as before this change

### Requirement: No lock reaches another machine
No lock SHALL reach another machine over SSH. The roadmap stop lock SHALL judge with every listed
machine counted as not answering, and the locks of a change run SHALL judge the place of a change from
this clone and `origin` alone. A machine that cannot be reached SHALL never make a lock refuse, and a
lock that cannot read `origin` SHALL let the action through.

#### Scenario: The stop lock with a listed machine
- **WHEN** in a roadmap run with the machines setting listing `avel`, the session tries to end its turn and the only work a decision could give is to open a change for `avel`
- **THEN** the stop is allowed, and no SSH command is run by the hook

#### Scenario: The stop lock of a change waiting for a place
- **WHEN** in a `/devkit change` run the change's next action is the blocked end waiting for a place
- **THEN** the stop is allowed

#### Scenario: GitHub cannot be read by a lock
- **WHEN** the stop lock of a roadmap run cannot list the branches on `origin`
- **THEN** it judges as if no line were open on another machine, and lets the stop through when that judgment cannot be made

#### Scenario: Reading the claims stays within a lock's time
- **WHEN** a lock reads which changes are open on other machines in a clone whose view of `origin` is out of date for many branches
- **THEN** it skips the default branch, asks GitHub about at most 4 branches with at most 8 calls, starts no call after 10 seconds, and counts a branch it did not read as holding no place

### Requirement: A typed train request leaves a roadmap run as it is
In the session of a roadmap run, a typed `/devkit train` (bare or plugin-scoped) SHALL neither start
nor end the roadmap run for any lock of this capability, as a typed `/devkit status` does not. It SHALL
end a `/devkit change` run, as any other typed slash command does.

#### Scenario: The owner departs the train during a roadmap run
- **WHEN** the newest typed slash commands of the session are `/devkit roadmap 3`, its `devkit-roadmap: 3` line, then `/devkit train`
- **THEN** the session is still in the roadmap run, and its stop lock and hand-off lock act as they did before `/devkit train` was typed

#### Scenario: During a change run
- **WHEN** the newest typed slash commands of the session are `/devkit change alpha`, its `devkit-run: alpha` line, then `/devkit train`
- **THEN** the session is no longer in the change run of `alpha`

### Requirement: In a CompozyOS session no tool writes the plan approval
In a session CompozyOS started for an agent, a write of any change's `approval.md` by an edit tool
or a shell command SHALL be refused, whether or not a subagent acts, with a reason saying that on the
CompozyOS driver the kit's record step writes it from the owner's answer. Outside CompozyOS the rule
of the Claude driver SHALL hold unchanged.

#### Scenario: A CompozyOS agent session writes the approval
- **WHEN** a session started by CompozyOS, with no subagent acting, writes `openspec/changes/feat/approval.md` with the edit tool or through a shell redirect
- **THEN** the write is refused and the reason names the kit's record step

#### Scenario: A subagent inside a CompozyOS session
- **WHEN** a subagent of a session started by CompozyOS writes that file
- **THEN** the write is refused, as it is for any subagent

#### Scenario: The owner's session in Claude Code
- **WHEN** a Claude Code session that CompozyOS did not start writes that file from the owner's message
- **THEN** the write is allowed, as before

#### Scenario: The kit's record step
- **WHEN** the kit's record step writes `approval.md` from the owner's answer
- **THEN** the file is written, because the step is a script the hooks do not judge

### Requirement: The locks of a roadmap run judge only the session's roadmap
The stop, hand-off and subagent locks of a roadmap run SHALL read the bookkeeping, the lines and the open
changes of the roadmap and round the session's run names, and no other. A run of one roadmap SHALL never
hold the session of another roadmap's run.

#### Scenario: A named run with work ready
- **WHEN** a session runs `alpha` and ends its turn while a change of `alpha` has a stage ready that is not under way
- **THEN** the stop is refused once naming that change, and the command it names carries the roadmap `alpha`

#### Scenario: Another roadmap's work does not hold the session
- **WHEN** a session runs the default roadmap, nothing of the default roadmap is ready, and a change of `alpha` has a stage ready
- **THEN** the stop is let through

#### Scenario: A round run
- **WHEN** a session runs `alpha round 2` and ends its turn while only a line of round 3 of `alpha` could start
- **THEN** the stop is let through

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

### Requirement: A tick's session holding the train's claim stops as a change's claim does
A tick's session SHALL be refused once while it holds the live train claim with no wait of the
train recorded and nothing of the train running in the background, and allowed on a repeat with
nothing changed.

#### Scenario: A train claim with no end
- **WHEN** a tick's session holds the live train claim, the train's wait is not recorded, nothing of the train runs in the background, and the session tries to stop
- **THEN** the stop is refused once, naming the train loop's next call and the call that records the train's end and releases its claim

### Requirement: A lock never traps a session
Every lock of this capability SHALL allow the action when it cannot read the session's record, the
checkers, git or GitHub, in a project that has not opted in to devkit, and when the session was
started with `DEVKIT_BYPASS=1`.

#### Scenario: An error while deciding
- **WHEN** the checker fails or the session's record cannot be read while a lock decides
- **THEN** the action is allowed

#### Scenario: A project that has not opted in
- **WHEN** the project's schema is not `devkit` or `devkit-lite`
- **THEN** no lock of this capability refuses anything

#### Scenario: Bypass
- **WHEN** the session was started with `DEVKIT_BYPASS=1`
- **THEN** no lock of this capability refuses anything

#### Scenario: A skill call
- **WHEN** any session calls any skill
- **THEN** no lock of this capability refuses the call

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
the three is judged as "The roadmap coordinator does not stop while a run's work is ready" says.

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
