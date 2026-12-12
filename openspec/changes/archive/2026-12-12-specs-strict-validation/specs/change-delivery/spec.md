<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: A change's own pull request changes its folder and comes from no archive branch
A merged pull request SHALL be the change's own only when it changes a file under the change's
active folder `openspec/changes/<id>/`, brings no file under the change's own archive folder
`openspec/changes/archive/<YYYY-MM-DD>-<id>/` (the exact id), and its head branch is not an archive
branch (`chore/archive-<name>` or `archive-<name>`) other than the change's own id.

#### Scenario: An unrelated head ending in the id
- **WHEN** a merged pull request from `fix/foo` touches no file under `openspec/changes/foo/`
- **THEN** it is not the change pull request of `foo`

#### Scenario: A head that does not name the change
- **WHEN** a merged pull request from `calm-badger` changes `openspec/changes/foo/tasks.md`
- **THEN** it is the change pull request of `foo`

#### Scenario: Another change's archived files
- **WHEN** a merged pull request from `ship/foo` changes `openspec/changes/foo/tasks.md` and `openspec/changes/archive/2026-11-09-bar/retro.md`
- **THEN** it is the change pull request of `foo`, and from the default branch in the `merge` ship mode the delivery checker finds it among the merged pull requests

#### Scenario: The change's own archive folder
- **WHEN** a merged pull request from `ship/foo` changes `openspec/changes/foo/tasks.md` and `openspec/changes/archive/2026-11-09-foo/retro.md`
- **THEN** it is not the change pull request of `foo`

#### Scenario: An id that starts another change's id
- **WHEN** a merged pull request changes a file of the change folder and a file under `openspec/changes/archive/2026-11-09-foo-two/` (or, for `foo-two`, under `openspec/changes/archive/2026-11-09-foo/`)
- **THEN** that archive folder does not keep it from being the change pull request of `foo` (or of `foo-two`)

#### Scenario: The archive branch of an archive- id
- **WHEN** a merged pull request from head `chore/archive-archive-x` (or `archive-archive-x`) changes `openspec/changes/archive-x/tasks.md`
- **THEN** it is not the change pull request of `archive-x`

#### Scenario: The archive branch of an ordinary id
- **WHEN** a merged pull request from head `chore/archive-x` changes `openspec/changes/x/tasks.md`
- **THEN** it is not the change pull request of `x`

#### Scenario: Another change's archive- head
- **WHEN** a merged pull request from head `archive-y` changes `openspec/changes/archive-x/tasks.md` (or `openspec/changes/x/tasks.md`)
- **THEN** it is not the change pull request of `archive-x` (or of `x`)

### Requirement: A head equal to the change's id is the change's own branch
A head equal to the change's id SHALL be the change's own branch whatever its prefix, so a change
whose id starts with `archive-` keeps its own pull request.

#### Scenario: An id that starts with archive-
- **WHEN** a merged pull request from head `archive-x` changes `openspec/changes/archive-x/tasks.md`
- **THEN** it is the change pull request of `archive-x`, found on the branch `archive-x` and, from the default branch, among the merged pull requests

### Requirement: A pull request that only names a change is not its own
A pull request that only names the change, or links its evidence, SHALL NOT be its own.

#### Scenario: A body that links the evidence
- **WHEN** a merged pull request's body links `openspec/changes/foo/evidence.md` and its diff touches nothing under `openspec/changes/foo/`
- **THEN** it is not the change pull request of `foo`

#### Scenario: Another change's archive pull request
- **WHEN** the archive pull request of `bar` (head `chore/archive-bar`) names `foo` in its body and moves `openspec/changes/bar/`
- **THEN** it is not the change pull request of `foo`

### Requirement: A merge commit after a record counts the files it brings into the branch
When the delivery checker decides whether a recorded `Commit:` is still current, a merge commit
after it SHALL count only the files that differ between its first parent and itself, edits made
while resolving and moved files included, and a file outside `openspec/` among them SHALL make the
record stale, unless the merge is a merge of the base that the own-files rule exempts (requirement
"A merge of the base is judged by the change's own files, line by line").

#### Scenario: The base brings only openspec files
- **WHEN** a branch has a product commit before the commit its reviews and `evidence.md` record, and a merge of the base after the record brings only files under `openspec/`
- **THEN** the delivery checker reads the approved or declined reviews and the evidence as current, and the stage checker reports the evidence and review stages passed

