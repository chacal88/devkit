# change-delivery Specification

## Purpose
Says when a change counts as delivered after a pull request merges, which merged pull request is
the change's own, and what the delivery checker answers while a task of the change is left.

## Requirements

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

### Requirement: Delivered means its own pull request merged and every task ticked
A change SHALL be delivered when it is archived, or when its own pull request is merged and every
task of its `tasks.md` on the default branch is ticked. A delivered change, or an owner's forced
merge, SHALL lead the delivery checker to the archive steps; no other merged pull request SHALL.

#### Scenario: Every task ticked on the default branch
- **WHEN** the change's own pull request is merged and its `tasks.md` on the default branch has every task ticked
- **THEN** `deliver-check.mjs <id>` answers the retro, as before this change

#### Scenario: A partial pull request merged
- **WHEN** the change's own pull request is merged, its `tasks.md` on the default branch has unticked tasks, and every required check of its head is `SUCCESS`
- **THEN** `deliver-check.mjs <id>` answers no archive step

#### Scenario: Only a pull request that names it
- **WHEN** no own pull request of the change is merged and a merged pull request links its evidence
- **THEN** `deliver-check.mjs <id>` answers no archive step

#### Scenario: Every task ticked and a check red
- **WHEN** the change's own pull request is merged with every task ticked on the default branch and `devkit-reviews` `FAILURE` on its head
- **THEN** the change is delivered, `deliver-check.mjs <id>` answers the retro with the same reason as before this change, and the merged pull request's checks are not read

### Requirement: The work left after a merge is named
While a task of a change is unticked after its own pull request merged with every required check
green, the delivery checker SHALL name the unticked tasks as the work left. On the change's own
branch it SHALL lead through the same delivery contract to a further pull request; on any other
checkout it SHALL name the branch to continue on.

#### Scenario: From the default branch
- **WHEN** `deliver-check.mjs foo` runs on the default branch after pull request #12 of `foo` merged with tasks 3.1 and 3.2 unticked and every required check `SUCCESS`
- **THEN** its next step names pull request #12, the tasks 3.1 and 3.2 and the branch `foo` to continue on

#### Scenario: On the change's own branch
- **WHEN** the work left is done and ticked on branch `foo`, no open pull request exists for it, and the merged pull request's required checks were all `SUCCESS`
- **THEN** the next step is to open a further pull request, never the retro

#### Scenario: A further pull request is open
- **WHEN** pull request #12 of `foo` merged with a task left and a required check red, and a further pull request from the same head branch is open
- **THEN** on branch `foo` the open pull request is the change's pull request and the merged one is not read as a forced merge

### Requirement: A task done after the merge is ticked before the archive
A task that can only be done after a merge SHALL be ticked in a further pull request of the change
before its archive; after a merge with every required check green, the retro SHALL come only after
the last task is ticked on the default branch. After an owner's forced merge the retro SHALL come
with the tasks left unticked.

#### Scenario: The last task ticked in a further pull request
- **WHEN** the further pull request that ticks the last task of `foo` merges
- **THEN** `deliver-check.mjs foo` answers the retro

#### Scenario: A forced merge with a task left
- **WHEN** pull request #12 of `foo` merged with task 9.6 unticked on the default branch and `devkit-reviews` `FAILURE` on its head
- **THEN** `deliver-check.mjs foo` answers the retro and `tasks.md` on the default branch still has 9.6 unticked

### Requirement: The delivery checker waits for pending checks while merge mode is not set up
In `merge` mode, when the next step of `deliver-check.mjs` is `stop-merge-setup` and the change's
open pull request has checks still pending, `deliver-check.mjs --watch` SHALL wait for those checks
as it does at `wait-checks`, within the same minute cap, then report the contract again with the
checks' final state. While the repository is not prepared the next step SHALL stay
`stop-merge-setup`, with the same exit code.

#### Scenario: The checks finish within the cap
- **WHEN** the repository has no rule requiring `devkit-reviews`, the change's pull request is open with a check pending, and `deliver-check.mjs <id> --watch` runs
- **THEN** it returns only after one `gh pr checks <n> --watch --interval 30` ends, its report shows the checks' final state in the checks item, the next step is still `stop-merge-setup` naming what is missing, the exit code is 2, and the report says the watch ended

#### Scenario: The cap ends first
- **WHEN** the same run's checks are still pending when the minute cap ends
- **THEN** the watch is stopped at the cap, the report says it stopped after that many minutes, the checks item still lists the pending checks, and the next step is still `stop-merge-setup`

#### Scenario: No check pending
- **WHEN** the next step is `stop-merge-setup` and the change's pull request has no pending check, or there is no open pull request
- **THEN** `deliver-check.mjs <id> --watch` starts no watch and returns at once, as before this change

#### Scenario: Without the watch option
- **WHEN** the next step is `stop-merge-setup` with checks pending and `deliver-check.mjs <id>` runs without `--watch`
- **THEN** no watch is started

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

### Requirement: The delivery checker names a gh too old to read the checks
When `gh pr checks` fails because the installed `gh` does not know its `--json` or `--required`
option, the delivery checker SHALL read `gh --version` once and report the checks item blocked,
naming the installed version, or saying it is unknown, and 2.50.0, the first `gh` that reads the
checks as JSON. It SHALL call `gh --version` in no other case.

#### Scenario: A gh older than 2.50.0
- **WHEN** `gh pr checks <n> --required --json name,state,bucket,link` exits 1 with `unknown flag: --json` and `gh --version` prints `gh version 2.46.0 (2024-03-18)`
- **THEN** the checks item is blocked, its reason names `2.46.0` and `2.50.0` and says to update `gh`, and its details carry the installed version `2.46.0` and the minimum `2.50.0`

#### Scenario: A gh that does not know the required option
- **WHEN** the same call exits 1 with `unknown flag: --required`
- **THEN** the checks item is blocked with the same old-`gh` reason

#### Scenario: The version cannot be read
- **WHEN** the call fails with `unknown flag: --json` and `gh --version` fails, prints nothing, or prints a first line that is not `gh version <major>.<minor>.<patch>`
- **THEN** the checks item is blocked with the old-`gh` reason, the installed version given as unknown and the minimum as `2.50.0`

#### Scenario: Other failures keep their reason
- **WHEN** `gh pr checks` fails with an HTTP or authentication error, times out, is not installed, or exits 0 with output that is not a JSON list
- **THEN** the checks item is blocked with the same reason as before this change, its details name no `gh` version, and `gh --version` is not called

#### Scenario: Checks read normally
- **WHEN** `gh pr checks` answers a JSON list of checks
- **THEN** `gh --version` is not called

### Requirement: In the two-pull-request model only the pull request to the base branch delivers
In a project whose model is `two-prs`, a pull request SHALL be the change's own only when its base is
the configured base branch, besides the rules that already say which merged pull request is the
change's own. A merged pull request to the test branch SHALL never make the change delivered, and the
stage readout SHALL say which merge the change waits for.

#### Scenario: Only the test branch is merged
- **WHEN** the pull request to `develop` is merged and the pull request to `master` is open
- **THEN** the change is not delivered, the delivery checker does not reach the archive steps, and the stage readout names the pull request to `master` as the merge it waits for

#### Scenario: The base branch is merged
- **WHEN** the pull request to `master` is merged and the change's `tasks.md` on `master` has every task ticked
- **THEN** the change is delivered and the delivery checker answers the retro, as before this change

#### Scenario: Looked up from another branch
- **WHEN** the checkout is on `master` and the newest merged pull request that changes `openspec/changes/feat/` is the one to `develop`
- **THEN** that pull request is not taken as the change's own

#### Scenario: The readout before the test-branch merge
- **WHEN** both pull requests are open and green
- **THEN** the stage readout names the pull request to the test branch as the merge it waits for

### Requirement: An ADR number taken on the default branch is renumbered without the owner
From the implementation on, when the change's branch adds an ADR file in `docs/adr/` or
`docs/decisions/` whose four-digit number the default branch already gives another file of the same
folder, the next step SHALL hand the implementer the renumbering: each such file to the next free
number, and every reference to it in the branch's files. The owner SHALL NOT be asked. An ADR that a
change with a release note lists without a number SHALL NOT be given this step.

#### Scenario: A sibling took the number
- **WHEN** the branch adds `docs/adr/0016-a.md` and the default branch holds `docs/adr/0016-b.md` and `docs/adr/0017-c.md`
- **THEN** the next step renumbers `docs/adr/0016-a.md` to `0018`, handed to the implementer, and names both paths

#### Scenario: No clash
- **WHEN** the branch adds `docs/adr/0016-a.md` and the default branch has no other file numbered `0016` in that folder
- **THEN** no renumbering step is given

#### Scenario: The same file on both
- **WHEN** the default branch holds the same `docs/adr/0016-a.md` the branch added, after a merge
- **THEN** no renumbering step is given

#### Scenario: Two clashes
- **WHEN** the branch adds `0016-a.md` and `0017-b.md` and the default branch holds other files numbered `0016` and `0017`, its highest being `0017`
- **THEN** the step renumbers them to `0018` and `0019`, in the order of their numbers

#### Scenario: A change with a release note
- **WHEN** a change that carries `release.md` holds `docs/adr/0018-feat.md` after the delivery step and the default branch took `0018` since
- **THEN** no renumbering step is given, and the next step is `assign-release`

### Requirement: A train's pull request is never a change's own
A merged pull request whose head branch is `train/<n>` SHALL never be taken as a change's own pull
request, whatever files it changes, as an archive head is not.

#### Scenario: Looked up from the default branch
- **WHEN** the checkout is on `main` and the newest merged pull request that changes `openspec/changes/alpha/` is the one from `train/4`
- **THEN** that pull request is not taken as `alpha`'s own, and `alpha`'s own pull request is looked up among the others

### Requirement: A change carried by a merged train is delivered
In a train project, a change SHALL be delivered when the record of a merged train on the default
branch lists it as boarded at the head of its own pull request and every task of its `tasks.md` on the
default branch is ticked, whether GitHub reports that pull request as merged, open or closed.

#### Scenario: GitHub marked it merged
- **WHEN** `alpha`'s pull request is merged and the record of merged train 4 lists `alpha` at that pull request's head
- **THEN** `alpha` is delivered and the delivery checker answers its retro

#### Scenario: GitHub left it open
- **WHEN** `beta`'s pull request is open at the head the record of merged train 4 lists
- **THEN** `beta` is delivered, and the next step closes that pull request with a comment naming train 4 and its pull request before the retro

#### Scenario: A head the train did not carry
- **WHEN** `beta`'s pull request is open at a head other than the one the record of merged train 4 lists
- **THEN** `beta` is not delivered by that train and follows the ordinary steps

### Requirement: The whole suite of a train project is proven by the train
In a train project, a gate part of `tasks.md` equal to a part of the train's whole-suite command SHALL
not need a passing row in `evidence.md`; every other gate part SHALL, as before.

#### Scenario: The whole suite in the last gate
- **WHEN** the train's command is `node --test all.test.mjs && python3 check.py` and the last gate is `node --test area.test.mjs && node --test all.test.mjs`
- **THEN** the tasks item is met with a passing row for `node --test area.test.mjs` alone, and reports the other part as proven by the train

#### Scenario: Without the train
- **WHEN** the project has no train setting and the same gate
- **THEN** the tasks item needs a passing row for both parts, as before this change

#### Scenario: The change's own pull request in CI
- **WHEN** the default branch's configuration sets the train's command to `node --test all.test.mjs && python3 check.py`, and `devkit-reviews` runs on `alpha`'s own pull request, whose last gate is `node --test area.test.mjs && node --test all.test.mjs` and whose `evidence.md` has a passing row for `node --test area.test.mjs` only
- **THEN** the check passes the tasks item, reporting `node --test all.test.mjs` as proven by the train

#### Scenario: The change's own pull request in CI without the train
- **WHEN** the default branch's configuration has no train setting and the same pull request, gate and evidence
- **THEN** the check fails the tasks item, naming `node --test all.test.mjs` as having no passing row

#### Scenario: A row that names the train is not a pass
- **WHEN** `evidence.md` has, for `node --test all.test.mjs`, a row whose last cell reads `train: proven by the train record`, and the train setting that reader reads is missing
- **THEN** the tasks item is open, naming `node --test all.test.mjs` as having no passing row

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

### Requirement: The own-files exemption fails safe
A merge SHALL be exempted only when it is a merge of the base: a merge on the branch's own line,
its first parent not contained in `origin/<base>` and every other parent contained in it. With
`origin/<base>` missing, or with the head already contained in `origin/<base>`, no commit SHALL be
exempted and every verdict SHALL be the one given before this rule.

#### Scenario: No origin of the base
- **WHEN** `origin/<base>` does not resolve and a merge of the local base after R brings only unrelated product files
- **THEN** the records are stale exactly as before this rule, with the same reason

#### Scenario: A base the checkout has not fetched
- **WHEN** the branch merged a commit of the base that the local `origin/<base>` does not contain yet
- **THEN** that merge is not exempted and the records are stale as before this rule

#### Scenario: A merge of another branch
- **WHEN** a merge after R brings a branch other than the base, whose files are unrelated to the change
- **THEN** the merge is judged as before this rule and the records are stale

#### Scenario: The head is already in the base
- **WHEN** `origin/<base>` contains the head
- **THEN** no commit after R is exempted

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

### Requirement: The change folder is committed before a review round
When the delivery checker would answer `review` and `openspec/changes/<id>/` holds a modified,
staged or untracked path, it SHALL answer the `commit` step instead. That step SHALL name no path to
stage (`paths` empty), and its reason SHALL name the folder's paths. Once the folder is clean, the
checker SHALL answer what it answered before. With a clean folder, every answer SHALL stay the same.
The change loop SHALL hand this step to the commit role, as it hands any other `commit` step.

#### Scenario: Only the evidence is uncommitted
- **WHEN** the evidence is current, `code-quality-reviewer` has no verdict, and `openspec/changes/foo/evidence.md` is the only uncommitted path
- **THEN** `deliver-check.mjs foo --json` answers `next.step` `commit` with `next.paths` `[]`, and a reason that names `openspec/changes/foo/evidence.md`

