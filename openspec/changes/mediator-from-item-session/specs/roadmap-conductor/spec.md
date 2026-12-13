<!-- devkit-stage specs result=passed attempt=1 commit=cece99eff39d27896df1f8b5f235737cf5e9d329 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: One read-only mediator per overlapping group
A driver's session (a tick's or an item's) SHALL start exactly one mediator for a group of the change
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
- **WHEN** a tick's session that holds `a`'s claim hands the mediator with the brief of `c`
- **THEN** the hand-off is refused, naming `a`

#### Scenario: The mediator from an item's session
- **WHEN** an item's session that holds `a`'s claim hands the mediator with `a`'s brief, and then with the brief of `b`
- **THEN** the first hand-off is allowed as the mediator's, with nothing marked under way, and the second is refused

### Requirement: The mediator's proposal decides nothing
No plan approval, retro answer, request answer, delegation or other gate file SHALL be written from
the mediator's proposal, and the mediator SHALL write no file. Its proposal SHALL go only to the
driver's session (a tick's or an item's) that started it; the planner and the owner's approval decide
what a plan takes from it.

#### Scenario: The mediator tries a gate file
- **WHEN** the mediator, as a subagent, writes `openspec/changes/a/approval.md` or a request's answer file
- **THEN** the write is refused

#### Scenario: A recorded map and a delegated approval
- **WHEN** the run's overlaps file holds a map proposing `b first` and the tick's sweep records `a`'s delegated plan approval
- **THEN** the recorded words are the standing answer's, and the siblings line's order is the default rule