#### Scenario: A rejected review when the base brings only openspec files
- **WHEN** the same merge comes after a review that rejects at the recorded commit
- **THEN** the rejected review is stale and the reason names the merge commit and the first file it brought, as the rule for a rejected verdict says (`verdict-files`)

#### Scenario: The base brings a product file
- **WHEN** the same merge brings a file outside `openspec/` from the base, and `origin/<base>` is not available, or that file is one of the change's own files and the merge changed the lines the branch changed in it
- **THEN** the record is stale with the reason `<recorded short> is behind <merge short>, which touches <that file>`, and the stage checker reports the evidence stage stale

#### Scenario: A product edit made while resolving the merge
- **WHEN** the base brings only files under `openspec/` and the merge commit also changes a file outside `openspec/` that is one of the change's own files, or `origin/<base>` is not available
- **THEN** the record is stale and the reason names the merge commit and that file

#### Scenario: A product file moved under openspec by the merge
- **WHEN** the merge commit moves one of the change's own files from outside `openspec/` to a path under `openspec/`, or moves any product file while `origin/<base>` is not available
- **THEN** the record is stale and the reason names the merge commit and the file's old path

#### Scenario: The branch's head is a merge made on the base
- **WHEN** the base merged the branch and the branch was then moved onto that merge, so the merge's first parent is the base
- **THEN** the merge is read against its first parent, and the branch's own product file that differs makes the record stale

### Requirement: Every other commit after a record is judged by its own files
When the delivery checker decides whether a recorded `Commit:` is still current, every commit after
the record other than a merge commit, each commit a merge brings in included, SHALL be judged by its
own files as before, under the same exemption for a commit of the base. The stage checker SHALL
report the same as the delivery checker for every commit after the record.

#### Scenario: A product commit the merge brings in
- **WHEN** a commit of the base adds a file outside `openspec/` and a later commit of the base removes it, so the merge itself brings only files under `openspec/`, and `origin/<base>` is not available
- **THEN** the record is stale and the reason names a commit of the base, not the merge

#### Scenario: A root commit the merge brings in
- **WHEN** a merge of an unrelated history brings only files under `openspec/`, and that history's root commit adds a file outside `openspec/` that the merge leaves out
- **THEN** the record is stale and the reason names that root commit and that file

#### Scenario: A plain commit after a merge
- **WHEN** a merge of the base that brings only files under `openspec/` is followed by a one-parent commit that changes a file outside `openspec/`
- **THEN** the record is stale and the reason names that commit and that file

#### Scenario: Only plain commits after the record
- **WHEN** every commit after the record has one parent
- **THEN** the record is current or stale exactly as before this change, with the same reason

### Requirement: The change's own files are the paths its branch changed and its folder
The change's own files SHALL be the paths that differ between the merge base of `origin/<base>` and
the head, and the head, plus every path under `openspec/changes/<id>/`; a release file SHALL never
be one.

#### Scenario: The base brings only release files
- **WHEN** a merge of `origin/<base>` after R brings only release files (a plugin manifest, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `docs/catalog.md`), the ones the branch itself bumped included, the merge's own resolution of them included
- **THEN** the evidence and every approved review are current

#### Scenario: A file the branch changed then restored
- **WHEN** the branch changed `src/b.ts` in an early commit and restored it later, so it no longer differs from the base, and a merge of `origin/<base>` after R brings a change to `src/b.ts`
- **THEN** `src/b.ts` is not one of the change's own files and that merge leaves the records current

### Requirement: A merge of the base is judged by the change's own files, line by line
A merge of the base, and each commit of the base it brings in, SHALL leave the recorded evidence and
the approved or declined reviews current when none of its files is one of the change's own files, or
when the merge left the lines the branch changed in each such file present and unchanged, and SHALL
make them stale otherwise, the reason naming that commit and that file.

#### Scenario: The base brings only unrelated files
- **WHEN** `evidence.md` and the approved reviews record commit R, and a merge of `origin/<base>` after R brings `src/other.ts` and `openspec/changes/other/tasks.md`, none of which the branch changed
- **THEN** the delivery checker reads the evidence and every approved review as current, it hands no `verify` and no `review` step because of that merge, and the stage checker reports the evidence and review stages passed

#### Scenario: The base brings a file the branch changed
- **WHEN** the branch changed the first line of `src/a.ts` and a merge of `origin/<base>` after R, resolved by hand, changes that first line
- **THEN** the evidence and every review are stale with the reason `<R short> is behind <merge short>, which touches src/a.ts`