#### Scenario: Only a ticked tasks.md is uncommitted
- **WHEN** the evidence is current, a reviewer is stale, and the only uncommitted change is a gate ticked in `openspec/changes/foo/tasks.md`
- **THEN** the checker answers `commit` with `paths` `[]`

#### Scenario: An untracked or staged file in the change folder
- **WHEN** the evidence is current, a reviewer is missing, and `openspec/changes/foo/proof/red-1.txt` is untracked, or staged and not committed
- **THEN** the checker answers `commit`, and its reason names `openspec/changes/foo/proof/red-1.txt`

#### Scenario: The review after the commit
- **WHEN** the folder's paths of the scenarios above are committed and nothing else changed
- **THEN** the checker answers `review` with the same reviewers and the same round it answered for the same state with the folder clean

#### Scenario: Product code dirty together with the folder
- **WHEN** `src/a.ts` and `openspec/changes/foo/evidence.md` are both uncommitted
- **THEN** the checker answers the product `commit` step with `paths` `["src/a.ts"]`, before `verify`, as before this change, and the same call answers no second `commit` step

#### Scenario: A dirty folder while the evidence is due
- **WHEN** `openspec/changes/foo/tasks.md` is uncommitted and the evidence is missing or stale
- **THEN** the checker answers `verify`, as before this change

#### Scenario: A dirty folder while a fix comes first
- **WHEN** `openspec/changes/foo/reviews/code-quality-reviewer.md` holds a current rejected verdict and is uncommitted
- **THEN** the checker answers `fix-review`, as before this change

#### Scenario: A clean change folder
- **WHEN** nothing under `openspec/changes/foo/` is uncommitted, the evidence is current and a reviewer is stale
- **THEN** the checker answers `review`, with the reviewers and the round it answered before this change

#### Scenario: Paths outside the change folder do not count
- **WHEN** the only uncommitted paths are `openspec/changes/foox/tasks.md` and `openspec/config.yaml`, the evidence is current and a reviewer is missing
- **THEN** the checker answers `review`

#### Scenario: The change loop hands the step to the commit role
- **WHEN** the delivery row of a `/devkit change` run is `commit` with `paths` `[]`
- **THEN** `change-loop.mjs next` answers an `agent` action for `devkit-core:commit-and-pr` with step `commit` and stage `delivery`, as for a `commit` step that names paths

#### Scenario: The round after the step records clean commits
- **WHEN** a review round runs after the change folder was committed by this step
- **THEN** each verdict's `Commit:` line carries no `(uncommitted changes)` mark, and the checker reads every verdict of the round as current

### Requirement: The delivery checkers never fetch
The delivery checker and the round checker that reuses its delivery rows SHALL read the base from the
local tracking ref and SHALL never fetch. Keeping the base fresh is the job of the loop that drives
the change. The header comment of each checker SHALL say that it never fetches.

#### Scenario: The delivery checker on a stale base
- **WHEN** the delivery checker runs for a change whose base's tracking ref is behind the remote
- **THEN** no fetch runs and the tracking ref stays where it was

#### Scenario: The round checker on a stale base
- **WHEN** the round checker runs for the same change
- **THEN** no fetch runs and the tracking ref stays where it was

#### Scenario: The headers say it
- **WHEN** the two checkers' header comments are read
- **THEN** each says that the checker never fetches

### Requirement: An owner's forced merge is told by the required checks
A merged own pull request of a change that is not archived and has an unticked task on the default
branch SHALL be the owner's forced merge when a required check of the default branch, or
`devkit-reviews` when it reported, is not `SUCCESS` on the pull request's head, or is absent. A check
is green only when every entry of its name concludes `SUCCESS`.

#### Scenario: devkit-reviews failed alone
- **WHEN** the default branch requires `check` and `devkit-reviews`, and the merged head has `check` `SUCCESS` and `devkit-reviews` `FAILURE`
- **THEN** the merge is forced and `devkit-reviews (FAILURE)` is one of its open items

#### Scenario: check failed alone
- **WHEN** the merged head has `check` `FAILURE` and `devkit-reviews` `SUCCESS`
- **THEN** the merge is forced and `check (FAILURE)` is one of its open items

#### Scenario: A required check is missing
- **WHEN** the default branch requires `check` and the merged head reports no `check` at all
- **THEN** the merge is forced and `check (absent)` is one of its open items

#### Scenario: devkit-reviews is not required
- **WHEN** no rule requires `devkit-reviews`, every required check is `SUCCESS`, and `devkit-reviews` did not report
- **THEN** the merge is not forced; when `devkit-reviews` reported `FAILURE` instead, it is forced

#### Scenario: A skipped required check
- **WHEN** a required check concludes `SKIPPED` or `NEUTRAL` on the merged head
- **THEN** it is not green and the merge is forced

#### Scenario: A status-context entry
- **WHEN** the merged head reports the required check `check` as a status context (`context` `check`, `state` `FAILURE`) instead of a check run
- **THEN** it is read like a check run of that name and the merge is forced with `check (FAILURE)` as one of its open items

#### Scenario: Two entries of one name, one failing
- **WHEN** the merged head has two entries named `check`, one `SUCCESS` and one `FAILURE`, and every other required check is `SUCCESS`
- **THEN** `check` is not green and the merge is forced with `check (FAILURE)` as one of its open items

#### Scenario: The checks cannot be read
- **WHEN** after pull request #12 of `foo` merged with a task left, the required checks of the default branch or the merged head's check list cannot be read, or the answer has no check list
- **THEN** `deliver-check.mjs foo` answers `next.step` `blocked`, with a reason that names pull request #12 and quotes the error, from the default branch and from branch `foo` alike; it answers neither `stop-branch` nor `implement` nor the retro, and no `mergedLeft` is reported

#### Scenario: A tasks read that fails keeps its answer
- **WHEN** the change's `tasks.md` on the default branch cannot be read after its own pull request merged
- **THEN** the pull request item is `blocked` naming the error, as before this change, and no forced merge is read

### Requirement: An owner's forced merge leads to the archive steps
A forced merge SHALL lead the delivery checker to the same steps a delivered change gets after its
merge, the release tag first when one is due, then the retro, the owner's answers, the archive, the
roadmap tick, the approved proposals and the archive pull request. It SHALL never answer
`implement`, `gate`, `fix-review`, `fix-defect`, `fix-checks`, `verify`, `review` or `stop-branch`
for it.

#### Scenario: The retro of a forced merge
- **WHEN** pull request #88 of `foo` merged with task 9.6 unticked, `devkit-reviews` `FAILURE`, and no `retro.md`
- **THEN** `deliver-check.mjs foo --json` answers `next.step` `retro`, `next.number` 88, `next.forced.count` the number of open items, and a reason that starts `PR #88 merged by the owner with ` and names that count

#### Scenario: Its contract items
- **WHEN** the same forced merge is reported
- **THEN** the tasks item and the checks item are `open`, naming the open tasks, gates and checks, the other items read as checked before the merge, and the exit code is 1

#### Scenario: A release the forced merge bumped
- **WHEN** the forced merge bumped the release file and `origin` has no tag for that version
- **THEN** the next step is `tag-release`, before the retro

#### Scenario: After the owner's answers
- **WHEN** every retro proposal of the forced merge has the owner's answer and the change is still active
- **THEN** the next step is `archive`, and once the folder is archived on `chore/archive-foo`, `tick-roadmap` when the roadmap lists it unticked, then `open-archive-pr`

#### Scenario: The forced retro from the change's own branch
- **WHEN** the checkout is on branch `foo`, pull request #88 of `foo` merged as a forced merge, and no open pull request shares its head
- **THEN** the next step is `retro` for #88, never `implement` or `open-pr`

#### Scenario: The forced retro from another change's branch
- **WHEN** the checkout is on the branch of another change and `deliver-check.mjs foo` runs after the forced merge of #88
- **THEN** the next step is `retro` for #88, never `stop-branch`

#### Scenario: A retro proposal not answered
- **WHEN** the retro of the forced merge holds a proposal without the owner's answer
- **THEN** the next step is `stop-retro-answers`

#### Scenario: Nothing is written
- **WHEN** `deliver-check.mjs foo` runs on a forced merge
- **THEN** `tasks.md`, `readiness.md`, `approval.md`, `evidence.md` and every file under `reviews/` of the change are byte-identical afterwards

#### Scenario: Two pull requests, the base one forced
- **WHEN** in a `two-prs` project the pull request to the base branch (the default branch) merged with task 1.2 unticked and `devkit-reviews` `FAILURE`, and the pull request to the test branch merged too
- **THEN** `deliver-check.mjs foo` answers the retro with `forced` set for the base pull request, and the pull request to the test branch is never read as a forced merge

