<!-- devkit-stage specs result=passed attempt=1 commit=17cae069959ca6a34d121ef62f3cb78817a7b728 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: Siblings on the same file get an order with their approval
When a plan is approved while another queued change's plan names one of the same files, functions,
spec requirements, test files or message keys, the approval SHALL record an order between them, or
the rule "the second to reach its pull request merges the base first". The order SHALL be the
owner's, never one taken from the run's overlap map.

#### Scenario: Two plans on one file
- **WHEN** `a`'s plan and `b`'s approved plan both name `plugins/openspec/hooks/guard.mjs`, and `a`'s plan is approved
- **THEN** `a`'s `approval.md` names `b`, the shared file and the order

#### Scenario: No shared file
- **WHEN** no other queued plan names a file of `a`'s plan
- **THEN** `a`'s approval names no sibling

#### Scenario: Two plans on one requirement in different files
- **WHEN** `a`'s spec delta and `b`'s both modify the requirement "A tick claims at most one item" of `roadmap-conductor`, their tasks name no common file, and `a`'s plan is approved
- **THEN** `a`'s `approval.md` names `b`, that requirement as the first shared item and the order

#### Scenario: The overlap map sets no order
- **WHEN** the run file holds an overlap entry for `a` and `b` whose map proposes `b first`, and the owner gave no order when approving `a`'s plan
- **THEN** `a`'s `approval.md` states the order "the second to reach its pull request merges the base first"

## ADDED Requirements

### Requirement: Changes that share an edit form one overlap group
Once a queued change's `tasks.md` is written, its plan's functions, spec requirements, test files
and message keys SHALL be read by the one reader the siblings line also uses. Two or more queued
changes joined by shared entries of those four sets, directly or through a chain, SHALL form one
group. A change that shares none of them SHALL be in no group, and a shared path alone SHALL form no
group.

#### Scenario: Two plans on one function
- **WHEN** `a`'s and `b`'s tasks both name `plugins/openspec/hooks/train-loop.mjs#trainCheck`
- **THEN** the overlap check gives one group of `a` and `b`, naming that function as shared

#### Scenario: Nothing shared
- **WHEN** `a`, `b` and `c` share no function, requirement, test file or message key
- **THEN** the overlap check gives no group

#### Scenario: Two separate groups
- **WHEN** `a` and `b` share a test file, `c` and `d` share a message key, and neither pair shares anything with the other
- **THEN** the overlap check gives two groups, `a` with `b` and `c` with `d`

#### Scenario: A chain
- **WHEN** `a` and `b` share a function and `b` and `c` share a requirement
- **THEN** `a`, `b` and `c` form one group

#### Scenario: A plan not written yet
- **WHEN** `b` names the same function as `a` in a draft but has no `tasks.md`
- **THEN** `b` is in no group

### Requirement: One read-only mediator per overlapping group
A tick's session SHALL start exactly one mediator for a group of the change it holds when the group
has no recorded map or a member's plan changed since the map was recorded, and none otherwise. The
mediator SHALL run on `haiku`, hold no tool that writes, edits or runs commands, and dispatch no
agent. A change in no group SHALL get no mediator.

#### Scenario: Two overlapping changes
- **WHEN** `a` and `b` share a function, `a`'s drive starts, and the run file holds no map for them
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

### Requirement: The overlap map is kept in the run file, one entry per group
The mediator's map SHALL be written into the run file of the roadmap only through the run's command,
under the run file's lock, one entry per group. When a member's plan changes, the next mediator SHALL
be given the recorded map and report what moved, and its map SHALL replace the entry. A member that
merged or was archived SHALL leave its group, and the entry of a group left with fewer than two
members SHALL be removed.

#### Scenario: The map is recorded
- **WHEN** the mediator of the group of `a` and `b` returns its map and the tick's session records it
- **THEN** the run file holds one overlap entry for `a` and `b` with that map

#### Scenario: A sibling's plan changes
- **WHEN** `b`'s tasks name a new shared function after the map was recorded, and `a`'s next drive starts
- **THEN** one mediator is started with the recorded map and the names of the members whose plan moved, and the entry holds its new map once recorded

#### Scenario: A sibling merges
- **WHEN** `b`'s pull request merged and `a`'s next drive starts, `a` and `b` being the only members
- **THEN** the run file holds no overlap entry for them and no mediator is started

#### Scenario: A map for a group that does not exist
- **WHEN** the tick's session records a map for a group key that is not a current group of the change it names
- **THEN** the command exits 3 and the run file is unchanged

### Requirement: The mediator's proposal decides nothing
No plan approval, retro answer, request answer, delegation or other gate file SHALL be written from
the mediator's proposal, and the mediator SHALL write no file. Its proposal SHALL go to the tick's
session only; the planner and the owner's approval decide what a plan takes from it.

#### Scenario: The mediator tries a gate file
- **WHEN** the mediator, as a subagent, writes `openspec/changes/a/approval.md` or a request's answer file
- **THEN** the write is refused

#### Scenario: A recorded map and a delegated approval
- **WHEN** the run file holds a map proposing `b first` and the tick's sweep records `a`'s delegated plan approval
- **THEN** the recorded words are the standing answer's, and the siblings line's order is the default rule

### Requirement: A mediator's failure blocks no change
A mediator that returns no usable proposal SHALL leave its group's entry as it was, the next drive of
a member SHALL start it again, and the drive that started it SHALL go on to its next step.

#### Scenario: A mediator that returns nothing usable
- **WHEN** the mediator of the group of `a` and `b` ends without its outcome line
- **THEN** no entry is written or changed, `a`'s drive goes on with `helper-next`, and `b`'s next drive starts a mediator again