#### Scenario: The base brings a test file the branch changed
- **WHEN** the branch changed the first line of `src/a.test.ts` and a merge of `origin/<base>` after R, resolved by hand, changes that first line
- **THEN** the evidence is stale and the reason names the merge commit and `src/a.test.ts`

#### Scenario: One own file among unrelated ones
- **WHEN** a merge of `origin/<base>` after R brings `src/other.ts`, which the branch did not change, and changes the line the branch changed in `src/a.ts`
- **THEN** the evidence and the reviews are stale and the reason names `src/a.ts`

#### Scenario: The base edits other lines of a file the branch changed
- **WHEN** the branch changed the first line of `src/a.ts`, and a merge of `origin/<base>` after R brings, with no conflict, a change to its last line only
- **THEN** the evidence and every approved review are current, and the delivery checker hands no `verify` and no `review` step because of that merge

#### Scenario: The base re-brings the branch's own text
- **WHEN** the base already holds the branch's change to `src/a.ts` (a stack's merge commit) and a merge of `origin/<base>` after R brings it, leaving `src/a.ts` as the branch had it
- **THEN** the evidence and every approved review are current

#### Scenario: Base commits that change an own file and put it back
- **WHEN** a commit of the base changes the last line of `src/a.ts`, a later commit of the base puts it back, and the merge of `origin/<base>` after R leaves `src/a.ts` as the branch had it
- **THEN** the evidence and every approved review are current

### Requirement: A plain commit on the branch keeps the rule it had before the own-files rule
A commit on the branch's own line that is not a merge of the base SHALL be judged as before the
own-files rule, whatever files it touches, and the per-reviewer allowances (the test-spared
reviewers, the `openspec/`-only rule for approved or declined verdicts) SHALL stay as they are.

#### Scenario: A plain product commit after a base merge
- **WHEN** a merge of `origin/<base>` after R brings only unrelated files and a later one-parent commit on the branch changes `src/unrelated.ts`, a file the branch never changed before
- **THEN** the records are stale and the reason names that commit and `src/unrelated.ts`

#### Scenario: A test-only commit after a base merge
- **WHEN** a merge of `origin/<base>` after R brings only unrelated files and a later one-parent commit changes only test files
- **THEN** the reviews of the four test-spared reviewers stay current and the evidence and the other reviews are stale, as before this rule

### Requirement: A release edit of a change with a release note leaves its records current
For a change with a release note, a release edit SHALL NOT be judged as a plain commit: a commit
after the recorded evidence or an approved or declined review, the delivery step's commit and its
merge of the base included, whose every changed path differs from its parent (a merge's first
parent) only in release lines SHALL leave them current. A rejected review and a change with no note
SHALL be judged as before.

#### Scenario: The step's commit
- **WHEN** the evidence and the approved reviews record commit R and the only later commit is the one `assign-release` made
- **THEN** the delivery checker, the stage checker, `deliver-check --ci` and an owner's forced merge of that head read them as current

### Requirement: The release lines a release edit may change
The release lines of a release edit SHALL be the versions, the changelog, the CI pins, the version
of the release file, and an unnumbered ADR renamed to its number, or the change's own ADR renumbered
by a later run of the step after the base took its number, with its citations rewritten.

#### Scenario: A later run that renumbers the change's own ADR
- **WHEN** the evidence and the approved reviews record commit R after a first run of the step numbered `docs/adr/0002-feat.md`, the base then took `0002` and changed no file of the change, and the only later commit is the step's merge of the base that renumbers the record to `0003` and rewrites its citations
- **THEN** the delivery checker reads them as current

#### Scenario: A release commit that also edits a sentence
- **WHEN** the later commit renames the ADR and also changes a sentence of `docs/openspec-flow.md` that is not a citation
- **THEN** the records are stale and the reason names that commit and `docs/openspec-flow.md`

### Requirement: The commit agent states only what the staged diff holds
Before it writes a commit message, the commit agent SHALL read the whole staged list and the whole
staged content. Every statement of the title or body about what changed SHALL be found in the staged
diff. The change's proposal SHALL be read for the why only, and the change id and the branch name
SHALL give the title's scope only.

#### Scenario: The proposal promises more than the staged diff holds
- **WHEN** a pre-review commit-only call names one product file to ship, and the change's `proposal.md` also promises a release note and ADR citations that no staged file holds
- **THEN** the commit message states what the staged file changes and states nothing about a release note or an ADR citation

