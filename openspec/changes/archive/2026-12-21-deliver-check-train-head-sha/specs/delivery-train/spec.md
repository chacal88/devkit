<!-- devkit-stage specs result=passed attempt=1 commit=ab050d903c47bd2a6409105b99054d09c0f569fc -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The simulated-head row goes stale with the evidence
The `train head` row SHALL be judged current or stale exactly as the rest of `evidence.md` is. The
base moving with no merge into the branch SHALL ask for no new run. Setting a failing row aside once
the branch merged its base is not staleness: a `pass` row stays current while the evidence does and
while the branch head it records is current by the same rule.

#### Scenario: The base moves alone
- **WHEN** the current evidence holds a passing `train head` row, and `origin/main` gets new commits the branch merges none of
- **THEN** the `train head` row stays current and no `verify` is asked

#### Scenario: A new product commit
- **WHEN** the branch gets a commit outside `openspec/` after the evidence was recorded
- **THEN** the evidence is stale and the next step is `verify`, carrying the simulated-head step again

## ADDED Requirements

### Requirement: A passing row whose recorded branch head is stale counts as missing
A `train head` row SHALL count as missing when each of its `pass` rows records `(base <sha>, branch
<sha>)` and each recorded branch sha is stale by the rule that judges the evidence's own `Commit:`
line: a later commit outside `openspec/`, a merge of the base that changed the change's own lines, or
a sha that does not resolve or is not an ancestor of the head. Item 1 SHALL name the reason. A `pass`
row that records no commits SHALL be read as before.

#### Scenario: A product commit after the run, the evidence recorded again
- **WHEN** a passing row records branch head `F`, the branch then commits `src/a.txt`, and the evidence and the reviews are recorded again at the new head with the same row
- **THEN** item 1 is open with the reason `no passing simulated train head row in evidence.md for` the command, followed by `(the passing row is stale:` and the reason, and the next step is `verify`, carrying the simulated-head step

#### Scenario: The recorded head holds the last product commit
- **WHEN** a passing row records the branch head that holds the branch's last commit outside `openspec/`, and the branch then commits only under `openspec/`
- **THEN** item 1 is met and the row is read as passing

#### Scenario: A merge of the base that leaves the change's own lines
- **WHEN** after the run the branch merges a base commit that changes a file the change did not change, and nothing else
- **THEN** the evidence and the row stay current and no `verify` is asked

#### Scenario: A recorded sha that cannot be used
- **WHEN** the only passing row records a branch sha that does not resolve, or one that resolves and is not an ancestor of the head
- **THEN** the row counts as missing and item 1 names the sha and why

#### Scenario: A passing row with no recorded commits
- **WHEN** the only passing row ends `pass: ok` with no `(base <sha>, branch <sha>)`, after a product commit
- **THEN** item 1 is met, as before this change

#### Scenario: One current row among stale ones
- **WHEN** the evidence holds a stale passing row and also a passing row that is current or records no commits
- **THEN** item 1 is met; and when every passing row is stale, the row counts as missing with the reason of the last of them, whatever failing row the evidence also holds

### Requirement: An archive pull request boards from either archive head
In a project with a delivery train, an archive pull request SHALL board from a head `archive-<id>` as
it does from `chore/archive-<id>`. On an `archive-<id>` checkout, the delivery checker's archive rows
SHALL read the archive pull request of that head. A head that is itself the id of an active change at
that head SHALL stay that change's pull request. The archive step SHALL still create
`chore/archive-<id>`.

#### Scenario: An archive opened from archive-<id>
- **WHEN** the change `gamma` is merged, archived on `archive-gamma` with its retro answered, pushed, and its pull request to `main` is open with green checks
- **THEN** the delivery checker's next step on that head is `boarded`, and the departure's boarded set lists it as the archive of `gamma`

#### Scenario: An archive opened from chore/archive-<id>
- **WHEN** the same archive is on `chore/archive-gamma`
- **THEN** it boards as before this change

#### Scenario: A change named archive-<x> on its own branch
- **WHEN** a reviewed change `archive-foo` has its pull request open from the branch `archive-foo`
- **THEN** the boarded set lists it as the change `archive-foo`, never as the archive of `foo`

#### Scenario: Another branch
- **WHEN** the change `gamma` is archived in a checkout whose branch is neither `chore/archive-gamma` nor `archive-gamma`
- **THEN** the next step is `stop-archive` naming `chore/archive-gamma`, as before this change
