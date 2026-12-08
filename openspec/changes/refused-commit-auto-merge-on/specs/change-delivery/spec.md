<!-- devkit-stage specs result=passed attempt=1 commit=2b166980e5f74133dcfe85c673e39508f0c0db08 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A commit the commit agent refused holds the delivery checker
While a refusal marker names a commit that is reachable from a head the delivery checker judges and
from no remote-tracking ref, the next step SHALL be `blocked`, with `why` `refused-commit` and the
commit's full `sha`, ahead of every other row, in the change phase and in the archive phase alike,
with one exception: while the pull request the checker judges (the change's before its merge, the
archive's after it) is open and the checker read its auto-merge as on, the next step SHALL be
`disable-auto-merge`, with that pull request's `number`, the same `why`, `sha` and list of refused
commits, and a reason naming the refused commit; once auto-merge is off the next step SHALL be that
`blocked` step again. A pull request that is not open, or whose auto-merge the checker did not read,
SHALL give that `blocked` step. The heads judged are the checkout's `HEAD` and, in a `two-prs` change
before its merge, the support branch `<id>-<test branch>`. A refusal marker is a file `<full sha>` in
`<git common dir>/devkit-refused/` or in `<git toplevel>/.claude/devkit-refused/` of the checkout
judged.

#### Scenario: A refused commit on the change branch, ahead of the evidence and the review
- **WHEN** branch `feat` holds, above `origin/feat`, a commit with a marker naming the line `Co-Authored-By: A <a@example.invalid>`, and without the marker the next step would be `verify`, or `review` for stale reviews
- **THEN** `deliver-check.mjs feat --json` answers `next.step` `blocked`, `next.why` `refused-commit`, `next.sha` the commit's full id, and a reason naming its first 7 characters and that line

#### Scenario: Ahead of the first row
- **WHEN** the change's pull request #12 is open in `merge` mode with auto-merge on, and a marked commit is unpushed on its branch, whether or not the contract is met
- **THEN** the next step is `disable-auto-merge` with `number` 12, `why` `refused-commit`, `sha` that commit's full id and a reason naming its first 7 characters, not `blocked`, `enable-auto-merge` nor `wait-merge`

#### Scenario: Auto-merge off, or no pull request
- **WHEN** the same marked commit is unpushed and the change's pull request is open with auto-merge off, or the change has no pull request
- **THEN** the next step is `blocked` with `why` `refused-commit`, as without this rule

#### Scenario: A pull request that is not open, or an auto-merge not read
- **WHEN** the same marked commit is unpushed and the pull request is merged or closed with an auto-merge request recorded, or open with an auto-merge the checker did not read (a change's pull request in `pr` mode without a train)
- **THEN** the next step is `blocked` with `why` `refused-commit`, never `disable-auto-merge`

#### Scenario: A delivery train
- **WHEN** in a project with a delivery train the change's pull request is open with auto-merge on and a marked commit is unpushed on its branch
- **THEN** the next step is `disable-auto-merge` with `why` `refused-commit` and a reason naming the refused commit, not the train's own reason

#### Scenario: The archive branch
- **WHEN** the change is archived on `chore/archive-feat` and a commit of that branch above its remote-tracking ref has a marker
- **THEN** the next step is `blocked` with `why` `refused-commit`, not `open-archive-pr` nor any other archive row

#### Scenario: The archive pull request with auto-merge on
- **WHEN** the change is merged, its archive pull request #13 is open with auto-merge on, and a marked commit is unpushed on `chore/archive-feat`
- **THEN** the next step is `disable-auto-merge` with `number` 13 and `why` `refused-commit`; with that auto-merge off, it is `blocked` with `why` `refused-commit`

#### Scenario: The support branch before push-support
- **WHEN** in a `two-prs` project the support branch `feat-develop` holds an unpushed commit with a marker, and without it the next step would be `push-support`
- **THEN** the next step is `blocked` with `why` `refused-commit` naming that commit

#### Scenario: A refusal with no marker
- **WHEN** the commit agent refused a commit on branch `feat` but no marker names it in either folder (the agent could write neither), and the commit is above `origin/feat`
- **THEN** the next step is the one the checker gives with no marker, `push` among them, so the refused commit can be pushed (a known limit)

#### Scenario: An empty marker still holds
- **WHEN** a marker file of an unpushed commit on branch `feat` is empty
- **THEN** the next step is `blocked` with `why` `refused-commit`, and its reason says `no line recorded`

#### Scenario: A marker folder that cannot be listed
- **WHEN** a plain file stands at `<git common dir>/devkit-refused` or at `<git toplevel>/.claude/devkit-refused`, or either folder cannot be read
- **THEN** the checker fails with an error naming that path and the cause, and gives no step that pushes

#### Scenario: No marker
- **WHEN** no marker exists, or each `devkit-refused/` folder is empty or holds only names that are not full commit ids
- **THEN** every step and every report field is the one the checker gave before this change