#### Scenario: A why summary is motivation only
- **WHEN** the caller gives a one- or two-sentence summary of the why and neither labelled line of a caller's body
- **THEN** the body may state that why, and every statement in the title or body about what changed is found in the staged diff

#### Scenario: A log under proof/ is named, not described
- **WHEN** the staged diff holds a log file under the change's `proof/` folder
- **THEN** the message may name that file and does not describe what the log says

### Requirement: The commit agent leaves the caller's timing remarks out of the message it writes
A remark of the caller's prompt about the call's timing (that review comes next, that the commit
comes before review, when or how fast the caller wants it) is a fact about the call, not about the
change: the commit agent SHALL NOT state it in the title or in a body it writes, and a caller's body
SHALL still be written byte for byte, whatever it says.

#### Scenario: A timing remark stays out of a message the agent writes
- **WHEN** the caller's prompt says that this is a pre-review commit, that review runs next and that the caller wants it done quickly, and holds neither labelled line of a caller's body
- **THEN** neither the title nor the body states when review runs, that the commit comes before review, or how soon the caller wants it

#### Scenario: A caller's body is kept even when it speaks of timing
- **WHEN** the caller's prompt holds the same timing remark outside the labelled lines, and a caller's body between them holds a line about when review runs
- **THEN** the committed body is the caller's body byte for byte, that line included, and the title states no timing remark

### Requirement: The commit agent refuses a caller's body at its first fault
The commit agent SHALL refuse a caller's body whose label line appears twice, whose end line has no
start line before it (an end line that comes before the start line included), whose start line has
no end line after it, or whose two labelled lines enclose no line. It SHALL check these faults in
that order and refuse at the first that holds, with the reason `repeated label`, `no start line`,
`no end line` or `empty`.

#### Scenario: No start line
- **WHEN** the prompt holds the line `End of commit body (from the caller).` and no line `Commit body (from the caller):` before it
- **THEN** the agent returns `Outcome: refused — commit body: no start line`, and nothing is committed or pushed

#### Scenario: An empty body
- **WHEN** the line `End of commit body (from the caller).` directly follows the line `Commit body (from the caller):`
- **THEN** the agent returns `Outcome: refused — commit body: empty`, and nothing is committed or pushed

#### Scenario: A repeated label line
- **WHEN** the prompt holds the line `Commit body (from the caller):` twice, or the line `End of commit body (from the caller).` twice, each alone on its line
- **THEN** the agent returns `Outcome: refused — commit body: repeated label`, and the branch's head, its remote, the staged files and the working tree are as before the call

#### Scenario: An end line before the start line
- **WHEN** the line `End of commit body (from the caller).` comes before the line `Commit body (from the caller):`, each appearing once
- **THEN** the agent returns `Outcome: refused — commit body: no start line`, not `no end line`, and the branch's head, its remote, the staged files and the working tree are as before the call

#### Scenario: Two faults at once
- **WHEN** the prompt holds the line `Commit body (from the caller):` twice and no line `End of commit body (from the caller).`
- **THEN** the agent returns `Outcome: refused — commit body: repeated label`, the first fault in the order, and nothing is committed or pushed

### Requirement: A refused caller's body leaves the index, the files and the remote as they were
When it refuses a caller's body, the commit agent SHALL commit nothing, push nothing and return the
outcome `refused` with that reason, and it SHALL leave the index, the files and the remote as they
were.

#### Scenario: No end line
- **WHEN** the prompt holds the line `Commit body (from the caller):` and no line `End of commit body (from the caller).` after it
- **THEN** the agent returns `Outcome: refused — commit body: no end line`, and the branch's head, its remote and the staged files are as before the call

### Requirement: A commit the commit agent refused blocks the delivery checker
While a refusal marker names a commit that is reachable from a head the delivery checker judges and
from no remote-tracking ref, the next step SHALL be `blocked`, with `why` `refused-commit` and the
commit's full `sha`, ahead of every other row, in the change phase and in the archive phase alike,
but for the one exception of a judged pull request with its auto-merge on.

#### Scenario: A refused commit on the change branch, ahead of the evidence and the review
- **WHEN** branch `feat` holds, above `origin/feat`, a commit with a marker naming the line `Co-Authored-By: A <a@example.invalid>`, and without the marker the next step would be `verify`, or `review` for stale reviews
- **THEN** `deliver-check.mjs feat --json` answers `next.step` `blocked`, `next.why` `refused-commit`, `next.sha` the commit's full id, and a reason naming its first 7 characters and that line

