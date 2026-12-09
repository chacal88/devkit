<!-- devkit-stage specs result=passed attempt=1 commit=cd68dc4a5c333b2345cd1fd9c071fd1f79c56215 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A commit the commit agent refused holds the delivery checker
While a refusal marker names a commit that is reachable from a head the delivery checker judges and
from no remote-tracking ref, the next step SHALL be `blocked`, with `why` `refused-commit` and the
commit's full `sha`, ahead of every other row, in the change phase and in the archive phase alike,
with one exception: while a pull request the checker judges is open and the checker read its
auto-merge as on, the next step SHALL be `disable-auto-merge`, with that pull request's `number`, the
same `why`, `sha` and list of refused commits, and a reason naming the refused commit; once auto-merge
is off the next step SHALL be that `blocked` step again, or the same step for the next pull request
judged that is open with auto-merge on. The pull requests judged are, before the change's merge, the
change's pull request alone and, after it, the archive pull request to the default branch first and,
in a `two-prs` project, the archive pull request to the test branch second; the first of them that is
open with its auto-merge read as on gives that step. A pull request that is not open, whose
auto-merge the checker did not read, or that does not exist SHALL give no `disable-auto-merge` step,
and with none left the next step SHALL be that `blocked` step. While such a commit is held, the checker SHALL read the auto-merge of
the change's pull request in `pr` mode as it does in `merge` mode and in a project with a delivery
train; with none held, it SHALL ask GitHub for no auto-merge of a `pr`-mode change's pull request
without a train, as before, and in `plan` mode it SHALL ask for none either way. The JSON report of a
`pr`-mode change SHALL carry no auto-merge field in either case. The heads judged are the checkout's
`HEAD` and, in a `two-prs` change before its merge, the support branch `<id>-<test branch>`. A refusal
marker is a file `<full sha>` in `<git common dir>/devkit-refused/` or in
`<git toplevel>/.claude/devkit-refused/` of the checkout judged.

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
- **WHEN** the same marked commit is unpushed and the pull request is merged or closed with an auto-merge request recorded, or open with an auto-merge the checker did not read (a change's pull request in `plan` mode)
- **THEN** the next step is `blocked` with `why` `refused-commit`, never `disable-auto-merge`

#### Scenario: A pr-mode change pull request with auto-merge on
- **WHEN** in `pr` mode without a delivery train a marked commit is unpushed on the change branch and the change's pull request #12 is open with auto-merge on
- **THEN** `deliver-check.mjs feat --json` answers `next.step` `disable-auto-merge`, `next.number` 12, `next.why` `refused-commit` and `next.sha` that commit's full id, and the report's `pr` holds `number` and `url` alone, with no `merge` object

#### Scenario: A pr-mode change pull request with auto-merge off, or not open
- **WHEN** in `pr` mode without a delivery train the same marked commit is unpushed and the change's pull request is open with auto-merge off, or closed with an auto-merge request recorded
- **THEN** the next step is `blocked` with `why` `refused-commit`, never `disable-auto-merge`

#### Scenario: A held support-branch commit in pr mode
- **WHEN** in a `two-prs` project, before the change's merge, the support branch `feat-develop` holds an unpushed commit with a marker, the change branch holds none, and the change's pull request to the base branch is open with auto-merge on
- **THEN** the next step is `disable-auto-merge` with that pull request's `number`, `why` `refused-commit` and `sha` that commit's full id

#### Scenario: No refused commit in pr mode, or plan mode
- **WHEN** in `pr` mode without a delivery train no marker holds a commit and the change's pull request is open with auto-merge on, or in `plan` mode a marked commit is unpushed on the change branch
- **THEN** the checker asks GitHub for no auto-merge of the change's pull request, the report gains no field, and the next step is the one the checker gave before this rule: never `disable-auto-merge`, and in `plan` mode `blocked` with `why` `refused-commit`

#### Scenario: A delivery train
- **WHEN** in a project with a delivery train the change's pull request is open with auto-merge on and a marked commit is unpushed on its branch
- **THEN** the next step is `disable-auto-merge` with `why` `refused-commit` and a reason naming the refused commit, not the train's own reason

#### Scenario: The archive branch
- **WHEN** the change is archived on `chore/archive-feat` and a commit of that branch above its remote-tracking ref has a marker
- **THEN** the next step is `blocked` with `why` `refused-commit`, not `open-archive-pr` nor any other archive row

#### Scenario: The archive pull request with auto-merge on
- **WHEN** the change is merged, its archive pull request #13 is open with auto-merge on, and a marked commit is unpushed on `chore/archive-feat`
- **THEN** the next step is `disable-auto-merge` with `number` 13 and `why` `refused-commit`; with that auto-merge off, it is `blocked` with `why` `refused-commit`

#### Scenario: The test-branch archive pull request with auto-merge on
- **WHEN** in a `two-prs` project the change is merged, a marked commit is unpushed on `chore/archive-feat`, the archive pull request to the default branch is not open with auto-merge on (merged, open with auto-merge off, or absent), and archive pull request #14 to the test branch is open with auto-merge on
- **THEN** the next step is `disable-auto-merge` with `number` 14, `why` `refused-commit`, `sha` that commit's full id and a reason naming its first 7 characters

#### Scenario: Both archive pull requests with auto-merge on
- **WHEN** in a `two-prs` project the change is merged, a marked commit is unpushed on `chore/archive-feat`, and archive pull request #13 to the default branch and archive pull request #14 to the test branch are both open with auto-merge on
- **THEN** the next step is `disable-auto-merge` with `number` 13; with #13's auto-merge off, it is `disable-auto-merge` with `number` 14; with both off, it is `blocked` with `why` `refused-commit`

#### Scenario: A test-branch archive pull request not open, off or absent
- **WHEN** in a `two-prs` project the change is merged, a marked commit is unpushed on `chore/archive-feat`, the archive pull request to the default branch is not open with auto-merge on, and the archive pull request to the test branch is merged or closed with an auto-merge request recorded, open with auto-merge off, open with an auto-merge the checker did not read, or does not exist
- **THEN** the next step is `blocked` with `why` `refused-commit`, never `disable-auto-merge`

#### Scenario: Before the merge, the change's pull request alone
- **WHEN** before the change's merge a marked commit is unpushed on the change branch and the change's pull request is open with auto-merge off, whether or not the project has a test branch and the change an open pull request to it
- **THEN** the next step is `blocked` with `why` `refused-commit`, as before this change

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
