<!-- devkit-stage specs result=passed attempt=3 commit=ed398aab8aa2d3eeb215b3f39bf63d8568b9653e -->
# Spec Delta

## ADDED Requirements

### Requirement: A commit the commit agent refused holds the delivery checker
While a refusal marker names a commit that is reachable from a head the delivery checker judges and
from no remote-tracking ref, the next step SHALL be `blocked`, with `why` `refused-commit` and the
commit's full `sha`, ahead of every other row, in the change phase and in the archive phase alike. The
heads judged are the checkout's `HEAD` and, in a `two-prs` change before its merge, the support branch
`<id>-<test branch>`.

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
- **WHEN** the commit agent refused a commit on branch `feat` but no marker names it (the agent could not write one), and the commit is above `origin/feat`
- **THEN** the next step is the one the checker gives with no marker, `push` among them, so the refused commit can be pushed (a known limit)

#### Scenario: An empty marker still holds
- **WHEN** a marker file of an unpushed commit on branch `feat` is empty
- **THEN** the next step is `blocked` with `why` `refused-commit`, and its reason says `no line recorded`

#### Scenario: A marker folder that cannot be listed
- **WHEN** a plain file stands at `<git common dir>/devkit-refused`, or the folder cannot be read
- **THEN** the checker fails with an error naming that path and the cause, and gives no step that pushes

#### Scenario: No marker
- **WHEN** no marker exists, or the folder `devkit-refused/` is empty or holds only names that are not full commit ids
- **THEN** every step and every report field is the one the checker gave before this change

### Requirement: A stale refusal marker holds nothing
A marker whose commit is on a remote-tracking ref, or is reachable from no head the delivery checker
judges, SHALL hold nothing. The checker SHALL never write, move or delete a marker.

#### Scenario: A marker of a pushed commit
- **WHEN** a marker names a commit that `origin/feat` holds
- **THEN** the next step is the one the checker gives with no marker

#### Scenario: A marker of a commit rewritten away
- **WHEN** a marker names a commit that the branch no longer holds after the owner rewrote it
- **THEN** the next step is the one the checker gives with no marker

#### Scenario: A marker of another branch
- **WHEN** a marker names an unpushed commit of branch `other` only, and the checker judges branch `feat`
- **THEN** the next step is the one the checker gives with no marker

#### Scenario: The marker stays
- **WHEN** the checker answers `blocked` for a marker
- **THEN** the marker file exists after the run with the same bytes

### Requirement: The refusal markers are read with the three downloaded files alone
The delivery checker SHALL read the markers `<git common dir>/devkit-refused/<full sha>` through the
hooks' git seam on every run, and SHALL import no file outside the three files consumer CI downloads.

#### Scenario: The three downloaded files alone
- **WHEN** `deliver-check.mjs`, `guard.mjs` and `merge-setup.mjs` are copied alone into a folder and that `deliver-check.mjs` runs on a repository holding a marked unpushed commit
- **THEN** it runs with no module-not-found error and answers `blocked` with `why` `refused-commit`, and its import and re-export lines name only Node built-ins, `./guard.mjs` and `./merge-setup.mjs`