#### Scenario: The archive branch
- **WHEN** the change is archived on `chore/archive-feat` and a commit of that branch above its remote-tracking ref has a marker
- **THEN** the next step is `blocked` with `why` `refused-commit`, not `open-archive-pr` nor any other archive row

### Requirement: A refused commit first turns off the auto-merge of a judged pull request
While such a commit is held and a pull request the checker judges is open and the checker read its
auto-merge as on, the next step SHALL be `disable-auto-merge`, with that pull request's `number`,
the same `why`, `sha` and list of refused commits, and a reason naming the refused commit; once
auto-merge is off the next step SHALL be that `blocked` step again, or the same step for the next
pull request judged that is open with auto-merge on.

#### Scenario: Ahead of the first row
- **WHEN** the change's pull request #12 is open in `merge` mode with auto-merge on, and a marked commit is unpushed on its branch, whether or not the contract is met
- **THEN** the next step is `disable-auto-merge` with `number` 12, `why` `refused-commit`, `sha` that commit's full id and a reason naming its first 7 characters, not `blocked`, `enable-auto-merge` nor `wait-merge`

#### Scenario: Auto-merge off, or no pull request
- **WHEN** the same marked commit is unpushed and the change's pull request is open with auto-merge off, or the change has no pull request
- **THEN** the next step is `blocked` with `why` `refused-commit`, as without this rule

#### Scenario: A delivery train
- **WHEN** in a project with a delivery train the change's pull request is open with auto-merge on and a marked commit is unpushed on its branch
- **THEN** the next step is `disable-auto-merge` with `why` `refused-commit` and a reason naming the refused commit, not the train's own reason

#### Scenario: The archive pull request with auto-merge on
- **WHEN** the change is merged, its archive pull request #13 is open with auto-merge on, and a marked commit is unpushed on `chore/archive-feat`
- **THEN** the next step is `disable-auto-merge` with `number` 13 and `why` `refused-commit`; with that auto-merge off, it is `blocked` with `why` `refused-commit`

### Requirement: The pull requests judged for a refused commit come in a fixed order
The pull requests judged for a held refused commit SHALL be, before the change's merge, the change's
pull request alone and, after it, the archive pull request to the default branch first and, in a
`two-prs` project, the archive pull request to the test branch second; the first of them that is
open with its auto-merge read as on SHALL give the `disable-auto-merge` step.

#### Scenario: The test-branch archive pull request with auto-merge on
- **WHEN** in a `two-prs` project the change is merged, a marked commit is unpushed on `chore/archive-feat`, the archive pull request to the default branch is not open with auto-merge on (merged, open with auto-merge off, or absent), and archive pull request #14 to the test branch is open with auto-merge on
- **THEN** the next step is `disable-auto-merge` with `number` 14, `why` `refused-commit`, `sha` that commit's full id and a reason naming its first 7 characters

#### Scenario: Both archive pull requests with auto-merge on
- **WHEN** in a `two-prs` project the change is merged, a marked commit is unpushed on `chore/archive-feat`, and archive pull request #13 to the default branch and archive pull request #14 to the test branch are both open with auto-merge on
- **THEN** the next step is `disable-auto-merge` with `number` 13; with #13's auto-merge off, it is `disable-auto-merge` with `number` 14; with both off, it is `blocked` with `why` `refused-commit`

#### Scenario: Before the merge, the change's pull request alone
- **WHEN** before the change's merge a marked commit is unpushed on the change branch and the change's pull request is open with auto-merge off, whether or not the project has a test branch and the change an open pull request to it
- **THEN** the next step is `blocked` with `why` `refused-commit`, as before this change

### Requirement: A pull request that is not open or not read gives no auto-merge step
For a held refused commit, a pull request that is not open, whose auto-merge the checker did not
read, or that does not exist SHALL give no `disable-auto-merge` step, and with none left the next
step SHALL be the `blocked` step of the refused commit.