### Requirement: The open items of a forced merge are named
The open items of a forced merge SHALL be each unticked task of the change's `tasks.md` on the
default branch, each required check that is not green, and each gate file (`evidence.md`, each
required reviewer's `reviews/<reviewer>.md`, and any other reviewer file present) that does not hold
a passing verdict current at the merged head. The reason SHALL say `<N> items open`; N is at least
2, one task and one check.

#### Scenario: Evidence that is missing or not passed
- **WHEN** the merged head has no `evidence.md`, or one whose stage header result is not `passed`
- **THEN** `evidence.md` is an open item, naming why

#### Scenario: Evidence recorded before a product change
- **WHEN** the `Commit:` of `evidence.md` at the merged head is an ancestor of it and a file outside `openspec/` changed between the two
- **THEN** `evidence.md` is an open item naming that file; when only files under `openspec/` changed, or the change has a release note in a project that names `devkit.release_tag` and every other changed file differs between the two only in release lines, it is not

#### Scenario: A review that did not pass
- **WHEN** `reviews/code-quality-reviewer.md` is missing at the merged head, or its `Verdict:` is `REJECTED`, or its approved verdict was recorded before a product change
- **THEN** that file is an open item, naming why

#### Scenario: An approved verdict with an undisposed finding
- **WHEN** an approved or declined `reviews/<name>.md` at the merged head lists a `[blocking]` or `[important]` finding with no disposition (no `refuted: <evidence>`, no `fixed in <sha>` of a commit in the merged head's history), and a commit between its `Commit:` and the merged head touches a path outside the change's own review record (`reviews/`, `review.md`, `evidence.md`)
- **THEN** that file is an open item naming its commit as behind the merged head and the file that changed; when only the change's own review record changed between the two, it is not an open item

#### Scenario: A fixed-in commit is in the merged head's history
- **WHEN** a finding carries `fixed in <sha>` and the compare `<sha>...<merged head>` answers `ahead` or `identical`
- **THEN** the finding is disposed; when it answers `behind` or `diverged`, or the sha is not found (404), the finding stays undisposed and the verdict follows "An approved verdict with an undisposed finding"

#### Scenario: A fixed-in commit that cannot be checked
- **WHEN** the compare `<sha>...<merged head>` of a `fixed in <sha>` finding fails for a reason other than not found
- **THEN** `deliver-check.mjs foo` answers `next.step` `blocked`, quoting the error, from the default branch and from branch `foo` alike

#### Scenario: A verdict recorded on another line of history
- **WHEN** the `Commit:` of `evidence.md` or of a review file at the merged head is not an ancestor of the merged head
- **THEN** that file is an open item naming its commit as not an ancestor of the merged head

#### Scenario: A verdict recorded too far behind to read
- **WHEN** the compare of the `Commit:` of `evidence.md` or of a review file with the merged head lists 300 files or more
- **THEN** that file is an open item naming its commit as too far behind the merged head to read

#### Scenario: The gate files cannot be read
- **WHEN** reading a gate file or the `reviews/` folder at the merged head fails for a reason other than not found, or answers a folder where a file is expected or a file where the folder is expected
- **THEN** `deliver-check.mjs foo` answers `next.step` `blocked`, quoting the error, from the default branch and from branch `foo` alike

#### Scenario: The count
- **WHEN** a forced merge has task 9.6 unticked, `devkit-reviews` `FAILURE`, and `evidence.md` and `reviews/code-quality-reviewer.md` without a passing verdict at its head
- **THEN** the reason says `4 items open` and `next.forced.items` lists those four, tasks first, then checks, then gate files

#### Scenario: The step's commit at a forced merge
- **WHEN** a change with a release note, in a project that names `devkit.release_tag`, is merged by force, its passed evidence and its approved reviews record commit R, and the only later commit is the `assign-release` step's, which changes the manifests' versions, `CHANGELOG.md`, the CI pins, the change's ADR renamed to its number and the citations of it
- **THEN** no `evidence.md` and no `reviews/<reviewer>.md` is among the open items

#### Scenario: The step's commit also edits a sentence at a forced merge
- **WHEN** the same step's commit also changes a sentence of `docs/openspec-flow.md` that is not a citation
- **THEN** `evidence.md` and each approved review are open items, each naming R as behind the merged head, which changes `docs/openspec-flow.md`

#### Scenario: A product commit after the step's commit at a forced merge
- **WHEN** a commit after the step's changes `plugins/x.mjs`
- **THEN** `evidence.md` is an open item naming R as behind the merged head, which changes `plugins/x.mjs`

#### Scenario: No note or no release tag at a forced merge
- **WHEN** the compare from R lists the same files as the step's commit, and the change has no `release.md` at the merged head, or the project's `openspec/config.yaml` there names no valid `devkit.release_tag`
- **THEN** `evidence.md` and each approved review are open items naming the first of those files, as before this rule

#### Scenario: A rejected review or an undisposed finding across the step's commit
- **WHEN** a noted change's compare from R lists only the step's files, and one review's `Verdict:` is `REJECTED` while another is approved but lists an undisposed finding
- **THEN** both are open items, the rejected one naming its verdict and the other naming R as behind the merged head and the first file outside the change's own review record

#### Scenario: A file of the release comparison cannot be read
- **WHEN** for a noted change the read of `release.md` or `openspec/config.yaml` at the merged head, of a changed file at R or at the merged head, or of an ADR folder fails for a reason other than not found, or answers a file with no content
- **THEN** `deliver-check.mjs foo` answers `next.step` `blocked`, quoting the error, from the default branch and from branch `foo` alike, and never reads the gate file as current

### Requirement: A merged pull request is found from any checkout
The delivery checker SHALL find the change's merged own pull request with its branch deleted on
GitHub, from the change's own branch, the default branch, an archive branch or any other branch. When
the list of the newest 100 merged pull requests is full and holds none, it SHALL look for it by the
commits of the default branch that changed the change's `tasks.md`, newest first, through the pull
requests each commit belongs to. It reads the newest 10 such commits.

#### Scenario: On the change's own branch, the branch deleted
- **WHEN** the checkout is on branch `foo`, GitHub deleted it, and `gh pr view` finds no pull request while `gh pr list --head foo --state all` holds merged #88
- **THEN** #88 is the change's pull request and a forced merge of it answers the retro

#### Scenario: Older than the newest 100 merged pull requests
- **WHEN** the checkout is on the default branch, the list of the newest 100 merged pull requests is full and none is the change's own, and the newest commit of the default branch that changed `openspec/changes/foo/tasks.md` belongs to merged #12, the change's own
- **THEN** #12 is found and the delivery is judged on it

#### Scenario: A commit of an archive or another base
- **WHEN** the pull requests a commit belongs to are an archive pull request or a pull request to another base
- **THEN** they are skipped, and when no commit gives an own pull request the change has none

#### Scenario: A list that is not full
- **WHEN** fewer than 100 merged pull requests exist and none is the change's own
- **THEN** the change has no merged pull request and no commit of the default branch is read

#### Scenario: The commits cannot be read
- **WHEN** the list of the newest 100 merged pull requests is full and holds none of the change's own, and reading the commits of the default branch or the pull requests of a commit fails
- **THEN** `deliver-check.mjs foo` answers `next.step` `blocked`, with a reason that quotes the error, from the default branch and from another change's branch alike, and never `stop-branch`

### Requirement: A task marked for the conducting session is not the implementer's
A task of `tasks.md` whose description starts with `Conductor:` SHALL be the conducting session's.
The delivery checker SHALL give the step `conductor-task` when a phase's first open task carries the
marker, SHALL stop an implementer hand-off of that phase before the first open marked task, and SHALL
count a marked task done only when it is ticked.

#### Scenario: The phase's next task is the session's
- **WHEN** the first open task of phase 2 starts with `Conductor:`
- **THEN** the next step is `conductor-task` naming phase 2 and the open marked tasks that lead the phase

#### Scenario: An implementer task before a marked task
- **WHEN** phase 2's open tasks are 2.1, then 2.2 marked `Conductor:`, then 2.3
- **THEN** the next step is `implement` for phase 2 with `stopAt` 2.2

#### Scenario: A phase with no marked task
- **WHEN** no open task of phase 2 carries the marker
- **THEN** the next step is `implement` for phase 2 with no `stopAt`, as before

#### Scenario: A marked task holds the gate
- **WHEN** every task of phase 2 is ticked but one marked `Conductor:`
- **THEN** the next step is `conductor-task`, not the phase's gate, and the delivery contract lists that task as unticked

#### Scenario: The marker only at the start
- **WHEN** a task's description holds `Conductor:` after its first word
- **THEN** the task is an ordinary task

### Requirement: The review round limit is two plus the rounds the owner authorized
The delivery checker SHALL stop at `stop-review-deadlock` when a review rejects, at the current commit or
gone stale after a later commit, and `review.md`'s last consensus is a failure at the round limit: 2 plus
the code-review rounds the owner authorized, a round authorized for a conflict resolution's review not
counted. Below the limit, a re-review after a failed round SHALL be the next round, carrying the limit
when above 2.

#### Scenario: No authorization
- **WHEN** nothing is recorded and `review.md` ends at `Consensus: FAIL (round 2/2)` with a current rejected review
- **THEN** the next step is `stop-review-deadlock`, and no `review` step carries a `limit`

#### Scenario: One authorization
- **WHEN** one authorized round is recorded and `review.md` ends at `Consensus: FAIL (round 2/2)` with a current rejected review
- **THEN** the next step is `fix-review`, and once the fix stales the rejected review, `review` with round 3 and limit 3

#### Scenario: The authorized round failed too
- **WHEN** one authorized round is recorded and `review.md` ends at `Consensus: FAIL (round 3/3)` with a current rejected review
- **THEN** the next step is `stop-review-deadlock`

#### Scenario: A round authorized for the resolution
- **WHEN** one round authorized for a conflict resolution's review is recorded and `review.md` ends at `Consensus: FAIL (round 2/2)` with a current rejected review
- **THEN** the next step is `stop-review-deadlock`

#### Scenario: A record that cannot be read
- **WHEN** the record of declared steps cannot be read
- **THEN** the limit is 2

#### Scenario: A fix committed after the last round failed
- **WHEN** nothing is recorded, `review.md` ends at `Consensus: FAIL (round 2/2)`, and a later product commit makes the rejected review stale
- **THEN** the next step is `stop-review-deadlock` naming that reviewer, and no `review` step is given until the owner's words for one more round are recorded

#### Scenario: Stale approvals after the last round failed
- **WHEN** `review.md` ends at `Consensus: FAIL (round 2/2)` and every verdict, now stale, approves or declines
- **THEN** the next step is `review` at round 1, as before

### Requirement: A change states its release in a note when its project names a release file
In a project that names `devkit.release_tag`, a change SHALL state its release in
`openspec/changes/<id>/release.md`: a `packs:` list (each pack with `patch`, `minor` or `major`; an
empty list is no release), an optional `marketplace:` then `release:` bump, a changelog title line and
a body. One reader SHALL read it for the checker and the step. Without `devkit.release_tag` the file
SHALL be ignored.

#### Scenario: A complete note
- **WHEN** `release.md` lists `devkit-openspec: minor` and `devkit-core: patch`, no `marketplace:` line, and a `## <title>` line followed by a body
- **THEN** the note is read with those two bumps, a marketplace bump of `minor` (the largest pack bump), that title and that body

#### Scenario: An empty packs list
- **WHEN** `release.md` says `packs: []` and has no `marketplace:` or `release:` line
- **THEN** the note is read as no release, and no changelog title or body is required

#### Scenario: No release file setting
- **WHEN** the project names no `devkit.release_tag` and a change carries a `release.md` with a malformed field
- **THEN** the delivery checker answers exactly what it answered before this rule, and no step reads the file

### Requirement: A malformed release note is refused naming the field
A release note the reader cannot read SHALL be refused by the delivery checker (`blocked`) and by the
delivery step (exit 2) with one plain message that starts `release.md:` and names the field. An empty
file SHALL be refused as having no `packs:` line; a last line with no newline SHALL be read as if it
had one. A note the project cannot release SHALL be refused the same way: a pack the project does not
have, and a `marketplace:` bump in a project with no `.claude-plugin/marketplace.json`.

#### Scenario: A malformed field
- **WHEN** `release.md` has no `packs:` line, a bump other than `patch`, `minor` or `major`, a pack named twice, the fields out of order, an unknown line before the title, no title or no body for a release, a body that opens a code fence it never closes, or a body line outside a code fence that starts `## ` (a heading the changelog reads as a version)
- **THEN** the delivery checker answers `blocked` with a reason that starts `release.md:` and names that field, and the delivery step exits 2 with the same message

#### Scenario: An empty or unterminated file
- **WHEN** `release.md` is empty, or its last line has no newline
- **THEN** the empty file is refused as having no `packs:` line, and the file without a final newline is read as if it had one

#### Scenario: A pack the project does not have
- **WHEN** every task is ticked and `release.md` lists `devkit-nope: patch`, a name no `plugins/<dir>/.claude-plugin/plugin.json` has
- **THEN** the delivery checker answers `blocked` with a reason that starts `release.md: packs:` and names `devkit-nope`, and the delivery step exits 2 with the same message

#### Scenario: A marketplace bump with no marketplace
- **WHEN** every task is ticked, `release.md` says `marketplace: minor`, and the project has no `.claude-plugin/marketplace.json`
- **THEN** the delivery checker answers `blocked` with a reason that starts `release.md: marketplace:`, and the delivery step exits 2 with the same message

### Requirement: A change with a release note leaves the release lines as the base has them
For a change with a release note, the delivery checker SHALL accept a branch whose release lines
equal those of its merge base with the base, or what the delivery step computes from that merge base
and the note, and SHALL refuse any other with `release lines edited by hand:` and the paths. The
release lines are the pack and marketplace versions, `CHANGELOG.md`, the CI pins, the release file's
`version`, and the names and citations of the unnumbered ADRs `decisions.md` lists.

#### Scenario: The base's lines
- **WHEN** a change with a note bumps nothing on its branch and adds `docs/adr/<id>.md`
- **THEN** the delivery checker raises no release refusal

#### Scenario: A version written by hand
- **WHEN** the same branch also changes the `version` of `plugins/a/.claude-plugin/plugin.json`
- **THEN** the delivery checker answers `blocked` with `release lines edited by hand: plugins/a/.claude-plugin/plugin.json`

#### Scenario: Numbers the step wrote
- **WHEN** the branch holds exactly what the delivery step wrote from its merge base and its note
- **THEN** the delivery checker raises no release refusal

#### Scenario: Half of what the step writes
- **WHEN** the branch holds the versions the step computes but its ADR still has no number
- **THEN** the delivery checker refuses it as release lines edited by hand, naming the ADR path

### Requirement: A release line the step wrote is known by the step's own record
For a change with a release note, a release line whose head value is the merge base's SHALL be read
as the base's, even when the step's record holds it too. Otherwise a line whose head value the
step's own record holds SHALL be read as the step's, for the step to number again, and never refused
as edited by hand. The record SHALL be read per line, each line from the newest recorded commit that
changed it. A value no recorded commit wrote keeps the refusal.

#### Scenario: The base merged by hand after the step refused a conflict
- **WHEN** the step numbered the branch `devkit-openspec` 1.1.0 and `docs/adr/0002-feat.md`, the base then released 1.1.0 and took `0002` for `docs/adr/0002-other.md`, and a person merged the base by hand, resolving a conflict in `src/a.ts` and taking the base's side of every release file
- **THEN** the delivery checker raises no release refusal and the next step is `assign-release`

#### Scenario: A version both sides released
- **WHEN** the step's record wrote `devkit-openspec` 1.1.0, the base released 1.1.0 too, and a person merged the base by hand as above
- **THEN** the manifest reads as the merge base's, the step gives none of its text back, and the step then writes the version it computes from the base

#### Scenario: A number the step kept across a later step commit
- **WHEN** the step numbered `docs/adr/0002-feat.md`, the base then released `devkit-openspec` 1.1.0 with no ADR, the step ran again in a merge commit that kept `0002` without renaming it, and the base then took `0002` for `docs/adr/0002-other.md` and changed `src/a.ts`, so the step exited 2 naming `src/a.ts` and a person merged the base by hand as above
- **THEN** the step does not refuse the branch as edited by hand: it gives back the `0002` the first step commit wrote and exits 0, and the branch holds `docs/adr/0003-feat.md`, the base's `docs/adr/0002-other.md` as it was, `devkit-openspec` 1.2.0, every citation the step had written naming `0003`, and the release assigned and current

#### Scenario: A number the step never wrote
- **WHEN** the same merged branch also sets a version the step's recorded commit did not write
- **THEN** the delivery checker answers `blocked` with `release lines edited by hand:` naming that manifest

#### Scenario: No record
- **WHEN** the step's commit carries no record, as one made before this rule, and the branch was merged by hand as above
- **THEN** the delivery checker refuses it as release lines edited by hand, naming `docs/adr/feat.md`

### Requirement: The release is never judged without the base
For a change with a release note, when `origin/<base>` is missing, so the release lines cannot be
computed, the delivery checker SHALL answer `blocked` naming the fetch to run, and SHALL never pass
the release.

#### Scenario: No base to compute from
- **WHEN** a change with a note has every task ticked and the clone has no `origin/main`, its base
- **THEN** the delivery checker answers `blocked` with a reason that names `origin/main` and `git fetch origin main`, and gives no step after it

### Requirement: A change with neither a note nor a bump of its own is refused
In a project that names `devkit.release_tag`, once every task of a change is ticked, the delivery
checker SHALL refuse with a reason that starts `no release:` a change with no release note whose
branch changes a file of a pack whose manifest version it did not change, or whose `decisions.md`
lists an ADR without a number. A change with a note, its `packs:` list empty included, SHALL NOT be
refused for this.

#### Scenario: A pack changed with no release
- **WHEN** a change with no note changes `plugins/a/hooks/x.mjs` and leaves `plugins/a/.claude-plugin/plugin.json` at its merge base's version
- **THEN** the delivery checker answers `blocked` with a reason that starts `no release:` and names `plugins/a`

#### Scenario: A change opened before release notes
- **WHEN** a change with no note changes `plugins/a/hooks/x.mjs` and bumps `plugins/a/.claude-plugin/plugin.json`
- **THEN** no release refusal is given, and the change is delivered by the rule it had before

#### Scenario: A note that releases nothing
- **WHEN** a change whose note says `packs: []` changes `plugins/a/hooks/x.mjs`
- **THEN** no release refusal is given

#### Scenario: An unnumbered ADR with no note
- **WHEN** a change with no note lists `docs/adr/<id>.md` in its `decisions.md`
- **THEN** the delivery checker answers `blocked` with a reason that starts `no release:` and names that path

### Requirement: The plan approval covers the release note
For a change that carries a release note, on a script with a readiness stage or on the short script
from its flow version 3, the recorded plan approval SHALL hold the hash of the note it approved, and
the delivery checker SHALL ask the owner's approval again (`stop-plan-approval`) whenever the note's
hash differs from the recorded one, whether or not a task is ticked, with the reason `release note
changed after approval`. An approval recorded for a change with no note SHALL be read as before.

#### Scenario: The note edited after the approval
- **WHEN** `approval.md` records the hash of `release.md`, tasks are ticked, and `release.md` then changes
- **THEN** the next step is `stop-plan-approval` with the reason `release note changed after approval` and the new hash in its `release` field

#### Scenario: A note added after the approval
- **WHEN** `approval.md` records no note and the change now carries `release.md`
- **THEN** the next step is `stop-plan-approval` with the same reason

#### Scenario: No note
- **WHEN** a change with no `release.md` has an approval with no note line
- **THEN** the approval is read exactly as before this rule

#### Scenario: The short script's note
- **WHEN** a `devkit-lite` change on flow version 3 in a project that names `devkit.release_tag` has an `approval.md` that records the plan's digest and the hash of `release.md`, a task is ticked, and `release.md` then changes
- **THEN** the next step is `stop-plan-approval` with the reason `release note changed after approval`, `readiness` null and the new hash in its `release` field

### Requirement: A plan revised with its note after the start goes back to the readiness review
The stage checker's test of whether the owner approved the current readiness review, which decides
that a plan revised after the work started goes back to its gates, SHALL read the plan approval
without the release note, so a plan revised together with its note goes back to the readiness review
first, and the note is asked at the approval that follows it.

#### Scenario: A plan and its note revised after the work started
- **WHEN** a task is ticked, `approval.md` records the readiness hash, the plan's digest and the note's hash, and `design.md` and `release.md` both changed since
- **THEN** the plan readiness is reported stale with the reason `plan-revised` and is the next stage, and once it passed again the next step is `stop-plan-approval` carrying the readiness hash, the plan's digest and the note's hash

#### Scenario: Only the note revised after the work started
- **WHEN** a task is ticked, `approval.md` records the readiness hash, the plan's digest and the note's hash, and only `release.md` changed since
- **THEN** the plan readiness stays passed, and the next step is `stop-plan-approval` with the reason `release note changed after approval`

### Requirement: With no train the release is assigned by one step before the merge
In a project that names `devkit.release_tag` and sets no delivery train, for a change with a release
note the delivery checker SHALL answer `assign-release` in place of `update-branch` or the conflict
stop when the branch is behind or in conflict with the base, and, once every other item is met,
before `enable-auto-merge`, `wait-merge`, `ready` or `ready-base` until the branch holds the base and
the release computed from it. A train project SHALL never be answered `assign-release`.

#### Scenario: The last step before the merge
- **WHEN** a change with a note has every item met in `merge` mode, holds `origin/<base>`, and its release lines are the base's
- **THEN** the next step is `assign-release`, not `enable-auto-merge`, and after the step's commit and a push the next step is `enable-auto-merge`

#### Scenario: The base moved after the assignment
- **WHEN** a change whose branch holds the assigned release falls behind a base that released another change
- **THEN** the next step is `assign-release`

#### Scenario: Auto-merge on while the release is not current
- **WHEN** a change with a note has auto-merge on, GitHub does not report its branch behind the base, and the base has released another change since the branch's assignment
- **THEN** the next step is `assign-release`, not `wait-merge`

#### Scenario: The pull request in conflict with the base
- **WHEN** a change with a note and no train has its pull request reported in conflict with the base, and that conflict is the only thing item 5 is blocked for
- **THEN** the next step is `assign-release` with `conflict` true, not `blocked` with the conflict, and for a branch only behind the base it is `assign-release` with no `conflict`

#### Scenario: A train project
- **WHEN** the project sets `devkit.delivery.train`
- **THEN** no change is answered `assign-release`, and a noted change boards with its release lines as the base has them

### Requirement: The release step merges the base and commits only release lines
The delivery step SHALL merge `origin/<base>` when the branch is behind it, resolving release lines
by rule and keeping no branch-written number, then write the release lines from the note and commit
only them (and the merge). It SHALL never push. A merge it cannot resolve SHALL be undone, leaving the
branch at its old head, and the step SHALL exit 2 with the paths. In a project that names no
`devkit.release_tag` the step SHALL exit 3, a setup error, and write nothing.

#### Scenario: A base that released another change
- **WHEN** the branch holds an assigned release and the base since released the same pack
- **THEN** the step exits 0, the branch holds the base's release plus the note's bumps, and no conflict was left for anyone to resolve

#### Scenario: Two changes in a row
- **WHEN** two changes with notes bump the same pack and merge one after the other with no train
- **THEN** the second takes the version after the first's, and neither branch ever conflicts on a release line

#### Scenario: A conflict outside the release lines
- **WHEN** the merge of the base conflicts in `src/a.ts`
- **THEN** the step exits 2 naming `src/a.ts`, the branch is at its old head and no merge is in progress

#### Scenario: A project with no release file setting
- **WHEN** `release-merge.mjs --assign --base main` runs in a project that names no `devkit.release_tag`
- **THEN** it exits 3 with a message naming `devkit.release_tag`, and no file and no commit is written

### Requirement: The release step records what it wrote and numbers again after a merge by hand
The delivery step SHALL record in its own commit's message the change, the release files, the ADR
renames and the citation paths it wrote. After the base was merged by hand, the step SHALL give back
only the numbers its record names, each found by the text around it where a whole-text merge of the
path conflicts, and number the branch above the base. When a number it wrote cannot be found once
that way, the step SHALL exit 2 naming the path and leave the branch as it was.

#### Scenario: The step after a merge by hand
- **WHEN** the step numbered the branch `devkit-openspec` 1.1.0 and `docs/adr/0002-feat.md`, the base then released 1.1.0 with `docs/adr/0002-other.md` and changed `src/a.ts`, the step exited 2 naming `src/a.ts`, and a person merged the base by hand, resolving `src/a.ts` and taking the base's side of every release file
- **THEN** the step exits 0, the branch holds `docs/adr/0003-feat.md`, `devkit-openspec` 1.2.0 with its changelog entry above the base's 1.1.0, every citation the step had written names `0003`, and the release reads assigned and current

#### Scenario: The step's record
- **WHEN** the step commits
- **THEN** the commit's subject is as before and its message ends with the trailers `Release-change: <id>`, one `Release-line:` per release file it wrote, one `Release-adr: <from> -> <to>` per record it renamed and one `Release-citation:` per path whose citations it rewrote

#### Scenario: Words added beside a citation the step wrote
- **WHEN** the branch was merged by hand as above, and a person then added words in `docs/x.md` beside the citation the step had written (`see ADR 0002` became `see ADR 0002 and its notes`)
- **THEN** the step exits 0, and `docs/x.md` reads `see ADR 0003 and its notes`

#### Scenario: A citation the step wrote, changed after its record
- **WHEN** the branch was merged by hand as above, and a person then changed in `docs/x.md` the citation the step had written (`see ADR 0002` became `see the record 0002`)
- **THEN** the step exits 2 with `cannot give back the numbers the step wrote in docs/x.md`, writes nothing, and the branch's head and tree are as they were before the run

#### Scenario: A citation on a one-line list the base extended
- **WHEN** the step wrote `ADR 0002` on the one-line list `ADRs: docs/adr/ (0001 first; ADR 0002 the rule)` of `docs/context.yaml`, the base then added `; 0002 other` to that line and took `0002`, and the base was merged by hand keeping both entries on the line
- **THEN** the step exits 0 with `docs/adr/0003-feat.md`, the line reads `ADRs: docs/adr/ (0001 first; ADR 0003 the rule; 0002 other)`, and the release reads assigned and current, with no give-back by hand

#### Scenario: The base's entry with the same number on the same line
- **WHEN** the same, but the base wrote its entry `; ADR 0002 other` and the merge by hand left the line `ADRs: docs/adr/ (0001 first; ADR 0002 the rule; ADR 0002 other)`
- **THEN** the step exits 0, and the line reads `ADRs: docs/adr/ (0001 first; ADR 0003 the rule; ADR 0002 other)`

#### Scenario: A citation the merge dropped where the base cites its own number
- **WHEN** the same base entry `; ADR 0002 other`, and the merge by hand left the base's line `ADRs: docs/adr/ (0001 first; ADR 0002 other)`
- **THEN** the step exits 2 with `cannot give back the numbers the step wrote in docs/context.yaml`, writes nothing, the branch's head and tree are as they were, and the base's `ADR 0002` is not touched

### Requirement: An unnumbered ADR is numbered at the delivery
A change with a release note SHALL name each ADR it adds `<folder>/<slug>.md` and cite it
`ADR [<slug>]`. The delivery step and the train's join SHALL rename each such file `decisions.md`
lists to `<folder>/<NNNN>-<slug>.md`, the next free numbers of that folder on the base in listed
order, and rewrite its citations outside `openspec/changes/` and in `openspec/changes/<id>/`, except
its `release.md` and the `- ADR:` lines of its `decisions.md`. No other change folder SHALL change.

#### Scenario: One ADR
- **WHEN** the base's highest ADR is `0026` and the change adds `docs/adr/feat.md`, cited `ADR [feat]` in `docs/x.md`, and its own `design.md` says `ADR [feat]` and links `[the record](../../../docs/adr/feat.md)`
- **THEN** the file becomes `docs/adr/0027-feat.md`, `docs/x.md` says `ADR 0027`, `design.md` says `ADR 0027` and links `../../../docs/adr/0027-feat.md`, and the readiness, approval, reviews and evidence stay current

#### Scenario: Two ADRs of one change
- **WHEN** the change's `decisions.md` lists `docs/adr/feat.md` then `docs/adr/feat-store.md`, the second cites the first as `ADR [feat]` and `(feat.md)`, and the base's highest ADR is `0026`
- **THEN** they become `0027-feat.md` and `0028-feat-store.md`, the second says `ADR 0027` and `(0027-feat.md)`, every `ADR [feat-store]` becomes `ADR 0028` and none becomes `ADR 0027`, and the record of `assign-release`'s commit names the two renames in that order

#### Scenario: The step's own inputs keep their text
- **WHEN** the change's `decisions.md` holds the line ``- ADR: `docs/adr/feat.md` — the rule`` and a sentence `See ADR [feat].`, and its `release.md` body says `Record: ADR [feat].`
- **THEN** after the numbering the `- ADR:` line and `release.md` are as written, the sentence says `See ADR 0027.`, and the `CHANGELOG.md` entry says `Record: ADR 0027.`

#### Scenario: Another change's folder and the archive
- **WHEN** `openspec/changes/other/notes.md` and `openspec/changes/archive/2026-01-01-old/notes.md` each cite `ADR [feat]` and `docs/adr/feat.md`
- **THEN** neither file changes

#### Scenario: The project's settings file
- **WHEN** the context of `openspec/config.yaml` lists `ADR [feat] the rule`
- **THEN** after the numbering it lists `ADR 0027 the rule`

#### Scenario: A foreign slug in the change's own folder
- **WHEN** the change's own `design.md` says `Builds on ADR [other]`, `docs/x.md` says the same, and the base holds `docs/adr/0028-other.md`
- **THEN** `docs/x.md` says `ADR 0028` and the change's `design.md` still says `ADR [other]`

### Requirement: A citation lives in every text file but tests and fixtures
The files that hold ADR citations SHALL be every tracked text file outside `openspec/changes/`
except test files and fixtures: a name matching `*.test.*` or `*-fixtures.*`, or a file under a
`test` or `tests` folder. They SHALL be read on the lines a branch adds for its citations, whole
for a citation still standing. The rewrite, the numbers a later run or a join gives back and the
release edit that stales nothing SHALL read them whole and the numbered change's own folder but
its `release.md`.

#### Scenario: A citation in a source file
- **WHEN** the base's highest ADR is `0026` and `plugins/a/hooks/x.mjs` holds the comment `// see ADR [feat]`
- **THEN** the comment says `// see ADR 0027` after the numbering

#### Scenario: A test fixture
- **WHEN** `plugins/a/hooks/x.test.mjs`, `plugins/a/hooks/x-fixtures.mjs` and `tests/a.md` each hold the text `ADR [feat] in docs/adr/feat.md`
- **THEN** none of them changes, and none is read as a citation still standing

#### Scenario: A test literal edited by hand
- **WHEN** a commit after the recorded evidence changes the literal `docs/adr/feat.md` to `docs/adr/0002-feat.md` in `plugins/a/hooks/x.test.mjs` and nothing else
- **THEN** the evidence is stale, naming that commit and that file

#### Scenario: The change's own folder is given back and numbered again
- **WHEN** `assign-release` wrote `ADR 0027` in the change's own `design.md` and in `docs/x.md`, and the branch then merges a base that numbered another record `0027`
- **THEN** the next run gives both back and writes `ADR 0028` in both, with no other edit of `design.md`

#### Scenario: An illustrative citation the base already holds
- **WHEN** a spec of `openspec/specs/` holds on the base an illustrative citation of the slug `feat`, the base has no `docs/adr/<NNNN>-feat.md`, and the branch adds only an unrelated line to that spec
- **THEN** that citation is not read as the change's: the delivery checker does not answer `blocked` for it, and neither the step nor the join refuses the change

#### Scenario: An added citation read whatever git's diff settings say
- **WHEN** the repository or the environment sets `diff.external`, `GIT_EXTERNAL_DIFF`, a textconv driver, `color.ui=always` or a `-diff` attribute for a spec of `openspec/specs/`, and the branch adds to that spec a line citing the slug `other`, with no `docs/adr/<NNNN>-other.md` on the base
- **THEN** that citation is read as the change's: the delivery checker of a project with no train answers `blocked` for it, and the step and the join refuse the change

#### Scenario: A diff of the added lines that fails
- **WHEN** the `git diff` that lists the changed files or reads their added lines exits non-zero, as it does with a `diff.orderFile` that names a missing file
- **THEN** the release state is an error naming git's failure, not an empty list of citations: the delivery checker answers `blocked` with it, and the step and the join refuse the change

#### Scenario: A changed file the scan cannot read
- **WHEN** the branch adds the line `Amends ADR [other].` to `docs/spec.md`, whose text at the head is over the 64 MiB read buffer of `git show`
- **THEN** the release state is an error that reads `cannot read the ADR citations: git show cannot read docs/spec.md at the head`: the delivery checker answers `blocked` with it, and `--assign` and the train's join exit 2 with it, commit nothing and leave the worktree as it was

#### Scenario: A binary file over the read buffer
- **WHEN** the branch changes `docs/data.md`, whose text at the head holds a NUL byte and is over the 64 MiB read buffer
- **THEN** the release state is the same error, naming `docs/data.md`, and the delivery is blocked in the same way

#### Scenario: Paths the scan skips
- **WHEN** the branch deletes `docs/old.md`, moves `docs/a.md` to `docs/b.md`, changes the gitlink `vendor/lib`, or changes `docs/c.md` to a text under the buffer that holds a NUL byte
- **THEN** none of these paths makes the release state an error, and none is read for citations but `docs/b.md`, whose lines are added

### Requirement: The file form of a citation is rewritten only where it names an ADR folder's file
The citation form `<slug>.md` SHALL be rewritten to `<NNNN>-<slug>.md`, and masked back, only where
it names a file of an ADR folder: its folder part ends in `adr/` or `decisions/`, or it has no folder
part and stands in a file of `docs/adr/` or `docs/decisions/`. A document elsewhere that shares the
slug's name SHALL keep every link to it.

#### Scenario: A document with the change's name
- **WHEN** the base's highest ADR is `0026`, the change `roles` adds `docs/adr/roles.md`, `docs/x.md` links `docs/roles.md` and `adr/roles.md`, and `docs/adr/0010-y.md` links `(roles.md)`
- **THEN** after the numbering `docs/x.md` still links `docs/roles.md`, its `adr/roles.md` link names `adr/0027-roles.md`, and `docs/adr/0010-y.md` links `(0027-roles.md)`

### Requirement: The numbering refuses a slug taken and a citation not landed
The delivery step and the train's join SHALL refuse, naming the slug, an ADR whose slug another file
of `docs/adr/` or `docs/decisions/` already has, and a citation `ADR [<other>]` of an ADR the base
has not numbered; once the base numbers it, the citation SHALL be rewritten to that number. With no
train, the delivery checker SHALL answer `blocked` for such a citation once every task is ticked, so
the step is not handed a numbering it must refuse.

#### Scenario: A slug the base already has
- **WHEN** the change adds `docs/adr/feat.md` and the base holds `docs/adr/0031-feat.md`
- **THEN** the step exits 2 naming `feat` and both paths, and nothing is renamed

#### Scenario: A citation of another change's ADR
- **WHEN** the change cites `ADR [other]` and the base has no `docs/adr/<NNNN>-other.md`
- **THEN** the step exits 2 with a message naming `other`

#### Scenario: A citation in a source comment
- **WHEN** a changed `plugins/a/hooks/x.mjs` holds the comment `// amends ADR [other]` and the base has no `docs/adr/<NNNN>-other.md`
- **THEN** the step exits 2 with a message naming `other`, as for the same citation in a Markdown file

#### Scenario: The checker sees the citation first
- **WHEN** a change with a note in a project with no train has every task ticked and cites `ADR [other]`, and `origin/main` has no `docs/adr/<NNNN>-other.md`
- **THEN** the delivery checker answers `blocked` with `ADR [other] is cited but has not landed on main`, not `assign-release`

#### Scenario: The cited ADR landed
- **WHEN** the base now holds `docs/adr/0028-other.md`
- **THEN** the step rewrites `ADR [other]` outside `openspec/changes/` to `ADR 0028`

### Requirement: A consumer project's release file follows the note
In a project that names `devkit.release_tag`, the delivery step SHALL write the top-level `version`
of that file with the note's `release:` bump and, only when the project has a root `CHANGELOG.md`,
the note's entry headed by that version. It SHALL create no file, and a missing release file, ADR
folder or `CHANGELOG.md` SHALL give no refusal.

#### Scenario: A consumer with a changelog
- **WHEN** `devkit.release_tag` names `package.json` at version `1.4.0`, the note says `packs: []` and `release: minor`, and the project has `CHANGELOG.md`
- **THEN** the step writes `1.5.0` into `package.json` and the entry `## 1.5.0 — <title>` above the newest entry of `CHANGELOG.md`

#### Scenario: A consumer with nothing else
- **WHEN** the same project has no `CHANGELOG.md`, no `docs/adr/` and no pack
- **THEN** the step changes only `package.json`, and no other file is created

#### Scenario: A release file that does not exist
- **WHEN** `devkit.release_tag` names a file the project does not have
- **THEN** the step writes nothing for it and refuses nothing

### Requirement: A release bump on a pack's own manifest is stated under packs
When the file `devkit.release_tag` names is the manifest of a pack, a note that gives a `release:`
bump SHALL be refused, naming the pack, because that file's version follows the pack's bump.

#### Scenario: This repository's release file
- **WHEN** `devkit.release_tag` names `plugins/openspec/.claude-plugin/plugin.json` and the note says `release: minor`
- **THEN** the delivery checker answers `blocked` with a reason that starts `release.md: release:` and names `devkit-openspec`

### Requirement: The repository check refuses an unnumbered ADR on the base
This repository's `scripts/check.py` SHALL read as a record of `docs/adr/` or `docs/decisions/` a
file `<NNNN>-<slug>.md`, or a file `<slug>.md` whose first non-blank line starts `# ADR [`, and
SHALL refuse an unnumbered record on the base. The base is, first match wins: a root that is not a
git repository; a pull request whose head is `train/<n>` (any other pull request is a branch); the
default branch checked out; a `HEAD` the default branch contains. Anything else is a change branch.

#### Scenario: An unnumbered record on its change branch
- **WHEN** a change branch adds `docs/adr/feat.md` titled `# ADR [feat]: ...` and the change's `decisions.md` lists it
- **THEN** `scripts/check.py` reports no ADR problem

#### Scenario: An unnumbered record on the base
- **WHEN** the default branch is checked out, or the pull request's head is `train/1`, and `docs/adr/feat.md` is an unnumbered record
- **THEN** `scripts/check.py` exits 1 naming `docs/adr/feat.md` as an unnumbered ADR on the base branch

#### Scenario: A file that is not a record
- **WHEN** `docs/adr/README.md` does not start with `# ADR [`
- **THEN** `scripts/check.py` does not read it as a record

### Requirement: The repository check refuses an unlisted unnumbered ADR and a slug held twice
`scripts/check.py` SHALL refuse, on the base and on a change branch, two records with one slug
across `docs/adr/` and `docs/decisions/`, and an unnumbered record that no active change's
`decisions.md` lists in an `- ADR:` line.

#### Scenario: An unnumbered record no change lists
- **WHEN** a change branch holds the unnumbered record `docs/adr/stray.md` and no active change's `decisions.md` lists it
- **THEN** `scripts/check.py` exits 1 naming `docs/adr/stray.md`

#### Scenario: Two records with one slug
- **WHEN** `docs/adr/feat.md` and `docs/adr/0031-feat.md` are both records, on a change branch or on the base
- **THEN** `scripts/check.py` exits 1 with `a second ADR with the slug feat:` naming both paths

### Requirement: The content comparison fails safe
When the delivery checker cannot compare the lines the branch changed in an own file that a merge of
the base brings, it SHALL count that file as touched, and the reason SHALL name the merge commit and
that file. It cannot compare a moved, binary or deleted file, a file the merge resolved by hand, or
any file when a git read of the comparison fails. Its diffs SHALL be read whatever git's diff settings say.

#### Scenario: A binary own file
- **WHEN** the branch changed the binary file `assets/a.png` and a merge of `origin/<base>` after R brings another change to it
- **THEN** the evidence and the reviews are stale and the reason names the merge commit and `assets/a.png`

#### Scenario: An own file the base deletes
- **WHEN** the branch changed `src/a.ts` and a merge of `origin/<base>` after R deletes it
- **THEN** the records are stale and the reason names the merge commit and `src/a.ts`

#### Scenario: An own file the base moves
- **WHEN** the branch changed `src/a.ts` and a merge of `origin/<base>` after R moves it to `src/c.ts`
- **THEN** the records are stale and the reason names the merge commit and `src/a.ts`

#### Scenario: A hand-resolved merge that keeps the branch's lines
- **WHEN** a merge of `origin/<base>` after R conflicts on `src/a.ts` and is resolved by hand with the branch's lines kept and another line rewritten
- **THEN** the records are stale and the reason names the merge commit and `src/a.ts`

#### Scenario: Locally and in CI
- **WHEN** `deliver-check.mjs <id>` and `deliver-check.mjs --ci` judge the same merge of `origin/<base>` after R
- **THEN** both give the same verdict and the same reason

#### Scenario: Git's diff settings
- **WHEN** the repository sets `diff.external`, a textconv driver for `src/a.ts` or `color.diff=always`, and a merge of `origin/<base>` after R changes the lines the branch changed in `src/a.ts` (the branch deleted a line the base rewrote, merged by a `merge=union` attribute)
- **THEN** `src/a.ts` counts as touched, as it does with no setting

#### Scenario: Inter-hunk context
- **WHEN** the repository sets `diff.interHunkContext` to 10, the branch changed the first and the last line of a twelve-line `src/a.ts`, and a merge of `origin/<base>` after R changes only its sixth line
- **THEN** `src/a.ts` does not count as touched, as with no setting

#### Scenario: A git diff of the comparison that fails
- **WHEN** the repository sets `diff.orderFile` to a file that does not exist, and a merge of `origin/<base>` after R changes other lines of an own file
- **THEN** that file counts as touched

### Requirement: The roadmap tick goes to the roadmap file that lists the change
After the archive, the delivery checker SHALL look for the change's line in `openspec/roadmap.md` and in
every named roadmap file, and SHALL answer the `tick-roadmap` step, naming that file and the line, while
the line is unticked. A change no roadmap lists SHALL get no such step.

#### Scenario: A change listed in a named roadmap
- **WHEN** `feat` is archived on its archive branch and `openspec/roadmaps/alpha.md` lists `- [ ] feat`
- **THEN** `deliver-check.mjs feat` answers `next.step` `tick-roadmap` with `next.file` `openspec/roadmaps/alpha.md` and `next.line` that line

#### Scenario: A change listed in the default roadmap
- **WHEN** `feat` is archived and `openspec/roadmap.md` lists `- [ ] feat`
- **THEN** the step is `tick-roadmap` with `next.file` `openspec/roadmap.md` and the line, as before this change

#### Scenario: The line already ticked
- **WHEN** the line of `feat` in `openspec/roadmaps/alpha.md` is ticked
- **THEN** no `tick-roadmap` step is answered

### Requirement: The archive file rule admits a named roadmap file
The archive pull request's file rule SHALL let `openspec/roadmaps/<name>.md`, for a valid roadmap name,
pass unnamed as it lets `openspec/roadmap.md` pass. Any other file under `openspec/roadmaps/` SHALL still
need an approved proposal naming it.

#### Scenario: The tick of a named roadmap
- **WHEN** the archive pull request of `feat` ticks its line in `openspec/roadmaps/alpha.md` and no proposal names that file
- **THEN** the file check reports no unnamed file

#### Scenario: A file with an invalid roadmap name
- **WHEN** the same pull request also changes `openspec/roadmaps/Beta.md`
- **THEN** the file check names `openspec/roadmaps/Beta.md` as unnamed

### Requirement: The archive step rewrites the links that leave the moved folder
Right after `openspec archive` moves `openspec/changes/<id>/` to
`openspec/changes/archive/<date>-<id>/`, the archive step SHALL run the link rewrite of the moved
folder. In each Markdown file, an inline link outside fenced blocks and backtick spans that does
not resolve from its new place but resolves from the folder's old place to a file outside the
folder SHALL gain one leading `../`. Every other link SHALL stay as written.

#### Scenario: A link that leaves the folder
- **WHEN** the moved `proposal.md` links `[record](../../../docs/adr/0040-x.md)` and that file exists
- **THEN** the link reads `../../../../docs/adr/0040-x.md`, and `python3 scripts/check.py` reports no broken link under the archived folder

#### Scenario: Links the rewrite leaves alone
- **WHEN** the moved files also link `[design](design.md)`, `[spec](specs/a/spec.md)`, `https://example.com/x.md`, `#why`, a target that did not exist before the move, and a link inside a fenced block or a backtick span
- **THEN** each of them is as written

#### Scenario: A second run
- **WHEN** the rewrite runs again on the same folder
- **THEN** no file changes

#### Scenario: No archived folder
- **WHEN** the rewrite runs for a change with no `openspec/changes/archive/<date>-<id>/`, or with two such folders
- **THEN** it exits 2 naming the change and writes nothing, and the archive step stops as blocked with that line

#### Scenario: A call with no change or an unknown option
- **WHEN** the rewrite runs with no `--change`, or with an option it does not know
- **THEN** it exits 3 with its usage and writes nothing

### Requirement: The acceptance criteria are read from the section's list items
The delivery checker SHALL take a change's acceptance-criterion ids only from the list items of the
`## Acceptance criteria` section of `proposal.md`, else of `requirements.md`: a line that starts
with `- ` or `* ` and then the id, plain or bold, outside a fenced block. An id elsewhere in the
section SHALL ask for no proof row and no mention in the pull-request body.

#### Scenario: A quoted test name
- **WHEN** the section lists `- AC-1 ...` and ``- AC-2 `x` — the test `jira-entry AC-10` passes``, and the evidence proves AC-1 and AC-2
- **THEN** item 4 is met with the ids AC-1 and AC-2, and the pull-request body item asks for no AC-10

#### Scenario: The forms of a criterion
- **WHEN** the section lists `- AC-1: x`, `` - AC-2 `slug` — y `` and `- **AC-3**: z`
- **THEN** the ids are AC-1, AC-2 and AC-3

#### Scenario: Lines that are not criteria
- **WHEN** the section also holds a prose line `AC-4 is proven later`, a table row `| AC-5 | x |` and a list item `- AC-6: w` inside a fenced block
- **THEN** none of AC-4, AC-5 and AC-6 is an id

#### Scenario: A fence that is never closed
- **WHEN** a fence opens in the section and no line closes it before the section ends
- **THEN** no line after the fence is read as a criterion, and with no id before it item 4 is blocked with no acceptance criteria ids found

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

### Requirement: A commit of the change's own folder claims no product change
A commit that stages only files of the change's own folder (`openspec/changes/<id>/`: its evidence,
its `proof/` logs, its plan) SHALL say that it records those files and nothing more, in the title
as in the body, and SHALL claim no product change.

#### Scenario: Only evidence files are staged
- **WHEN** a commit stages only `openspec/changes/<id>/evidence.md` and a log under `openspec/changes/<id>/proof/`, and the log mentions a product feature
- **THEN** the title's type is neither `feat` nor `fix`, and neither the title nor the body claims a product change or describes the log's feature

### Requirement: A caller's body between the two labelled lines is kept as given
When the caller's prompt holds the line `Commit body (from the caller):`, then body lines, then the
line `End of commit body (from the caller).`, before the attribution block, the commit agent SHALL
write those lines byte for byte as the commit body, followed only by the attribution lines, and
SHALL write only the title itself, from the staged diff.

#### Scenario: The body is kept byte for byte
- **WHEN** the two labelled lines enclose a body that holds a line with trailing spaces, two empty lines in a row, a line starting `#`, a line `EOF`, a line holding `$HOME` and backticks, and the line `Commit trailer: inside the body`, and the attribution block that follows gives one commit-trailer line
- **THEN** the committed message is the title, an empty line and that body byte for byte, followed only by the attribution lines the block gives, and the line `Commit trailer: inside the body` stays in the body and is not written as an attribution line

#### Scenario: Text without the labelled lines is not a body
- **WHEN** the caller's prompt holds a paragraph that reads as a complete commit body but neither labelled line
- **THEN** the agent writes the body itself from the staged diff, using that paragraph for the why only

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
The delivery checker SHALL read the markers `<git common dir>/devkit-refused/<full sha>` and
`<git toplevel>/.claude/devkit-refused/<full sha>` through the hooks' git seam on every run, and SHALL
import no file outside the three files consumer CI downloads.

#### Scenario: The three downloaded files alone
- **WHEN** `deliver-check.mjs`, `guard.mjs` and `merge-setup.mjs` are copied alone into a folder and that `deliver-check.mjs` runs on a repository holding a marked unpushed commit
- **THEN** it runs with no module-not-found error and answers `blocked` with `why` `refused-commit`, and its import and re-export lines name only Node built-ins, `./guard.mjs` and `./merge-setup.mjs`

### Requirement: Every reader of the plan approval applies the release note
Every reader of the plan approval (the delivery checker and the loop's acceptance of the decision
records) SHALL apply the release note's hash as the delivery checker does, the project's
`devkit.release_tag` read by the approval reader itself, so no caller can leave the note out. The
stage checker's test of a plan revised after the start is the one exception (the requirement "A plan
revised with its note after the start goes back to the readiness review").

#### Scenario: The acceptance of the records
- **WHEN** `release.md` changed after the approval and no task is ticked
- **THEN** the acceptance of the decision records is refused with the reason `release note changed after approval`

#### Scenario: A folder outside a project's layout
- **WHEN** the approval reader is given a change folder that is not under `openspec/changes/` or `openspec/changes/archive/` of a project
- **THEN** it reads no release setting and the approval it returns has no note keys

### Requirement: A reviews workflow committed only on the base updates the branch
In `merge` mode with no delivery train, when the reviews workflow missing at the branch's head is the only fact the merge setup misses and the local `origin/<default branch>` holds that file, the delivery checker SHALL answer `update-branch` with the open pull request's number in place of `stop-merge-setup`, in the archive phase and for a change with no release note, when that pull request's head is the local head, nothing in it is uncommitted and it has no conflict with its base.

#### Scenario: The change's pull request
- **WHEN** a change with no release note in `merge` mode has auto-merge, its merge method and the required `devkit-reviews` rule allowed, `.github/workflows/devkit-reviews.yml` is absent at the branch's head and present on the local `origin/main`, and its pull request #12 is open at the local head
- **THEN** the next step is `update-branch` with `number` 12, and the JSON `merge.setup` object is `{ "ok": false, "missing": [...] }` with the workflow's line as before

#### Scenario: The archive's pull request
- **WHEN** the same repository is in the archive phase on `chore/archive-<id>`, the workflow is absent at that branch's head and present on the local `origin/main`, and the archive pull request #13 is open at the local head
- **THEN** the next step is `update-branch` with `number` 13

#### Scenario: Checks pending at the same state
- **WHEN** the change's pull request in the first scenario has a check pending and `deliver-check.mjs <id> --watch` runs
- **THEN** the next step is `update-branch` and no watch is started

### Requirement: The merge setup stop names the base merge when the base alone holds the workflow
When the workflow missing at the head is the only missing fact, the local `origin/<default branch>` holds it, and no pull request is open, the project runs a train, it conflicts with its base or, in the archive phase or with no release note, the local head is ahead of the pull request's head or its folder or tree has uncommitted files, the next step SHALL stay `stop-merge-setup`, with `missing` unchanged and a reason saying the branch must merge `origin/<base>`.

#### Scenario: No pull request yet
- **WHEN** a change has the workflow only on the local `origin/main` and no pull request
- **THEN** the next step is `stop-merge-setup`, `missing` names the workflow as before, and the reason ends with `the branch must merge origin/main, which holds .github/workflows/devkit-reviews.yml`

#### Scenario: A train project
- **WHEN** the project sets `devkit.delivery.train`, and a change or an archive has the workflow only on the local `origin/main` and an open pull request
- **THEN** the next step is `stop-merge-setup` with the same reason, never `update-branch`

#### Scenario: A change with a release note
- **WHEN** a change with a release note in a project with no train has the workflow only on the local `origin/main`, and it has no open pull request or its pull request conflicts with its base
- **THEN** the next step is `stop-merge-setup` with the same reason, neither `update-branch` nor `assign-release`

#### Scenario: A local head the pull request does not hold
- **WHEN** the pull request is open but GitHub reports it in conflict with its base, or, for an archive or a change with no release note, the local head is ahead of its head or its change folder (or, for an archive, its tree) has uncommitted files
- **THEN** the next step is `stop-merge-setup` with the same reason

### Requirement: The base's workflow is read locally and only for the workflow fact
The merge setup SHALL read the base's workflow with a local `git cat-file -e origin/<default branch>:<workflow path>`, never fetching, and only when the workflow at the head is its one missing fact. Its answer SHALL carry `atBase: true` only when that read succeeds, and `ok`, `missing` and `defaultBranch` SHALL be what they are without the read.

#### Scenario: Another fact missing as well
- **WHEN** auto-merge is not allowed and the workflow is absent at the head, whether or not the local `origin/main` holds it
- **THEN** the answer lists both facts in `missing`, has no `atBase`, and the next step is `stop-merge-setup` without the base-merge reason

#### Scenario: Another fact missing alone
- **WHEN** the workflow is at the head and the merge method is not allowed
- **THEN** the answer has no `atBase` and the next step is `stop-merge-setup`

#### Scenario: No base ref, or no file on it
- **WHEN** the workflow is absent at the head and the repository has no local `origin/main`, or the local `origin/main` lacks the file
- **THEN** the answer has no `atBase`, and the next step is `stop-merge-setup` without the base-merge reason

#### Scenario: The settings cannot be read
- **WHEN** the repository settings cannot be read
- **THEN** the answer is the unreadable-settings failure as before, with no `atBase`

#### Scenario: The three downloaded files alone
- **WHEN** `deliver-check.mjs`, `guard.mjs` and `merge-setup.mjs` are copied alone into a folder and that `deliver-check.mjs` runs on the state of the first scenario of "A reviews workflow committed only on the base updates the branch"
- **THEN** it runs with no module-not-found error and answers `update-branch`

### Requirement: The delivery checker reads fenced blocks of tasks.md as CommonMark does
A checkbox line inside a fenced block of `tasks.md` SHALL NOT count as a task or as a gate for the
delivery checker, in the change's worktree and in the `tasks.md` it reads from the default branch. As
in CommonMark, a fence opens on a line of 0 to 3 spaces and three or more backticks or tildes (no
backtick after a backtick run), closes on a line of 0 to 3 spaces and a run of that character at least
as long with only spaces or tabs after it, and with no such line runs to the end of the text.

#### Scenario: An unticked example in a fence
- **WHEN** every task of `tasks.md` is ticked and an unticked checkbox line sits inside a block fenced with three backticks
- **THEN** `deliver-check.mjs <id>` lists no unticked task in the tasks item and its next step is not `implement`

#### Scenario: A gate in a fence
- **WHEN** a fenced block of `tasks.md` holds the line `- [ ] 9.9 Gate: run it` with no backticked command
- **THEN** the tasks item is not blocked for a gate without a command, and no phase of the report has a gate `9.9`

#### Scenario: A tilde fence
- **WHEN** the unticked checkbox line sits inside a block fenced with `~~~~`
- **THEN** it is not counted either

#### Scenario: The tasks on the default branch
- **WHEN** the change's own pull request is merged and its `tasks.md` on the default branch has every task ticked except a checkbox line inside a fenced block
- **THEN** the change is delivered and `deliver-check.mjs <id>` answers the retro

#### Scenario: A checkbox after the fence closes
- **WHEN** an unticked checkbox line follows the closing fence line
- **THEN** it is counted as an unticked task

#### Scenario: An unclosed fence runs to the end
- **WHEN** a line of `tasks.md` opens a fence with three backticks and no line closes it before the end of the text
- **THEN** every line from that line to the end of the text is inside the fence, for the delivery checker and for the stage checker

#### Scenario: A task and a gate after an unclosed fence are not counted
- **WHEN** `- [x] 1.1 code` is followed by an unclosed fence opening line, then `- [ ] 1.2 more` and `` - [ ] 1.3 Gate: `node -e 0` green ``
- **THEN** the tasks item of `deliver-check.mjs <id>` lists no unticked task, phase 1 has no gate, and the stage checker counts neither `1.2` nor `1.3` as pending

#### Scenario: The next step after an unclosed fence
- **WHEN** the change's plan is approved and the `tasks.md` of the scenario above is its tasks file
- **THEN** the next step of `deliver-check.mjs <id>` is not `implement` and its reason does not name `1.2`

#### Scenario: A closing run followed by text does not close
- **WHEN** a fence opened by three backticks is followed by the line ```` ```js ````, then an unticked checkbox line, then a line of three backticks
- **THEN** the checkbox line is inside the fence and is not counted

#### Scenario: A shorter closing run does not close
- **WHEN** a fence opened by four backticks is followed by a line of three backticks, then an unticked checkbox line, then a line of four backticks
- **THEN** the checkbox line is inside the fence and is not counted

#### Scenario: A run of the other character does not close
- **WHEN** a fence opened by three backticks is followed by a line `~~~`, then an unticked checkbox line, then a line of three backticks
- **THEN** the checkbox line is inside the fence and is not counted

#### Scenario: A closing run indented four spaces does not close
- **WHEN** a fence opened by three backticks is followed by a line of four spaces and three backticks, then an unticked checkbox line, then a line of three backticks
- **THEN** the checkbox line is inside the fence and is not counted

#### Scenario: A longer run with up to three spaces closes
- **WHEN** a fence opened by three backticks is closed by a line of three spaces, five backticks and two trailing spaces, and an unticked checkbox line follows it
- **THEN** the checkbox line is counted as an unticked task

#### Scenario: An opening indented four spaces opens no fence
- **WHEN** a line of four spaces and three backticks is followed by an unticked checkbox line and no other fence line
- **THEN** the checkbox line is counted as an unticked task

#### Scenario: A backtick in a backtick fence's info string
- **WHEN** a line of three backticks followed by `` a`b `` is followed by an unticked checkbox line and no other fence line
- **THEN** that line opens no fence and the checkbox line is counted as an unticked task

#### Scenario: A backtick in a tilde fence's info string
- **WHEN** a line `~~~` followed by `` a`b `` is followed by an unticked checkbox line and a closing `~~~`
- **THEN** that line opens a fence and the checkbox line is not counted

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

### Requirement: A merge in progress holds the commit step
While the judged checkout holds a merge begun and not concluded (`MERGE_HEAD` resolves there), every
answer that would be the `commit` step SHALL be `blocked` instead, with `why` `merge-in-progress`, the
full `sha` that `MERGE_HEAD` names and the unmerged `paths`. Every other answer SHALL stay the one the
checker gives with no merge in progress.

#### Scenario: A conflict left in the working tree
- **WHEN** branch `feat` merges branch `side`, the merge stops on a conflict in `src/m.ts`, and nothing is committed
- **THEN** `deliver-check.mjs feat --json` answers `next.step` `blocked`, `next.why` `merge-in-progress`, `next.sha` the full id of `side`'s head and `next.paths` `["src/m.ts"]`, not `commit`

#### Scenario: A merge fully staged whose commit was refused
- **WHEN** the conflict of `src/m.ts` is resolved and staged, `MERGE_HEAD` still resolves, and no path is unmerged
- **THEN** the checker answers `blocked` with `why` `merge-in-progress`, the same `sha` and `paths` `[]`

#### Scenario: The uncommitted fix of a review finding
- **WHEN** a reviewer rejected at the current commit, its fix in `openspec/changes/feat/design.md` is not committed, and a merge is in progress
- **THEN** the checker answers `blocked` with `why` `merge-in-progress`, not `commit` of that file

#### Scenario: The change folder before a review round
- **WHEN** a reviewer is missing, `openspec/changes/feat/evidence.md` is uncommitted, and a merge is in progress
- **THEN** the checker answers `blocked` with `why` `merge-in-progress`, not `commit` with `paths` `[]`

#### Scenario: The merge committed
- **WHEN** the merge of `side` is committed, so `MERGE_HEAD` no longer resolves, and a path is uncommitted in one of the three cases above
- **THEN** the checker answers `commit` with the reason and `paths` it gave before this change

#### Scenario: No merge and nothing uncommitted
- **WHEN** no merge is in progress and the working tree is clean
- **THEN** the collected state holds no `mergeInProgress` field and every answer is the one the checker gave before this change

#### Scenario: Steps that are not a commit
- **WHEN** a merge is in progress and, without it, the answer would be `implement`, `gate`, `verify`, `review` or `ready`
- **THEN** the answer is that same step

#### Scenario: A refused commit comes first
- **WHEN** a merge is in progress and a refusal marker names an unpushed commit of the branch
- **THEN** the checker answers `blocked` with `why` `refused-commit`, as before this change

### Requirement: The hold names the merge
The hold's reason SHALL name the first 7 characters of the merged commit and up to three unmerged paths,
or the words `no unmerged path` when every path is staged, followed by the reason the `commit` step would
have given. The checker SHALL never commit, abort or resolve the merge, and SHALL read it through the
hooks' git seam with no file outside the three that consumer CI downloads.

#### Scenario: Unmerged paths named
- **WHEN** a merge of `a1b2c3d…` is in progress with the unmerged paths `src/a.ts`, `src/b.ts`, `src/c.ts` and `src/d.ts`, which are the uncommitted paths outside `openspec/`
- **THEN** the reason reads `a merge of a1b2c3d is in progress and not committed (unmerged: src/a.ts, src/b.ts, src/c.ts); the commit waits until it is concluded or aborted: uncommitted changes outside openspec/: src/a.ts, src/b.ts, src/c.ts`, and `next.paths` holds all four paths

#### Scenario: Every path staged
- **WHEN** a merge of `a1b2c3d…` is in progress with no unmerged path, and `src/m.ts` is staged
- **THEN** the reason reads `a merge of a1b2c3d is in progress and not committed (no unmerged path); the commit waits until it is concluded or aborted: uncommitted changes outside openspec/: src/m.ts`

#### Scenario: The checker leaves the merge as it is
- **WHEN** the checker answers the hold
- **THEN** `MERGE_HEAD`, the index and the working tree are as they were before the run

### Requirement: A citation that wraps after the word ADR is read as one citation
A citation that wraps after the word `ADR` SHALL be read as the one-line form: the word, spaces
or tabs, one line break, spaces or tabs and at most one prefix `//`, `#`, `*` or `>`, then the
bracketed slug. A blank line between the two parts is no citation, nor is `ADR` after a letter or
digit. The number SHALL replace the slug, keeping the break, indentation and prefix. A citation
of another change's ADR SHALL count when the branch adds at least one of its lines.

#### Scenario: A wrapped citation in a document
- **WHEN** the base's highest ADR is `0026` and `docs/x.md`, holding no other citation of `feat`, ends a line with `(see ADR` and starts the next with `[feat]).`
- **THEN** after the numbering the first line still ends with `(see ADR`, the next starts with `0027).`, and the file has as many lines as before

#### Scenario: A wrapped citation in a source comment
- **WHEN** `plugins/a/hooks/x.mjs` holds a line ending `// see ADR` and the next line is `//   [feat]`
- **THEN** after the numbering the next line is `//   0027`

#### Scenario: The word ADR glued to a letter or a digit
- **WHEN** the base's highest ADR is `0026` and `docs/x.md` holds, one per line, the slug `[feat]` in brackets after `(ADR `, after `xADR ` and after `7ADR` with a line break
- **THEN** after the numbering only the first reads `(ADR 0027`, and the two glued ones stay as written

#### Scenario: A blank line between the two parts
- **WHEN** a line the branch adds to `docs/y.md` ends with `Amends ADR`, the next line is empty, the one after starts with `[other].`, and the base has no `docs/adr/<NNNN>-other.md`
- **THEN** the step does not refuse the change for `other`, and `docs/y.md` does not change

#### Scenario: A wrapped citation of an ADR not landed
- **WHEN** the branch adds two lines to `docs/y.md`, the first ending with `Amends ADR` and the second starting with `[other].`, and the base has no `docs/adr/<NNNN>-other.md`
- **THEN** the step refuses naming `other`, as for the one-line form, and nothing changes

#### Scenario: A wrapped citation of which the branch adds one line
- **WHEN** the base's `docs/y.md` ends a line with `Amends ADR` and holds `TBD.` on the next, and the branch changes `TBD.` to `[other].`
- **THEN** the step refuses the change naming `other` while `other` has not landed, and numbers that citation once it has; the same edit citing the change's own `feat` is numbered

#### Scenario: A wrapped citation still standing
- **WHEN** a head holds `docs/adr/0027-feat.md` with the release written and `docs/z.md` still holds a wrapped citation of `feat`
- **THEN** the release reads `hand`, naming `docs/adr/feat.md`

#### Scenario: A wrapped number read back
- **WHEN** the step numbered a wrapped citation of `feat` in `docs/x.md` and in the change's own `design.md`, and the base then numbered another record `0027`
- **THEN** the step's commit stales neither the evidence nor the plan approval, the train's line rule accepts it, and the next run gives both back and writes `0028`, the break kept

#### Scenario: A wrapped citation of which the branch adds only the word's line
- **WHEN** the base's `docs/y.md` holds `Keep.` on a line and `[other].` on the next, the branch changes `Keep.` to `Amends ADR`, and the base has no `docs/adr/<NNNN>-other.md`
- **THEN** the step refuses naming `other`, and nothing changes

#### Scenario: A wrapped citation the base holds whole
- **WHEN** the base's `docs/y.md` holds a line ending with `Amends ADR` and the next starting with `[other].`, the branch adds a line just before the first and a line just after the second, and the base has no `docs/adr/<NNNN>-other.md`
- **THEN** the step does not refuse the change for `other`, and `docs/y.md` does not change

#### Scenario: Inter-hunk context set
- **WHEN** the repository sets `diff.interHunkContext` to 5, and the branch adds a line ending with `see ADR` to `docs/y.md` and, four unchanged lines further down, a line starting with `[other]`
- **THEN** the two lines are no citation: the step does not refuse the change for `other`, and `docs/y.md` does not change

### Requirement: A change with a release note assigns its release when only the base holds the reviews workflow
In `merge` mode with no train, for a change with a release note whose one missing setup fact is the reviews workflow, which the local `origin/<default branch>` holds, the checker SHALL let the change pass the merge setup row when its pull request is open, item 5 not blocked and no release row blocks its release, and SHALL answer `assign-release` at the place of row N5 once the pull request is at the local head with the change folder committed; no step that waits for checks or merges comes first.

#### Scenario: The noted change's pull request
- **WHEN** a change with a release note, in `merge` mode with no train, has auto-merge, its merge method and the required `devkit-reviews` rule allowed, `.github/workflows/devkit-reviews.yml` absent at the branch's head and present on the local `origin/main`, its tasks done, its evidence and reviews current, its pull request #12 open at the local head, nothing uncommitted, no conflict and a release not yet assigned
- **THEN** the next step is `assign-release` with `number` 12, `base` `main`, the change's `branch` and the command `release-merge.mjs --assign --base main --json`, with no `conflict` field, and the JSON `merge.setup` object is `{ "ok": false, "missing": [...] }` with the workflow's line as before

#### Scenario: Tasks still open
- **WHEN** the change of the first scenario still has an unticked task in its first phase
- **THEN** the next step is `implement`, not `stop-merge-setup` and not `assign-release`

#### Scenario: A head ahead or an uncommitted file
- **WHEN** the change of the first scenario has a local head ahead of its pull request's head, or a file uncommitted in its change folder
- **THEN** the next step is `push`, and after the push it is `assign-release`

#### Scenario: A file uncommitted outside the change folder
- **WHEN** the change of the first scenario has a file uncommitted outside `openspec/`
- **THEN** the next step is `commit`, not `stop-merge-setup`

#### Scenario: Checks pending or a release already current
- **WHEN** the change of the first scenario has a check pending, holds a release assigned on an earlier base, or holds a release that is current
- **THEN** the next step is the same `assign-release`, never `wait-checks` or `enable-auto-merge`

#### Scenario: Another default branch
- **WHEN** the change of the first scenario has `master` as its default branch and release base
- **THEN** the step's `base` is `master` and its command is `release-merge.mjs --assign --base master --json`

#### Scenario: The release step on a branch behind its base
- **WHEN** the change's branch is behind an `origin/main` that holds the workflow and the command of the `assign-release` step runs in its worktree
- **THEN** it exits 0, the workflow is committed at `HEAD`, `origin/main` is an ancestor of `HEAD`, and the next step is neither `assign-release` nor `stop-merge-setup`

#### Scenario: A change with no release note
- **WHEN** the change of the first scenario has no release note, or its project names no `devkit.release_tag`
- **THEN** the next step is `update-branch` with `number` 12, as before, also with a file uncommitted outside `openspec/`

#### Scenario: A pull request head not in local history
- **WHEN** the change of the first scenario has an open pull request whose head is not in local history, so item 5 is blocked
- **THEN** the next step is `stop-merge-setup`, with `missing` unchanged and the reason ending `the branch must merge origin/main, which holds .github/workflows/devkit-reviews.yml`, never `assign-release`

### Requirement: A change's held release keeps the merge setup stop
When a change with a release note in `merge` mode with no train has the reviews workflow as its one missing setup fact, held by the local `origin/<default branch>`, and an open pull request, but a release row blocks its release, the next step SHALL stay `stop-merge-setup`, with `missing` unchanged and the reason ending `the branch must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml`.

#### Scenario: A release line edited by hand
- **WHEN** the change's branch changes a release line by hand
- **THEN** the next step is `stop-merge-setup` with that reason, neither `assign-release` nor `blocked`

#### Scenario: A cited ADR the base has not numbered
- **WHEN** the change cites `ADR [<slug>]` of a record the base has not numbered
- **THEN** the next step is `stop-merge-setup` with that reason

#### Scenario: A release that cannot be computed
- **WHEN** the note cannot be read or the release cannot be computed
- **THEN** the next step is `stop-merge-setup` with that reason

### Requirement: A change's pull request merges through the shell only with its release assigned and current
In an opted-in project that names `devkit.release_tag`, the shell hook SHALL refuse `gh pr merge`, with or
without `--auto`, on the pull request of a change that holds `release.md` at the pull request's head, unless
that release is assigned and current there against `origin/<base>`. The reason SHALL name the change, the
state and `release-merge.mjs --assign --base <base>`. Once assigned and current, the guard's other rules
decide as before.

#### Scenario: An unassigned release, auto-merge
- **WHEN** the session runs `gh pr merge 7 --auto --merge --match-head-commit <head>` and pull request 7's head holds `openspec/changes/feat/release.md` with the release lines as the merge base has them
- **THEN** the hook exits 2, and the reason names `feat`, the state `unassigned` and `release-merge.mjs --assign --base main`

#### Scenario: An unassigned release, a direct merge
- **WHEN** the session runs `gh pr merge 7 --squash` on the same pull request
- **THEN** the hook exits 2 with the same reason

#### Scenario: The base moved after the assignment
- **WHEN** the pull request's head holds the release the step assigned, and `origin/main` has since gained a commit that the head does not contain
- **THEN** the hook exits 2, and the reason names `feat`, the state `stale` and `release-merge.mjs --assign --base main`

#### Scenario: Release lines edited by hand
- **WHEN** the head sets a pack version that neither the merge base nor the release step writes
- **THEN** the hook exits 2, and the reason names `feat`, the state `edited by hand`, that manifest's path and `release-merge.mjs --assign --base main`

#### Scenario: A release that cannot be computed
- **WHEN** the note at the head parses but lists a pack the project does not have
- **THEN** the hook exits 2, and the reason names `feat`, the state `cannot be computed` and the release reader's message

#### Scenario: Assigned and current, the local HEAD elsewhere
- **WHEN** the pull request's head holds the assigned release and contains `origin/main`, while the checkout's HEAD is a later local commit
- **THEN** the rule adds no refusal, for `gh pr merge 7 --auto --merge --match-head-commit <head>` and for `gh pr merge 7 --merge`, and the hook exits 0

#### Scenario: A project with a delivery train
- **WHEN** the project sets `devkit.delivery.train` and the release of the merged change is unassigned
- **THEN** the hook exits 2, and the reason says first that a change that leaves on the train is boarded and not merged by hand, then that a change delivered alone runs `release-merge.mjs --assign --base main`

#### Scenario: An assignment made only locally
- **WHEN** the release step committed on the local branch, and the pull request's head on GitHub is still the commit before it
- **THEN** the hook exits 2 with the state `unassigned`

### Requirement: The merges the release rule leaves alone
The release rule SHALL NOT refuse: a command with `--disable-auto` among its own words; a pull request whose head is `train/<n>`; one whose head changes no `openspec/changes/<id>/` that holds `release.md` at the head, as an archive's does not; one whose base is the two-PR model's `devkit.delivery.test_branch`; any merge of a project not opted in or with no `devkit.release_tag`. In none of these does it read GitHub, except to learn a pull request's head or base.

#### Scenario: Turning auto-merge off
- **WHEN** the session runs `gh pr merge 7 --disable-auto` on a pull request whose release is unassigned
- **THEN** the hook exits 0 and no `gh` call is made

#### Scenario: A train's pull request
- **WHEN** pull request 3's head is `train/3`, its head holds a change folder with an unassigned `release.md`, and the session runs `gh pr merge 3 --auto --merge --match-head-commit <head>` or `gh pr merge 3 --merge --match-head-commit <head> --body <text>`
- **THEN** the hook exits 0 for both

#### Scenario: A change with no release note
- **WHEN** the pull request's head changes `openspec/changes/feat/` and holds no `openspec/changes/feat/release.md`
- **THEN** the hook exits 0

#### Scenario: An archive pull request
- **WHEN** the pull request from `chore/archive-feat` moves `openspec/changes/feat/` under `openspec/changes/archive/`
- **THEN** the hook exits 0

#### Scenario: The test branch of the two-PR model
- **WHEN** the project sets `devkit.delivery.model: two-prs` with `test_branch: develop`, and the pull request's base is `develop`
- **THEN** the hook exits 0

#### Scenario: A project without the release setting, or not opted in
- **WHEN** the project names no `devkit.release_tag`, or its `openspec/config.yaml` selects neither devkit schema, and the session runs `gh pr merge 7 --auto`
- **THEN** the hook exits 0 and no `gh` call is made

#### Scenario: The admin merge
- **WHEN** the session runs `gh pr merge 7 --admin`
- **THEN** the hook refuses it with the destructive-git reason it gave before, and no `gh` call is made

### Requirement: A delivered change and another repository's pull request are not judged
The release rule SHALL NOT judge a change whose `release.md` the merge base of the head and `origin/<base>` already holds. It SHALL NOT refuse a pull request whose URL names an owner and name that no remote of the clone names; the host is not compared, so a same-named repository on another host is judged. A URL it cannot read, or a clone with no remote that names a repository, is judged.

#### Scenario: A further pull request of a delivered change
- **WHEN** `openspec/changes/feat/release.md` is already on `main` and the pull request only ticks a task of `feat`
- **THEN** the rule adds no refusal

#### Scenario: Another repository's pull request
- **WHEN** the clone's remote names `o/r` and the pull request that `gh pr merge 5 -R other/repo` names has a URL under `other/repo`
- **THEN** the hook exits 0

#### Scenario: A remote with another host
- **WHEN** the clone's only remote is `git@github-work:o/r` or `ssh://git@ssh.github.com:443/o/r`, or the URL names `o/r` on another host, and the release is unassigned
- **THEN** the merge is refused

#### Scenario: A URL of the clone's own repository
- **WHEN** the URL names `o/r` in another letter case, and the release is unassigned
- **THEN** the merge is refused as without a URL

### Requirement: The release rule reads only the words of the merge command
The release rule SHALL take the selector and the options from the words of the `gh pr merge` command itself. A
redirection and its target, a pipe and what follows it, a comment and a command substitution SHALL NOT be its
selector, and a `--disable-auto` written there SHALL NOT count. A short option SHALL be read in each form `gh` accepts: apart, attached, with `=` and at the end of a group.

#### Scenario: Shell syntax is not the pull request's name
- **WHEN** no pull request is named and the command carries `2>&1`, `| tail`, `> file`, `# note` or a `$( )` option value
- **THEN** the current branch's pull request is judged, and an assigned and current release passes

#### Scenario: Short options attached or grouped
- **WHEN** the command carries `-Ro/r`, `-R=o/r`, `-dR o/r`, `-st ""` or `-sdt "title" 7`
- **THEN** the repository is `o/r` in the first three, `""` is the subject and no selector in the fourth, and the selector is `7` in the last

#### Scenario: A disable flag that is not the command's own
- **WHEN** `--disable-auto` is written after a pipe or in a comment of a `gh pr merge --auto` on a pull request whose release is unassigned
- **THEN** the command is refused

### Requirement: A merge named from any checkout is judged by the pull request's head
The release rule SHALL judge the pull request that `gh pr merge` names (by number, URL or branch, or the
current branch's when none is named) from the head and base GitHub reports for it, in the project of the
segment's folder. A merge run from another checkout of the project SHALL get the verdict a merge run in the
change's own worktree gets.

#### Scenario: By number from the default branch's checkout
- **WHEN** a session in a checkout on `main` runs `gh pr merge 7 --auto` while pull request 7's release is unassigned, and again once it is assigned and current
- **THEN** the first is refused as in the change's own worktree, and the second exits 0

#### Scenario: By branch and by URL
- **WHEN** the same session runs `gh pr merge feat --auto` or `gh pr merge https://github.com/o/r/pull/7 --auto`
- **THEN** each gets the same verdict as `gh pr merge 7 --auto` in the change's own worktree

### Requirement: An input the release rule cannot read refuses the merge, naming the input
When the release rule cannot read an input it needs, it SHALL refuse the merge (exit 2) with a reason that
names which input, one label each: the pull request view failed (or its selector is not plain text), its
head commit is not fetched in the clone, `release.md` at the head cannot be parsed, `origin/<base>` is
missing. A head that shares no commit with it is refused too, with no change named. It SHALL fetch nothing. `--disable-auto` SHALL still pass in each case.

#### Scenario: The pull request view failed
- **WHEN** `gh pr view` exits non-zero, times out, is missing, or prints what is not the expected JSON, or the selector or the repository is a variable or quoted text
- **THEN** the hook exits 2 and the reason says the guard cannot read the pull request, with `gh`'s first error line when there is one

#### Scenario: The head is not fetched
- **WHEN** the pull request's `headRefOid` is no commit of the local clone
- **THEN** the hook exits 2 and the reason names the head and `git fetch origin <head branch>`

#### Scenario: The note cannot be parsed
- **WHEN** `openspec/changes/feat/release.md` at the head has no `packs:` line
- **THEN** the hook exits 2 and the reason names that file and the reader's message, which starts `release.md:`

#### Scenario: The base is missing
- **WHEN** the clone has no `origin/main`, the pull request's base
- **THEN** the hook exits 2 and the reason names `origin/main` and `git fetch origin main`

#### Scenario: No merge base
- **WHEN** the pull request's head shares no commit with `origin/main`
- **THEN** the hook exits 2, and the reason says the release cannot be computed and names no change

#### Scenario: Turning auto-merge off with an unreadable input
- **WHEN** any one of the four inputs above cannot be read and the session runs `gh pr merge 7 --disable-auto`
- **THEN** the hook exits 0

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

### Requirement: The pull request body is asked to carry the criterion ids
The dispatch sentence of the `ship-change` row for `open-pr` and `push` SHALL ask for each `AC-<n>` id
of the change's acceptance criteria in the body of a pull request it opens, and SHALL NOT ask for an edit of an open one's body.

#### Scenario: A body opened from the row
- **WHEN** the commit agent opens the pull request on that sentence
- **THEN** its body carries each `AC-<n>` id

#### Scenario: Pushing to an open pull request
- **WHEN** the commit agent pushes on that sentence and the pull request is open
- **THEN** it does not edit the body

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

### Requirement: The release rule reads the repository wherever the merge command names it
The release rule SHALL read the repository from `-R` or `--repo` (apart, attached, with `=`) after
`merge`, between `gh` and `pr` or between `pr` and `merge`, and from an inline `GH_REPO=` before `gh` in the same
simple command;
the option after `merge` SHALL win, then the one before it, then `GH_REPO=`. A quoted, variable or
substituted value SHALL stay unreadable. Not read: a substitution before `merge` that holds `;`, `&&`,
`||` or a new line, or, after `-R` or `--repo`, a parenthesis.

#### Scenario: The repository before the merge word
- **WHEN** the session runs `gh -R acme/widgets pr merge 7 --auto`, `gh pr -R acme/widgets merge 7 --auto`, `gh --repo acme/widgets pr merge 7 --auto`, `gh pr --repo=acme/widgets merge 7 --auto` or `GH_REPO=acme/widgets gh pr merge 7 --auto` while the release is unassigned
- **THEN** each is refused as unassigned, and `gh pr view` is asked with `--repo acme/widgets`

#### Scenario: The command's own option wins
- **WHEN** the command is `gh -R a/b pr merge 7 -R c/d` or `GH_REPO=a/b gh pr -R c/d merge 7`
- **THEN** the repository is `c/d`

#### Scenario: A value that is not plain text
- **WHEN** the command is `gh -R "$R" pr merge 7` or `GH_REPO="$R" gh pr merge 7`
- **THEN** the merge is refused as unreadable and no `gh` call is made

#### Scenario: A substitution as the repository before the merge word
- **WHEN** the session runs `GH_REPO=$(cmd) gh pr merge 7 --auto`, ``GH_REPO=`cmd` gh pr merge 7 --auto``, ``GH_REPO=`git config x` gh pr merge 7 --auto``, `gh -R $(cmd) pr merge 7 --auto`, `gh pr -R $(cmd) merge 7 --auto`, ``gh -R `git config x` pr merge 7 --auto``, ``gh pr -R `git config x` merge 7 --auto``, `gh -R $(pick -R a/b) pr merge 7 --auto` or `GH_REPO=$(a $(b)) gh pr merge 7 --auto` while the release is unassigned
- **THEN** each merge is refused as unreadable and no `gh` call is made
- **AND** `X=$(cmd) GH_REPO=acme/widgets gh pr merge 7 --auto` is refused as unassigned with `gh pr view` asked with `--repo acme/widgets`, and `gh -R $(cmd) pr view 7` exits 0 with no `gh` call

### Requirement: A reserved word that starts the simple command is skipped
When the release rule reads the simple command that runs `gh`, it SHALL skip a leading reserved word
(`!`, `{`, `if`, `then`, `elif`, `else`, `do`, `while`, `until`, `time`) written as a word of its own,
so an inline `GH_REPO=` after it names the repository and an `echo` or `printf` after it is an echo.

#### Scenario: GH_REPO after a reserved word
- **WHEN** the session runs `if true; then GH_REPO=acme/widgets gh pr merge 7 --auto; fi` or `{ GH_REPO=acme/widgets gh pr merge 7 --auto; }` while the release is unassigned
- **THEN** each is refused as unassigned, and `gh pr view` is asked with `--repo acme/widgets`

#### Scenario: An echo after a reserved word, and a brace glued to a word
- **WHEN** the session runs `if true; then echo gh pr merge 7; fi`, or `{echo gh pr merge 7`, while the release is unassigned
- **THEN** the first exits 0 with no `gh` call, and the second is refused as unassigned

### Requirement: Words that merge nothing are not judged as a merge
The release rule SHALL NOT judge `gh pr merge` written with `--help` or `-h` as its own word, inside a
comment (a `#` that starts a word, outside quotes, to the end of its line, a final `\` included), or
as words of a simple command that starts with `echo` or `printf` (assignments before it skipped), unless
a `|` follows them. A merge after a `|`, `&`, `;`, `(`, `)`, a backtick or `$(` SHALL still be judged.

#### Scenario: Help, echo, printf and a comment
- **WHEN** the session runs `gh pr merge --help`, `gh pr merge 7 -h`, `echo gh pr merge 7`, `printf gh pr merge 7`, `X=1 echo gh pr merge 7`, `# gh pr merge 7`, `echo hi # ; gh pr merge 7` while the release is unassigned
- **THEN** each exits 0 and no `gh` call is made

#### Scenario: Merges that are still judged
- **WHEN** the session runs `gh pr merge 7 --auto # a note`, `echo hi; gh pr merge 7`, `echo $(gh pr merge 7)`, `echo gh pr merge 7 | sh`, `echo a#b; gh pr merge 7`, `gh pr merge 7 --body -h`, `echo ok & gh pr merge 7`, `echo >&2 gh pr merge 7` (the `&` of a redirection cuts too), or a comment line ending in `\` followed by a line `gh pr merge 7`, while the release is unassigned
- **THEN** each is refused as unassigned

### Requirement: A merge command the guard cannot read exactly is judged whole
The readings of "Words that merge nothing are not judged as a merge" SHALL apply only to a command that,
once its continued lines are joined, holds no `\` outside quotes, no backtick, `$(`, `${`, `<(` or `>(`,
no function or alias definition, no single-quoted string holding a `"` and no double-quoted string
holding `$(`, `${` or a backtick. In any other command every `gh pr merge` SHALL be judged, comments
included.

#### Scenario: A command the guard cannot read exactly
- **WHEN** the session runs `echo a\ # x; gh pr merge 7`, a line `echo a\\` followed by a line `gh pr merge 7`, ``echo `date # now`; gh pr merge 7``, ``x=`a # b` && gh pr merge 7``, `echo ${x:- #}; gh pr merge 7`, `echo() { gh "$@"; }; echo gh pr merge 7` or `alias echo=:; echo gh pr merge 7` while the release is unassigned
- **THEN** each is refused as unassigned

### Requirement: A merge command's lines continue as the shell continues them
For the release rule, a line SHALL continue only when it ends in an odd number of `\`, joined to the next
with nothing between, and a `\` and a new line inside double quotes SHALL stay inside the string.

#### Scenario: A quoted line end
- **WHEN** the session runs a line `gh pr comment 7 --body "one \` followed by a line `two" && gh pr merge 7 --auto --subject "t"` while the release is unassigned
- **THEN** it is refused as unassigned
- **AND** a line `gh pr comment 7 --body "one \` followed by a line `gh pr merge 7"` exits 0 with no `gh` call

### Requirement: A remote in the short SSH form or with a trailing slash names its repository
A remote URL written `host:owner/name` or `user@host:owner/name`, and a remote of any form that names a
repository followed by one `/`, SHALL name `owner/name`. A path with more than an owner and a name, and
a folder path, SHALL name none.

#### Scenario: The short form without a user, and a trailing slash
- **WHEN** the clone's only remote is `github-work:acme/widgets`, `deploy@github.com:acme/widgets.git`, `https://github.com/acme/widgets/` or `git@github.com:acme/widgets/`, and the pull request's URL names `other/repo`
- **THEN** the hook exits 0, and with a URL under `acme/widgets` and the release unassigned the merge is refused

#### Scenario: Paths that name no repository
- **WHEN** the clone's only remote is `/srv/mirror:acme/widgets` or `host:group/team/widgets`, and the pull request's URL names `other/repo` while the release is unassigned
- **THEN** the merge is refused

### Requirement: All pull request views of one command share one bound
The `gh pr view` calls the release rule makes for one shell command SHALL together take no more than
6 s: each call gets the time left, and a call with none left SHALL NOT start and SHALL count as timed
out, so its merge is refused with the timed-out reason.

#### Scenario: Two slow views in one command
- **WHEN** each `gh pr view` takes 4 s and the session runs `gh pr merge 7 --auto; gh pr merge 7 --auto` on a pull request whose release is assigned and current
- **THEN** the hook exits 2 with `gh pr merge: the guard cannot read the pull request (gh pr view timed out after 6 s)`
