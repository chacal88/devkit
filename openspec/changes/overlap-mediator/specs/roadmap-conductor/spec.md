<!-- devkit-stage specs result=passed attempt=2 commit=28c52862961a89b589aa290026ca4147105ac1c2 -->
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
- **WHEN** the run's overlaps file holds an entry for `a` and `b` whose map proposes `b first`, and the owner gave no order when approving `a`'s plan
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

### Requirement: The overlap map is kept in a file beside the run file, one entry per group
The mediator's map SHALL be written into the run's overlaps file (`roadmap-overlaps.json`, or
`roadmap-overlaps-<name>.json`, beside the run file) only through the run's command, under its own
lock, one entry per group. The run file SHALL hold no overlap field. When a member's plan changes,
the next mediator SHALL be given the recorded map; a member that merged or was archived SHALL leave
its group.

#### Scenario: The map is recorded
- **WHEN** the mediator of the group of `a` and `b` returns its map and the tick's session records it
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
- **WHEN** the tick's session records a map for a group key that is not a current group of the change it names
- **THEN** the command exits 3 and the overlaps file and the run file are unchanged

### Requirement: A superseded overlap entry is kept until its group's new map is recorded
An entry of the overlaps file whose key is no current group SHALL be kept while a current group with
no entry of its own holds two or more of its members, and given to that group's mediator as the prior
map. It SHALL be removed when that group's map is recorded, or when no such group remains.

#### Scenario: A group changes and its mediator fails
- **WHEN** the map of `a` and `b` is recorded, `c`'s tasks then name the shared function, and the mediator of the new group of `a`, `b` and `c` ends without its outcome line
- **THEN** the overlaps file still holds the entry of `a` and `b`, and `a`'s next drive starts one mediator again with that entry's map as the prior map

#### Scenario: A changed group's map is recorded
- **WHEN** the entry of `a` and `b` is kept as the prior map of the group of `a`, `b` and `c`, and that group's map is recorded
- **THEN** the overlaps file holds the entry of `a`, `b` and `c` and no entry of `a` and `b`

#### Scenario: A sibling merges
- **WHEN** `b`'s pull request merged and `a`'s next drive starts, `a` and `b` being the only members
- **THEN** the run's overlaps file holds no entry for them and no mediator is started

### Requirement: The mediator's proposal decides nothing
No plan approval, retro answer, request answer, delegation or other gate file SHALL be written from
the mediator's proposal, and the mediator SHALL write no file. Its proposal SHALL go to the tick's
session only; the planner and the owner's approval decide what a plan takes from it.

#### Scenario: The mediator tries a gate file
- **WHEN** the mediator, as a subagent, writes `openspec/changes/a/approval.md` or a request's answer file
- **THEN** the write is refused

#### Scenario: A recorded map and a delegated approval
- **WHEN** the run's overlaps file holds a map proposing `b first` and the tick's sweep records `a`'s delegated plan approval
- **THEN** the recorded words are the standing answer's, and the siblings line's order is the default rule

### Requirement: A mediator's failure blocks no change
A mediator that returns no usable proposal SHALL leave its group's entry as it was, the next drive of
a member SHALL start it again, and the drive that started it SHALL go on to its next step.

#### Scenario: A mediator that returns nothing usable
- **WHEN** the mediator of the group of `a` and `b` ends without its outcome line
- **THEN** no entry is written or changed, `a`'s drive goes on with `helper-next`, and `b`'s next drive starts a mediator again