#### Scenario: A pull request that is not open, or an auto-merge not read
- **WHEN** the same marked commit is unpushed and the pull request is merged or closed with an auto-merge request recorded, or open with an auto-merge the checker did not read (a change's pull request in `plan` mode)
- **THEN** the next step is `blocked` with `why` `refused-commit`, never `disable-auto-merge`

#### Scenario: A test-branch archive pull request not open, off or absent
- **WHEN** in a `two-prs` project the change is merged, a marked commit is unpushed on `chore/archive-feat`, the archive pull request to the default branch is not open with auto-merge on, and the archive pull request to the test branch is merged or closed with an auto-merge request recorded, open with auto-merge off, open with an auto-merge the checker did not read, or does not exist
- **THEN** the next step is `blocked` with `why` `refused-commit`, never `disable-auto-merge`

### Requirement: A held refused commit makes the checker read a pr-mode pull request's auto-merge
While such a commit is held, the checker SHALL read the auto-merge of the change's pull request in
`pr` mode as it does in `merge` mode and in a project with a delivery train; with none held, it
SHALL ask GitHub for no auto-merge of a `pr`-mode change's pull request without a train, as before,
and in `plan` mode it SHALL ask for none either way. The JSON report of a `pr`-mode change SHALL
carry no auto-merge field in either case.

#### Scenario: A pr-mode change pull request with auto-merge on
- **WHEN** in `pr` mode without a delivery train a marked commit is unpushed on the change branch and the change's pull request #12 is open with auto-merge on
- **THEN** `deliver-check.mjs feat --json` answers `next.step` `disable-auto-merge`, `next.number` 12, `next.why` `refused-commit` and `next.sha` that commit's full id, and the report's `pr` holds `number` and `url` alone, with no `merge` object

#### Scenario: A pr-mode change pull request with auto-merge off, or not open
- **WHEN** in `pr` mode without a delivery train the same marked commit is unpushed and the change's pull request is open with auto-merge off, or closed with an auto-merge request recorded
- **THEN** the next step is `blocked` with `why` `refused-commit`, never `disable-auto-merge`

#### Scenario: No refused commit in pr mode, or plan mode
- **WHEN** in `pr` mode without a delivery train no marker holds a commit and the change's pull request is open with auto-merge on, or in `plan` mode a marked commit is unpushed on the change branch
- **THEN** the checker asks GitHub for no auto-merge of the change's pull request, the report gains no field, and the next step is the one the checker gave before this rule: never `disable-auto-merge`, and in `plan` mode `blocked` with `why` `refused-commit`

### Requirement: The heads the delivery checker judges for a refused commit
The heads judged for a refused commit SHALL be the checkout's `HEAD` and, in a `two-prs` change
before its merge, the support branch `<id>-<test branch>`.

#### Scenario: A held support-branch commit in pr mode
- **WHEN** in a `two-prs` project, before the change's merge, the support branch `feat-develop` holds an unpushed commit with a marker, the change branch holds none, and the change's pull request to the base branch is open with auto-merge on
- **THEN** the next step is `disable-auto-merge` with that pull request's `number`, `why` `refused-commit` and `sha` that commit's full id

#### Scenario: The support branch before push-support
- **WHEN** in a `two-prs` project the support branch `feat-develop` holds an unpushed commit with a marker, and without it the next step would be `push-support`
- **THEN** the next step is `blocked` with `why` `refused-commit` naming that commit

### Requirement: A refusal marker is a file named by the commit's full sha
A refusal marker SHALL be a file `<full sha>` in `<git common dir>/devkit-refused/` or in `<git
toplevel>/.claude/devkit-refused/` of the checkout judged.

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

## REMOVED Requirements

### Requirement: A change's own pull request
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A change's own pull request changes its folder and comes from no archive branch", "A head equal to the change's id is the change's own branch", "A pull request that only names a change is not its own"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: A merge commit is judged by what it brings into the branch
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A merge commit after a record counts the files it brings into the branch", "Every other commit after a record is judged by its own files"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: A merge of the base is judged by the change's own files
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The change's own files are the paths its branch changed and its folder", "A merge of the base is judged by the change's own files, line by line"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: A plain commit on the branch keeps its rule
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A plain commit on the branch keeps the rule it had before the own-files rule", "A release edit of a change with a release note leaves its records current", "The release lines a release edit may change"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The commit agent writes the message from the staged diff
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The commit agent states only what the staged diff holds", "The commit agent leaves the caller's timing remarks out of the message it writes"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: A caller's body with a missing label or no line is refused
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The commit agent refuses a caller's body at its first fault", "A refused caller's body leaves the index, the files and the remote as they were"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: A commit the commit agent refused holds the delivery checker
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A commit the commit agent refused blocks the delivery checker", "A refused commit first turns off the auto-merge of a judged pull request", "The pull requests judged for a refused commit come in a fixed order", "A pull request that is not open or not read gives no auto-merge step", "A held refused commit makes the checker read a pr-mode pull request's auto-merge", "The heads the delivery checker judges for a refused commit", "A refusal marker is a file named by the commit's full sha"; every scenario of this requirement is under exactly one of them, unchanged.
