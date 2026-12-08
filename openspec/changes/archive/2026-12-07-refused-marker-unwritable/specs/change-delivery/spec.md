<!-- devkit-stage specs result=passed attempt=1 commit=6d689fbdd709cbf21afec9e10c1d0a5d012f8c26 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A commit the commit agent refused holds the delivery checker
While a refusal marker names a commit that is reachable from a head the delivery checker judges and
from no remote-tracking ref, the next step SHALL be `blocked`, with `why` `refused-commit` and the
commit's full `sha`, ahead of every other row, in the change phase and in the archive phase alike. The
heads judged are the checkout's `HEAD` and, in a `two-prs` change before its merge, the support branch
`<id>-<test branch>`. A refusal marker is a file `<full sha>` in `<git common dir>/devkit-refused/` or
in `<git toplevel>/.claude/devkit-refused/` of the checkout judged.

#### Scenario: A refused commit on the change branch, ahead of the evidence and the review
- **WHEN** branch `feat` holds, above `origin/feat`, a commit with a marker naming the line `Co-Authored-By: A <a@example.invalid>`, and without the marker the next step would be `verify`, or `review` for stale reviews
- **THEN** `deliver-check.mjs feat --json` answers `next.step` `blocked`, `next.why` `refused-commit`, `next.sha` the commit's full id, and a reason naming its first 7 characters and that line

#### Scenario: Ahead of the first row
- **WHEN** the change's pull request is open in `merge` mode with auto-merge on and the contract not met, and a marked commit is unpushed on its branch
- **THEN** the next step is `blocked` with `why` `refused-commit`, not `disable-auto-merge`, and auto-merge stays on: GitHub can still merge the head the pull request already has, without the refused commit (a known limit)

#### Scenario: The archive branch
- **WHEN** the change is archived on `chore/archive-feat` and a commit of that branch above its remote-tracking ref has a marker
- **THEN** the next step is `blocked` with `why` `refused-commit`, not `open-archive-pr` nor any other archive row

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

### Requirement: The refusal markers are read with the three downloaded files alone
The delivery checker SHALL read the markers `<git common dir>/devkit-refused/<full sha>` and
`<git toplevel>/.claude/devkit-refused/<full sha>` through the hooks' git seam on every run, and SHALL
import no file outside the three files consumer CI downloads.

#### Scenario: The three downloaded files alone
- **WHEN** `deliver-check.mjs`, `guard.mjs` and `merge-setup.mjs` are copied alone into a folder and that `deliver-check.mjs` runs on a repository holding a marked unpushed commit
- **THEN** it runs with no module-not-found error and answers `blocked` with `why` `refused-commit`, and its import and re-export lines name only Node built-ins, `./guard.mjs` and `./merge-setup.mjs`

## ADDED Requirements

### Requirement: A refusal marker in the working tree holds as the shared one does
A marker in `<git toplevel>/.claude/devkit-refused/` of the checkout judged SHALL hold, and SHALL be
ignored, under the same rules as a marker in the git common directory. A commit named in both folders
SHALL be listed once, with the lines of the common directory's marker. The checker SHALL never write,
move or delete a marker in either folder, and a marker under `.claude/` SHALL never count as an
uncommitted file.

#### Scenario: Only the working tree's marker, in the change phase
- **WHEN** branch `feat` holds, above `origin/feat`, a commit named by `<git toplevel>/.claude/devkit-refused/<sha>` holding the line `Co-Authored-By: A <a@example.invalid>`, and the common directory holds no marker
- **THEN** `deliver-check.mjs feat --json` answers `next.step` `blocked`, `next.why` `refused-commit`, `next.sha` that commit, and a reason naming that line, and the marker file holds the same bytes after the run

#### Scenario: Only the working tree's marker, in the archive phase
- **WHEN** the change is archived on `chore/archive-feat` and a commit of that branch above its remote-tracking ref is named by a marker under `.claude/devkit-refused/` of the archive checkout
- **THEN** the next step is `blocked` with `why` `refused-commit`, not `open-archive-pr`

#### Scenario: A stale marker in the working tree
- **WHEN** a marker under `.claude/devkit-refused/` names a commit that `origin/feat` holds, or that the branch no longer holds after a rewrite, or that only branch `other` holds
- **THEN** the next step is the one the checker gives with no marker

#### Scenario: The same commit in both folders
- **WHEN** both folders hold a marker for the same unpushed commit, with different lines
- **THEN** the commit is listed once, with the lines of the common directory's marker

#### Scenario: Another worktree's marker
- **WHEN** a marker under `.claude/devkit-refused/` of another worktree of the clone names an unpushed commit of a branch the checker judges
- **THEN** the checker does not read it (a known limit: the working tree's marker is read only from the checkout judged)

#### Scenario: The marker is no uncommitted file
- **WHEN** the only path the working tree adds is an untracked marker under `.claude/devkit-refused/`, of a commit already on `origin/feat`
- **THEN** the report's uncommitted paths are empty and the next step is the one the checker gives without that file, never `commit`
