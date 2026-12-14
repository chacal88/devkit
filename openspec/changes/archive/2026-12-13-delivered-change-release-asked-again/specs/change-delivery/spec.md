<!-- devkit-stage specs result=passed attempt=1 commit=d6484a47d879edc10ab5d5527a2d72c989890546 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A delivery hand-off names the loop's end as the only ready
The change loop's brief for the steps `open-pr` and `push` SHALL say the change is not ready when the
agent returns and that only an action of kind `end` from `next` says where it stands. No other hand-off
to the commit agent gains the sentence; the `two-prs` hand-offs carry their own sentence, which names
the ends of that model.

#### Scenario: Opening or updating the pull request
- **WHEN** `next` hands the step `open-pr` or `push` to the commit agent
- **THEN** the brief says so before the attribution request that ends it

#### Scenario: Other commits
- **WHEN** `next` hands the step `commit`, `open-archive-pr` or `open-test-archive-pr`
- **THEN** the brief holds neither the sentence nor the `two-prs` one

## ADDED Requirements

### Requirement: A change whose release note the base already holds is asked for no release
When the merge base of the branch's head and `origin/<base>` holds `openspec/changes/<id>/release.md`,
the delivery checker SHALL treat the change as one with no release rule: no row that reads the release
state SHALL ask it to assign a release, to write a release note, or stop it for its release. Any other
change SHALL be judged as before.

#### Scenario: A further pull request of a delivered change
- **WHEN** the base holds the change's note at the branch's merge base, and a further pull request of the change (a tick, the retro) has every item met
- **THEN** the next step is `enable-auto-merge` in `merge` mode, `ready` in `pr` mode, or `ready-base` in a `two-prs` project, never `assign-release`

#### Scenario: Behind or in conflict
- **WHEN** that pull request is behind the base, or GitHub reports it in conflict with the base
- **THEN** the next step is `update-branch`, or the item-5 stop with `conflict` true, as for a change with no note

#### Scenario: No release lines asked
- **WHEN** that branch changes a pack file with no bump of its own, edits a release line, or cites an ADR the base does not hold
- **THEN** no release row stops it

#### Scenario: The note on the tip only
- **WHEN** `origin/<base>` holds the note at its tip and not at the branch's merge base, as after a squash merge the branch has not merged
- **THEN** the change is judged as a noted change, as before

#### Scenario: No base to read
- **WHEN** `origin/<base>` is missing
- **THEN** the release is judged as before: the checker blocks naming the fetch

#### Scenario: The loop and the guard agree
- **WHEN** the loop and the guard's merge rule judge the same branch
- **THEN** the loop treats the change as having no release rule exactly when the guard passes the change as delivered

### Requirement: The two-pull-request hand-offs name the loop's end as the only ready
The change loop's brief for the `two-prs` steps `open-prs`, `open-test-pr`, `push-support` and
`move-test-pr` SHALL say that the change is not ready when the agent returns and that only an action of
kind `end` from `change-loop.mjs next` says where it stands, naming `ready-test-branch` and `ready-base`,
before the attribution request that ends it.

#### Scenario: Each of the four steps
- **WHEN** `next` hands one of the four steps to the commit agent
- **THEN** its brief holds that sentence once, before the attribution request, and not the one-pull-request sentence

### Requirement: The two-pull-request rows ask for the criterion ids where they open a pull request
The `ship-change` rows of `open-prs`, `open-test-pr` and `move-test-pr` SHALL ask for each `AC-<n>` id of
the change's acceptance criteria in the body of the pull request they open. The `push-support` row SHALL
ask for a push only.

#### Scenario: A pull request opened from a row
- **WHEN** the commit agent opens a pull request on one of the three rows
- **THEN** its body carries each `AC-<n>` id of the change

#### Scenario: The support branch is pushed
- **WHEN** the commit agent runs the `push-support` row
- **THEN** it pushes the branch and opens or edits no pull request

### Requirement: The commit agent reads the criteria from the file the change's script keeps them in
The commit agent SHALL take the acceptance criteria that the body of a change's pull request lists from
`requirements.md` when the change's script is `devkit-lite`, and from `proposal.md` when it is `devkit`.

#### Scenario: A short-script change
- **WHEN** a `devkit-lite` change's `requirements.md` lists criteria that its `proposal.md` does not
- **THEN** the body carries each id of `requirements.md`

#### Scenario: A full-script change
- **WHEN** a `devkit` change's `proposal.md` lists criteria that its `requirements.md` does not
- **THEN** the body carries each id of `proposal.md`
