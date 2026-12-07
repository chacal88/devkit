<!-- devkit-stage specs result=passed attempt=1 commit=a18f56d4cb331fda21bfb547ee93e95486f7243d -->
# Spec Delta

## ADDED Requirements

### Requirement: The JSON board asks GitHub each read once per run
Within one run of `roadmap-loop.mjs status --board`, a read-only `gh` call already answered with exit
status 0 SHALL NOT be made again with the same arguments and input: from any directory when the call
cannot depend on the checkout, and from the same directory for every other read-only call. The repeat
SHALL get that answer. The board SHALL be the one printed when every call is made.

#### Scenario: A read repeated across the board's reads
- **WHEN** `status --board` runs on a project of two roadmaps whose reads ask `gh pr view` twice in the worktree of a change in delivery
- **THEN** `gh` receives that call once from that worktree, and no read-only call with the same arguments from the same directory twice

#### Scenario: The same board
- **WHEN** `status --board` runs on a project of two roadmaps, once with each read made every time and once with repeats answered from the run
- **THEN** both exit 0 and print the same bytes

#### Scenario: A clone-wide read from two directories
- **WHEN** within one board run the same REST read under `repos/{owner}/{repo}`, the same list of pull requests without `--head`, or the same view or checks of a numbered pull request is made from two worktrees of the clone
- **THEN** `gh` receives it once for the whole run

#### Scenario: A read of the folder's branch from two directories
- **WHEN** within one board run the same view or checks of a pull request with no number, or the same list by `--head`, is made from two different folders
- **THEN** `gh` receives it once from each folder

#### Scenario: A GraphQL query or a named repository
- **WHEN** within one board run the same GraphQL query, or the same read naming a repository with `-R` or `--repo`, is made from two different folders
- **THEN** `gh` receives it once from each folder

#### Scenario: A write or a watch is always made
- **WHEN** within one board run a `gh` call is a pull request merge, close, edit, create or comment, a REST call with a method, a field or an input file, a GraphQL mutation, or `gh pr checks --watch`
- **THEN** `gh` receives it every time it is made

### Requirement: A GitHub read that fails is asked again
Within a `status --board` run, a `gh` call that exits non-zero or is cut by its timeout SHALL NOT be
remembered: the same call made later SHALL start `gh` again and return what that call returns, and the
answers remembered for other calls SHALL stay as they were.

#### Scenario: A failed read
- **WHEN** a read-only call fails and the same call is made again in the run
- **THEN** `gh` receives it twice and both calls return the failure

#### Scenario: A read that times out
- **WHEN** a read-only call is cut by its timeout and the same call is made again in the run
- **THEN** `gh` receives it twice and both calls report the timeout

#### Scenario: A failure, then an answer
- **WHEN** a read-only call fails once and succeeds when made again, and is then made a third time
- **THEN** `gh` receives it twice, the second and third calls return the answer, and the third starts no `gh`

#### Scenario: Other reads
- **WHEN** a read-only call answered earlier in the run is made again after another call failed
- **THEN** it gets its earlier answer and starts no `gh`

### Requirement: Only the JSON board remembers GitHub answers
No command of `roadmap-loop.mjs` other than `status --board` SHALL answer a `gh` call from an earlier
one, and nothing SHALL be kept after the run: `status`, `next` and every other command, and every other
script that calls `gh`, make each call they make today.

#### Scenario: status and next
- **WHEN** `status` and the roadmap's `next` run on a project whose reads ask the same read-only call twice
- **THEN** `gh` receives that call each time it is made

#### Scenario: After the run
- **WHEN** `status --board` has returned, and a read it made is made again in the same process
- **THEN** `gh` receives it

#### Scenario: A gh handed in
- **WHEN** a caller hands `status --board` its own `gh` function
- **THEN** that function receives every call the board makes, repeats included
