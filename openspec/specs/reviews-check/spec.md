# reviews-check Specification

## Purpose
Says what the required `devkit-reviews` check (`deliver-check --ci`, also run as `guard.mjs ci`)
judges on a pull request: which changes it checks by their script, how it treats a pull request
that touches several changes, and how it explains a failing archive pull request.

## Requirements

### Requirement: The check judges only changes on a devkit script
The check SHALL judge a selected change only when the schema its `.openspec.yaml` names (else the
project's default schema) is `devkit` or `devkit-lite`, and SHALL judge a selected change on
`devkit-project` as a slice that is not archived. For a change on any other schema it SHALL check
nothing, print the change, its schema and that nothing was checked, and exit 0. A change on a devkit
script SHALL be checked exactly as before.

#### Scenario: A change on another schema
- **WHEN** the pull request's branch selects a change whose `.openspec.yaml` names `spec-driven`, every task ticked and no review or evidence written
- **THEN** the check exits 0 and prints that the change is on the `spec-driven` script, not a devkit script, and that nothing was checked

#### Scenario: The same answer from both entries
- **WHEN** the check runs as `deliver-check.mjs --ci` and as `guard.mjs ci` on that pull request
- **THEN** both exit 0 with the same note

#### Scenario: A devkit-script change is checked as before
- **WHEN** the selected change is on `devkit-lite` and a required review is missing
- **THEN** the check exits 1 naming the missing review, as before this change

#### Scenario: A slice whose folder is not archived
- **WHEN** the pull request's branch selects an active change on `devkit-project`
- **THEN** the check exits 1 and says that a slice reaches the default branch with its folder archived in its pull request, and that `/devkit project <slice>` archives it

### Requirement: A pull request touching several changes is judged per delivered change
When the branch selects no change and the pull request touches the folders of several active
changes, the check SHALL judge each touched devkit-script change with at least one ticked task,
print one result per judged change, and exit 0 only when every judged change passes. A touched
change with no ticked task, or on another schema, SHALL be printed as a note and fail nothing.

#### Scenario: Two delivered changes, both passing
- **WHEN** the pull request touches `a` and `b`, both on `devkit-lite`, each with ticked tasks and every item met
- **THEN** the check prints a result for `a` and one for `b` and exits 0

#### Scenario: One of two delivered changes failing
- **WHEN** the pull request touches `a` and `b`, both delivered, and `b` lacks its evidence
- **THEN** the check prints both results, names what `b` lacks, and exits 1

#### Scenario: A plan and another schema ride along
- **WHEN** the pull request touches `a` (delivered, passing), `next` (on `devkit`, no ticked task) and `legacy` (on `spec-driven`)
- **THEN** the check judges only `a`, prints `next` as a plan only and `legacy` as not on a devkit script, and exits 0

#### Scenario: The branch still selects first
- **WHEN** the branch is named after `a` and the pull request also touches `b`
- **THEN** only `a` is judged, as before this change

### Requirement: A pull request that delivers no change still fails
A pull request whose touched devkit-script changes hold no ticked task SHALL fail, whether it
touches one such change or several, and the message SHALL say that the pull request delivers no
change. A pull request whose touched changes are all on other schemas SHALL pass with the note.
When it touches several and each one that holds only a plan is an open line of a roadmap, the
failure SHALL also call them roadmap seeds and say to add them to the pull request of a change
that delivers.

#### Scenario: One plan-only change
- **WHEN** the pull request touches only `next`, on `devkit`, with no ticked task
- **THEN** the check judges `next` and exits 1 on its unticked tasks, as before this change

#### Scenario: Several plan-only changes
- **WHEN** the pull request touches `next` and `later`, both on devkit scripts, neither with a ticked task
- **THEN** the check exits 1 and says that the pull request delivers no change, naming both

#### Scenario: Only changes on other schemas
- **WHEN** the pull request touches `legacy` and `old`, both on `spec-driven`
- **THEN** the check exits 0 and prints, for each, that nothing was checked

#### Scenario: Several plan-only seeds
- **WHEN** the pull request touches `next` and `later`, both on devkit scripts, neither with a ticked task, and each is an open line of a roadmap file
- **THEN** the check exits 1, says that the pull request delivers no change, naming both, and says that they are roadmap seeds to add to the pull request of a change that delivers

### Requirement: An archive pull request is judged by the archived change's script
For each folder an archive pull request brings under `openspec/changes/archive/`, the check SHALL
read the schema of that folder's own `.openspec.yaml`. A folder on `devkit-project` SHALL be judged by
the slice contract. A folder on any other schema SHALL be a note. A devkit-script folder SHALL be
checked as before: a missing retro, an unanswered proposal or a file no approved proposal names fails.

#### Scenario: The archive of a change on another schema
- **WHEN** an archive pull request brings `openspec/changes/archive/2026-11-20-legacy/`, whose `.openspec.yaml` names `spec-driven`, with no `retro.md`
- **THEN** the check exits 0 and prints that `legacy` is not on a devkit script and nothing was checked

#### Scenario: The archive of a devkit change with an unanswered proposal
- **WHEN** an archive pull request brings a `devkit-lite` folder whose retro has an unanswered proposal
- **THEN** the check exits 1 naming the unanswered proposal, as before this change

#### Scenario: The archived folder of a slice
- **WHEN** a pull request brings `openspec/changes/archive/2026-11-21-billing/`, whose `.openspec.yaml` names `devkit-project`, with no `retro.md`
- **THEN** the check judges it by the slice contract and does not ask for a retro

### Requirement: A missing retro is explained
When a devkit-script folder of an archive pull request has no `retro.md`, or one without a
`## Proposed updates` section, the check SHALL exit 1 with a message that names the file, says it
holds the change's retro with a `## Proposed updates` section and the owner's answer to each
proposal, and names the archive step that writes it.

#### Scenario: No retro.md
- **WHEN** an archive pull request brings a `devkit` folder without `retro.md`
- **THEN** the check exits 1 and its message names `<folder>/retro.md`, the `## Proposed updates` section with the owner's answers, and the retro step of the archive that writes it

#### Scenario: A retro without the section
- **WHEN** the folder's `retro.md` has no `## Proposed updates` section
- **THEN** the check exits 1 and its message says the section is missing and what it must hold

### Requirement: A slice's pull request is judged by the slice contract
For an archived `devkit-project` folder `<date>-<slice>` the pull request brings, the check SHALL
pass only when its six stage records (`business.md`, `domain-model.md`, `architecture.md`,
`implementation-plan.md`, `roadmap.md`, `review.md`) each open with their stage's header, the first
five passed or not applicable and `review.md` passed, and the ADR reviewer's verdict is approved,
recorded with no uncommitted changes, and current. Each failure SHALL be named.

#### Scenario: A complete slice
- **WHEN** the six records are settled as required, `reviews/adr-reviewer.md` says `Verdict: approved` with a commit no later commit invalidates, and the pull request touches only allowed paths
- **THEN** the check exits 0 and prints the slice and that it passed the slice contract, from both entries

#### Scenario: A phase still pending
- **WHEN** `architecture.md` says `result=pending`
- **THEN** the check exits 1 naming `architecture.md` and its result

#### Scenario: A record with no stage header
- **WHEN** the first line of `business.md` is not a stage header (a heading, an empty file, or the header on a later line)
- **THEN** the check exits 1 saying `business.md` has no stage header on its first line, from both entries

#### Scenario: A record with a malformed stage header
- **WHEN** the first line of `architecture.md` starts like a stage header and is not one (an unknown result, or no closing `-->`)
- **THEN** the check exits 1 saying `architecture.md` has a malformed stage header, from both entries

#### Scenario: No approved review
- **WHEN** `reviews/adr-reviewer.md` is missing, or its first `Verdict:` line is not approved
- **THEN** the check exits 1 naming the review file and what it lacks

#### Scenario: A review whose commit does not exist
- **WHEN** the `Commit:` line of `reviews/adr-reviewer.md` names a sha that resolves to no commit
- **THEN** the check exits 1 saying that commit does not resolve to a commit, from both entries

#### Scenario: A review recorded with uncommitted changes
- **WHEN** the `Commit:` line of `reviews/adr-reviewer.md` carries the `(uncommitted changes)` marker, whatever commit it names
- **THEN** the check exits 1 naming the review file, its commit and that it was recorded with uncommitted changes, from both entries

#### Scenario: A review made stale by a later document change
- **WHEN** a commit after the review's `Commit:` changes, against its first parent, a file under `docs/design/<slice>/`, `docs/adr/` or `docs/decisions/`
- **THEN** the check exits 1 saying the review is behind that commit and that file

#### Scenario: A merge from the default branch that brings no document
- **WHEN** the only commit after the review's `Commit:` merges the default branch and brings no file under those folders
- **THEN** the review is current

#### Scenario: A merge from the default branch that brings an ADR
- **WHEN** a commit after the review's `Commit:` merges the default branch, which added a file under `docs/adr/` after the review
- **THEN** the check exits 1 saying the review is behind that merge and naming the ADR file, so the ADR reviewer reads the new ADR

### Requirement: A slice's pull request changes only the slice's files
A pull request that brings an archived `devkit-project` folder SHALL fail when it changes a file
outside `docs/design/<slice>/`, `docs/adr/`, `docs/decisions/`, `openspec/roadmap.md` and that
archived folder; when `roadmap.md` of the folder is not applicable and it changes
`openspec/roadmap.md`; and when it changes `openspec/roadmap.md` other than by appending after the
base's bytes.

#### Scenario: A file outside the slice
- **WHEN** the pull request also changes `src/app.ts` or `docs/design/1-business-vision.md`
- **THEN** the check exits 1 naming each such file

#### Scenario: A roadmap line rewritten
- **WHEN** the pull request changes an existing line of `openspec/roadmap.md`
- **THEN** the check exits 1 saying the roadmap may only be appended to by a slice

#### Scenario: The roadmap stage does not apply
- **WHEN** `roadmap.md` of the folder says `result=not-applicable` and the pull request changes `openspec/roadmap.md`
- **THEN** the check exits 1 saying the roadmap must stay as it was

#### Scenario: Rounds appended
- **WHEN** `roadmap.md` of the folder is passed and the head's `openspec/roadmap.md` starts with every byte of the base's, followed by new rounds
- **THEN** the roadmap part of the contract is met

### Requirement: The pull request hook judges a slice by the same contract
`gh pr create`, run in a checkout whose branch names a slice whose folder is archived in that
checkout and not on the default branch, SHALL be refused, with the reasons, exactly when the slice
contract against the default branch would fail; the hook SHALL NOT judge that pull request by any
other change's reviews or evidence.

#### Scenario: A slice ready for its pull request
- **WHEN** the branch `billing` holds the archived folder of `billing`, every record is settled, the review is approved and current, and another change is active in the checkout
- **THEN** `gh pr create` is not refused

#### Scenario: A slice with a pending review
- **WHEN** `review.md` of the archived folder is missing
- **THEN** `gh pr create` is refused, naming `review.md`

#### Scenario: A review recorded with uncommitted changes
- **WHEN** the archived folder's `reviews/adr-reviewer.md` carries the `(uncommitted changes)` marker on its `Commit:` line
- **THEN** `gh pr create` is refused, saying the review was recorded with uncommitted changes

#### Scenario: A default branch that shares no history with the slice
- **WHEN** the default branch the hook compares with has no common ancestor with the slice's branch
- **THEN** `gh pr create` is refused, saying the default branch is not available to compare the slice with and that the full history must be fetched

### Requirement: The delivery settings come from the repository's default branch
The check SHALL read `devkit.delivery` from `openspec/config.yaml` as it is on the repository's
default branch, which in `two-prs` is the base branch, and never as it is on the pull request's head
or on the test branch, so that a pull request cannot change the rules it is judged by. Without that
configuration, or without `two-prs` in it, the check SHALL judge as before this change.

#### Scenario: A head that switches the model
- **WHEN** the default branch `master` says `two-prs` with `test_branch: develop` and the pull request's head changes the model to `trunk`
- **THEN** the pull request to `master` is judged under the two-pull-request rules

#### Scenario: A test-branch pull request whose own copy names no model
- **WHEN** the default branch `master` says `two-prs` with `test_branch: develop`, the copy of `openspec/config.yaml` on `develop` names no model, and the pull request to `develop` from `feat` is checked
- **THEN** it is judged under the two-pull-request rules: the check does not judge the delivery contract, says it is judged on the pull request to `master`, and exits 0

#### Scenario: A project with no model
- **WHEN** the default branch's configuration names no `devkit.delivery.model`
- **THEN** the check's output, JSON and exit code are the ones it gave before this change, and it reads nothing from GitHub

### Requirement: The check names the default branch from the event, else from the clone
The check SHALL name the default branch from the pull request event GitHub sends, else from the
clone's `origin/HEAD`. When neither names a branch it can read, it SHALL read the settings from the
pull request's base branch.

#### Scenario: The default branch named by the event
- **WHEN** the pull request event names `master` as the repository's default branch and the pull request goes to `develop`
- **THEN** the settings are read from `master`

#### Scenario: The default branch named by the clone
- **WHEN** the check runs with no pull request event and the clone's `origin/HEAD` points to `master`
- **THEN** the settings are read from `master`

#### Scenario: The default branch cannot be named
- **WHEN** the check runs with no pull request event and no `origin/HEAD`, on a pull request to `develop` whose copy of the file names no model
- **THEN** the settings are read from `develop` and the check's output, JSON and exit code are the ones it gave before this change

### Requirement: A configured base branch other than the default branch fails the check
In `two-prs`, when the default branch is named and the configured base branch is another one, the
check SHALL fail, naming both, and SHALL apply neither two-pull-request rule.

#### Scenario: The base branch is not the default branch
- **WHEN** the pull request event names `main` as the default branch and the configuration on `main` says `two-prs` with `base: master`
- **THEN** the check exits 1 with a line naming `master` and `main`

### Requirement: A pull request to the base branch waits for its pull request to the test branch
In `two-prs`, on a pull request to the base branch that the check judges, the check SHALL fail,
naming the pull request to the test branch, while no pull request to the test branch from the same
head branch or from its support branch is merged; it SHALL pass that rule once one is merged.

#### Scenario: The test-branch pull request is open
- **WHEN** the pull request to `master` from `feat` is checked and the pull request #12 to `develop` from `feat` is open
- **THEN** the check exits 1 with a line naming #12 and `develop`

#### Scenario: It is merged
- **WHEN** #12 is merged and the change's items are met
- **THEN** the check exits 0

#### Scenario: Merged from the support branch
- **WHEN** #12 from `feat` was closed and #14 to `develop` from `feat-develop` is merged
- **THEN** the rule passes

#### Scenario: No pull request to the test branch
- **WHEN** no pull request to `develop` from `feat` or `feat-develop` exists
- **THEN** the check exits 1 saying the pull request to `develop` is missing

#### Scenario: GitHub cannot be read
- **WHEN** the pull requests cannot be read (for example the job has no `pull-requests: read` permission or no `GH_TOKEN`)
- **THEN** the check exits 1 saying it cannot read the pull requests to the test branch and naming the permission and the token

### Requirement: A pull request to the base branch that holds a test-branch commit fails
In `two-prs`, on a pull request to the base branch, the check SHALL fail, naming the commit, when the
head holds a commit that is on the test branch's first-parent history and not on the base branch.

#### Scenario: The task branch merged the test branch
- **WHEN** `feat` merged `develop` and its pull request to `master` is checked
- **THEN** the check exits 1 naming the first such commit and saying the task branch never receives `develop`

#### Scenario: The task branch was merged into the test branch
- **WHEN** the pull request to `develop` from `feat` was merged with a merge commit, so the commits of `feat` are reachable from `develop`
- **THEN** this rule does not fail

#### Scenario: A clean task branch
- **WHEN** `feat` holds only its own commits on top of `master`
- **THEN** this rule does not fail

### Requirement: A pull request to the test branch is judged on its resolution only
In `two-prs`, on a pull request to the test branch, the check SHALL not judge the delivery contract,
which the pull request to the base branch carries. When its head is a support branch, it SHALL fail
while the newest conflict resolution on it lacks an approved, current verdict of each required
reviewer under `reviews/resolution/`, or one of those verdicts has an undisposed blocking finding.

#### Scenario: From the task branch
- **WHEN** the pull request to `develop` comes from `feat`
- **THEN** the check prints that the delivery contract is judged on the pull request to `master` and exits 0

#### Scenario: From a support branch with an approved resolution
- **WHEN** the pull request to `develop` comes from `feat-develop`, whose newest resolution merge both required reviewers approved at that commit
- **THEN** the check exits 0

#### Scenario: From a support branch whose resolution is not reviewed
- **WHEN** the newest resolution merge on `feat-develop` has no verdict, or a verdict recorded at an older merge, or a verdict with an undisposed `[blocking]` finding
- **THEN** the check exits 1 naming what is missing

#### Scenario: Only clean merges
- **WHEN** every merge on `feat-develop` matches Git's automatic merge
- **THEN** the resolution rule passes

### Requirement: The check asks for readiness by the flow the change follows
For a change on a devkit script, the check SHALL ask for an approved readiness exactly when the flow
version the change follows declares a readiness stage, read from the pull request's checkout. A
change that records a flow version the checkout does not hold SHALL fail the check with a message
naming that version. Which changes the check judges SHALL NOT change.

#### Scenario: A removed readiness stage is still asked
- **WHEN** the pull request's change records flow version 1, the checkout's installed `devkit` flow is version 2 with no readiness stage, and its readiness is not approved
- **THEN** the check fails on the readiness

#### Scenario: A change opened on a flow without readiness
- **WHEN** the pull request's change records flow version 2, which has no readiness stage, and every item is met
- **THEN** the check passes and prints no readiness line

#### Scenario: A recorded flow the checkout does not hold
- **WHEN** the pull request's change records flow version 7 and the checkout holds no `flows/7.json` for its script
- **THEN** the check fails and its message names version 7

#### Scenario: A change with no recorded flow
- **WHEN** the pull request's change records no flow version and every installed flow is version 1
- **THEN** the check prints and exits as before this change

### Requirement: A train's pull request is judged change by change at each one's own head
On a pull request whose head branch is `train/<n>`, the check SHALL read the train record
`openspec/trains/<n>.md` at the pull request's head and judge each boarded change by the delivery
contract it judges today (readiness, tasks and gates, reviews, findings, acceptance proof) at that
change's own head, never at the train's head.

#### Scenario: Two boarded changes, both current
- **WHEN** the record lists `alpha` and `beta`, each with approved and current reviews and current evidence at its own head
- **THEN** the check prints one result per change and passes

#### Scenario: A stale review at a boarded head
- **WHEN** `beta`'s `code-quality-reviewer` verdict was recorded before a product commit that is at `beta`'s listed head
- **THEN** the check fails naming `beta` and the stale review

### Requirement: Every boarded head is inside the train
The check SHALL fail, naming the change and the head, when a head the record lists as boarded is not an
ancestor of the pull request's head.

#### Scenario: A head pushed after the departure
- **WHEN** the record lists `alpha` at `1111111` and the train's history holds `alpha`'s earlier head `0000000` only
- **THEN** the check fails naming `alpha` and `1111111`

### Requirement: The train's own commits change only releases, the roadmap and its record, or number an ADR
Every train commit not reachable from a boarded head or from the base branch SHALL change, beyond
what Git merges by itself, only release files, the CI pin, `openspec/roadmap.md`, a named roadmap
file `openspec/roadmaps/<name>.md`, the train's own record, and the numbering of a boarded change's
unnumbered ADR; any other path SHALL fail, naming commit and path.

#### Scenario: A commit pushed onto the train
- **WHEN** a commit on `train/4` that no boarded head holds edits `plugins/x/hooks/a.mjs`
- **THEN** the check fails naming that commit and `plugins/x/hooks/a.mjs`

#### Scenario: The joins and the record
- **WHEN** the train's own commits are its join merges, whose resolutions edit only release files, and the record's commit
- **THEN** this rule passes

#### Scenario: A join that resolves a named roadmap file
- **WHEN** a join's resolution edits `openspec/roadmaps/alpha.md`
- **THEN** this rule passes, and a resolution that edits `openspec/roadmaps/Beta.md` fails naming that path

### Requirement: The numbering of an ADR a train commit may hold
The numbering of a boarded change's unnumbered ADR that a train commit may hold SHALL be the file
renamed and citations that differ only by that number, outside `openspec/changes/` or in a boarded
change's folder, and outside `openspec/changes/` also by the number of a record numbered before the
commit.

#### Scenario: A join that numbers an ADR
- **WHEN** a join renames `docs/adr/alpha.md` to `docs/adr/0027-alpha.md` and rewrites `ADR [alpha]` to `ADR 0027` in `docs/openspec-flow.md`
- **THEN** this rule passes

#### Scenario: A join that numbers an ADR and rewrites a record numbered before it
- **WHEN** the same join also rewrites `ADR [beta]` to `ADR 0012` in `docs/openspec-flow.md`, `docs/adr/0012-beta.md` being on the train before the join
- **THEN** this rule passes

#### Scenario: A join that numbers an ADR in the boarded change's own folder
- **WHEN** the same join rewrites `ADR [alpha]` to `ADR 0027` and `docs/adr/alpha.md` to `docs/adr/0027-alpha.md` in `openspec/changes/alpha/design.md`, `alpha` being boarded
- **THEN** this rule passes

#### Scenario: A join that numbers an ADR and edits a sentence
- **WHEN** the same join also changes a sentence of `docs/openspec-flow.md`, or of `openspec/changes/alpha/design.md`, that is not a citation
- **THEN** the check fails naming the join commit and that path

#### Scenario: A join that rewrites a folder of a change it does not board
- **WHEN** a join rewrites `ADR [alpha]` to `ADR 0027` in `openspec/changes/other/notes.md`, `other` not being boarded
- **THEN** the check fails naming the join commit and `openspec/changes/other/notes.md`

### Requirement: A train passes only with a green, current record
The check SHALL fail when the train record is missing or unreadable, says the suite did not pass, or
names a head after which a commit touched a path outside `openspec/`.

#### Scenario: No record
- **WHEN** the pull request from `train/4` holds no `openspec/trains/4.md`
- **THEN** the check fails saying the train record is missing and that the departure writes it

#### Scenario: A record of a red run
- **WHEN** the record of `train/4` is readable and says the suite failed
- **THEN** the check fails saying the train record did not pass

#### Scenario: A record older than the head
- **WHEN** the record says the suite passed at the train's join head and a later commit on the train edits `CHANGELOG.md`
- **THEN** the check fails saying the record is not current at the pull request's head

#### Scenario: An unclosed fence in the record
- **WHEN** the record holds a fenced block with no closing fence before its tables
- **THEN** the check fails saying the record cannot be read

### Requirement: The archives a train carries are judged as archive pull requests
For each archive the record lists as boarded, the check SHALL judge the archived folder that archive's
head brings exactly as it judges an archive pull request today: the file check against its approved
proposals and a readable retro with every proposal answered.

#### Scenario: An archive with an unanswered proposal
- **WHEN** the record lists the archive of `gamma` and its `retro.md` has a proposal with no answer
- **THEN** the check fails naming `gamma`'s archived folder and the unanswered proposal

### Requirement: The check judges a merge of the base by the change's own files
The `devkit-reviews` check SHALL judge whether the recorded evidence and reviews are current by the
same rule as the delivery checker (`change-delivery`), with the pull request's base branch
(`GITHUB_BASE_REF`, else the base the delivery checker reads) as the base and `origin/<that
branch>` as its tip, from both entries
(`deliver-check.mjs --ci` and `guard.mjs ci`).

#### Scenario: A merge of the base that brings only unrelated files
- **WHEN** a pull request's change has its evidence and approved reviews recorded at commit R, and the only later commit merges `origin/<base>` that brings product files the branch did not change
- **THEN** the check passes on the recorded evidence and reviews, from both entries

#### Scenario: A merge of the base that brings an own file
- **WHEN** the same merge also brings a change to a product file the branch changed
- **THEN** the check exits 1 naming the evidence and every review as stale, the reason naming the merge commit and that file, from both entries

#### Scenario: No origin of the base in the checkout
- **WHEN** the change's own branch selects the change, `GITHUB_BASE_REF` is unset, the checkout has no `origin/<base>`, and the only later commit merges the local base with unrelated product files
- **THEN** no merge is exempted and the check fails on the stale records, as before this rule

### Requirement: An archive pull request is not judged on the archived change's tasks
For a devkit-script folder an archive pull request brings, the check SHALL judge the retro and the
files the approved proposals name, as before, and SHALL NOT read the archived `tasks.md`, the
evidence or the reviews: an owner's forced merge archives a change with tasks left unticked.

#### Scenario: An archived change with an unticked task
- **WHEN** an archive pull request brings a `devkit` folder whose `tasks.md` has an unticked task and no `evidence.md`, and whose `retro.md` has a `## Proposed updates` section with every proposal answered
- **THEN** the check exits 0, as it does for the same folder with every task ticked

#### Scenario: The retro still decides
- **WHEN** the same folder's `retro.md` has an unanswered proposal
- **THEN** the check exits 1 naming it, as before this change

### Requirement: The archive file check passes a CI pin move in the flow page unnamed
The archive's file check SHALL leave `docs/openspec-flow.md` out of the files no approved proposal
names when its text on the archive branch, with every CI pin masked, equals its text at the merge
base with every CI pin masked. A CI pin is each `v<X>.<Y>.<Z>` on a line holding one of the pin
markers. Any other edit SHALL keep the file in that list unless an approved proposal names it.

#### Scenario: Only the pins moved
- **WHEN** an archive branch moves every CI pin of `docs/openspec-flow.md` from `v0.21.0` to `v0.21.1`, changes nothing else in the file, and no approved proposal names it
- **THEN** the file check does not name `docs/openspec-flow.md`, and the archive raises no `apply-proposals` stop for it

#### Scenario: A sentence changed beside the pins
- **WHEN** the archive branch moves the pins and also changes a sentence or adds a paragraph of `docs/openspec-flow.md`, and no approved proposal names it
- **THEN** the archive stops with `files no approved proposal names: docs/openspec-flow.md`

#### Scenario: A pin line with other words changed
- **WHEN** the archive branch changes words other than the version on a pin line, or adds a new pin line
- **THEN** the file check names `docs/openspec-flow.md`

#### Scenario: The real archive of review-writer-prompt
- **WHEN** the flow page changes exactly as commit c561553 changed it
- **THEN** the file check does not name it

### Requirement: A pin file the check cannot compare stays unnamed
The archive's file check SHALL name `docs/openspec-flow.md` when the file is missing at the merge
base or on the archive branch, or when either text cannot be read, unless an approved proposal names
it. A change of the final newline alone SHALL count as a change beyond the pins. An empty file is a
text, not a missing file, and SHALL be compared like any other text.

#### Scenario: The file is new on the archive branch
- **WHEN** the merge base has no `docs/openspec-flow.md` and the archive branch adds it
- **THEN** the file check names `docs/openspec-flow.md`

#### Scenario: The file is deleted on the archive branch
- **WHEN** the archive branch deletes `docs/openspec-flow.md`, committed or only in the working tree
- **THEN** the file check names `docs/openspec-flow.md`

#### Scenario: The file is present but cannot be read
- **WHEN** `docs/openspec-flow.md` exists at the merge base and on the archive branch, but either text cannot be read, and no approved proposal names it
- **THEN** the file check names `docs/openspec-flow.md`

#### Scenario: Only the final newline changed
- **WHEN** the archive branch removes or adds the final newline of `docs/openspec-flow.md` and changes nothing else in it
- **THEN** the file check names `docs/openspec-flow.md`

#### Scenario: The file is empty at the merge base
- **WHEN** `docs/openspec-flow.md` is an empty file at the merge base and is still empty on the archive branch
- **THEN** the file is compared as a text, not treated as missing, and the file check does not name it

### Requirement: The local archive stop and the reviews check apply one pin-line rule
The local archive stop of `deliver-check` and the `devkit-reviews` check on an archive pull request
SHALL reach the same verdict on `docs/openspec-flow.md` for the same archive branch. The check SHALL
run from the three files the consumer workflow downloads, and SHALL NOT count the file as a release
file when it resolves a merge conflict.

#### Scenario: A pin-only archive pull request on CI
- **WHEN** `devkit-reviews --ci` runs on an archive pull request whose only unnamed edit is a pin move in `docs/openspec-flow.md`
- **THEN** the check passes, and it passes when run from only `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs`

#### Scenario: The same branch beyond the pin
- **WHEN** the same archive pull request also changes a sentence of `docs/openspec-flow.md`
- **THEN** the check fails naming `docs/openspec-flow.md`, as the local archive stop does

#### Scenario: A merge conflict in the flow page beyond the pin
- **WHEN** a change or archive pull request conflicts with its base in `docs/openspec-flow.md` beyond its pins
- **THEN** the conflict still blocks as before this change

### Requirement: No test file passes the archive file check by its content
The archive's file check SHALL pass no file other than `docs/openspec-flow.md` by its content. A
change to a test file, `plugins/openspec/hooks/change-loop-compozy.test.mjs` included, SHALL be named
unless an approved proposal names it, in the local archive stop and in `devkit-reviews --ci` alike.

#### Scenario: Only the pin assertions of the loop's test changed
- **WHEN** an archive branch changes `plugins/openspec/hooks/change-loop-compozy.test.mjs` only in `assert.match(flow, /v<X>\.<Y>\.<Z>/, ...)` or `assert.doesNotMatch(flow, /v<X>\.<Y>\.<Z>/, ...)` lines or the `// Invariant: the CI snippet pins the current release` comment, and no approved proposal names the file
- **THEN** the local archive stop and `devkit-reviews --ci` both name `plugins/openspec/hooks/change-loop-compozy.test.mjs`

### Requirement: The train's citation rewrites are judged line by line
A text file present before and after a train commit, outside `openspec/changes/` or in a boarded
change's folder but its `release.md`, and no test file or fixture, SHALL pass when every changed line
is the line before with an unnumbered citation of a record that commit numbered turned into its
number, even if the file held the number before; this rule SHALL NOT take a changed `- ADR:` line of
a boarded change's folder. A refusal SHALL name the commit and path and say such citations are allowed.

#### Scenario: A file of the boarded change that already quoted the number
- **WHEN** a join numbers `docs/adr/alpha.md` to `docs/adr/0027-alpha.md`, `alpha` being boarded, and rewrites `ADR [alpha]` to `ADR 0027` on one line of `openspec/changes/alpha/evidence.md`, whose other line already held `ADR 0027` before the join
- **THEN** this rule passes and the check names no path of that commit

#### Scenario: A file outside the change folders that already quoted the number
- **WHEN** the same join rewrites `ADR [alpha]` to `ADR 0027` on one line of `docs/alpha.md`, whose other line already held `ADR 0027`
- **THEN** this rule passes

#### Scenario: A number turned back into the unnumbered citation
- **WHEN** the same join also turns `ADR 0027` back into `ADR [alpha]` on a line of `openspec/changes/alpha/evidence.md`
- **THEN** the check fails naming the join commit and `openspec/changes/alpha/evidence.md`

#### Scenario: A number written where the line held no unnumbered citation
- **WHEN** the same join also writes `ADR 0027` on a line of `openspec/changes/alpha/evidence.md` that held no `ADR [alpha]`
- **THEN** the check fails naming the join commit and `openspec/changes/alpha/evidence.md`

#### Scenario: A line that changes something besides the citation
- **WHEN** the same join turns `ADR [alpha]` into `ADR 0027` on a line of `openspec/changes/alpha/evidence.md` and also changes a word of that line
- **THEN** the check fails naming the join commit and `openspec/changes/alpha/evidence.md`

#### Scenario: The same rewrite in a folder of a change the train does not board
- **WHEN** the same join rewrites `ADR [alpha]` to `ADR 0027` on one line of `openspec/changes/other/notes.md`, whose other line already held `ADR 0027`, `other` not being boarded
- **THEN** the check fails naming the join commit and `openspec/changes/other/notes.md`

#### Scenario: The file form of the citation
- **WHEN** the same join rewrites `docs/adr/alpha.md` to `docs/adr/0027-alpha.md` on one line of `openspec/changes/alpha/design.md`, whose other line already held `ADR 0027`
- **THEN** this rule passes

#### Scenario: A test file or the boarded change's release note
- **WHEN** the same join rewrites `ADR [alpha]` to `ADR 0027` on one line of `docs/x.test.mjs` or of `openspec/changes/alpha/release.md`, whose other line already held `ADR 0027`
- **THEN** the check fails naming the join commit and that path

#### Scenario: An `- ADR:` line of the boarded change's folder
- **WHEN** the same join rewrites the path `docs/adr/alpha.md` of the `- ADR:` line of `openspec/changes/alpha/decisions.md` to `docs/adr/0027-alpha.md`, and another line of that file already held `ADR 0027`, so that the whole-file comparison refuses it too
- **THEN** the check fails naming the join commit and `openspec/changes/alpha/decisions.md`

#### Scenario: A record the commit did not number
- **WHEN** a train commit adds `docs/adr/0027-alpha.md` where no `docs/adr/alpha.md` was before it, and turns `ADR [alpha]` into `ADR 0027` on one line of `docs/alpha.md`, whose other line already held `ADR 0027`
- **THEN** the check fails naming that commit and `docs/alpha.md`

#### Scenario: The refusal says what the train's own commits may change
- **WHEN** the check refuses a path of a train commit on train 2
- **THEN** the refusal reads `<commit> (<subject>) changes <path>: the train's own commits change only release files, the CI pin, the roadmap files, openspec/trains/2.md, its folder openspec/trains/2/ and the citations of an ADR numbered at the join`

### Requirement: The train's line rule follows every rewrite of the join
Outside `openspec/changes/`, provided the commit numbered at least one record, the line rule SHALL
also take the rewrite of a record numbered before the commit, as the join writes it for a landed
record it cites: on each changed line, each such record SHALL have both its citation forms turned
into its number or both kept as written. The record the commit renamed from `<slug>.md` to
`<NNNN>-<slug>.md` SHALL pass when its text after the rename is its text before through the same line
rule.

#### Scenario: A file that quoted the new number and cites a record numbered earlier
- **WHEN** a join numbers `docs/adr/alpha.md` to `docs/adr/0027-alpha.md`, `alpha` being boarded, and in `docs/x.md`, which already held `ADR 0027`, rewrites `ADR [alpha]` to `ADR 0027` on one line and `ADR [beta]` to `ADR 0012` on another, `docs/adr/0012-beta.md` being on the train before the join
- **THEN** the check names no path of that commit

#### Scenario: A line that quotes the path of a record numbered earlier
- **WHEN** the same join turns the line `See ADR [alpha], first drafted as docs/adr/beta.md.` of `docs/x.md` into `See ADR 0027, first drafted as docs/adr/beta.md.`, beta being cited nowhere as `ADR [beta]`
- **THEN** the check names no path of that commit

#### Scenario: A line that rewrites one record numbered earlier and keeps another's path
- **WHEN** the same join turns the line `ADR [alpha] builds on ADR [gamma], first drafted as docs/adr/beta.md.` of `docs/x.md` into `ADR 0027 builds on ADR 0013, first drafted as docs/adr/beta.md.`, `docs/adr/0013-gamma.md` being on the train before the join
- **THEN** the check names no path of that commit

#### Scenario: A record numbered earlier rewritten in one of its two forms
- **WHEN** a train commit that numbers alpha as that join does turns the line `ADR [alpha] follows ADR [beta] (docs/adr/beta.md).` of `docs/x.md` into `ADR 0027 follows ADR 0012 (docs/adr/beta.md).`
- **THEN** the check fails naming that commit and `docs/x.md`

#### Scenario: A record numbered earlier rewritten on one changed line and kept on another
- **WHEN** a train commit that numbers alpha as that join does turns `ADR [alpha] follows ADR [beta].` into `ADR 0027 follows ADR 0012.` on one line of `docs/x.md` and `ADR [alpha] replaces docs/adr/beta.md.` into `ADR 0027 replaces docs/adr/beta.md.` on another
- **THEN** the check names no path of that commit

#### Scenario: A record numbered earlier rewritten on one line and kept on an unchanged line
- **WHEN** a train commit that numbers alpha as that join does turns `ADR [alpha] follows ADR [beta].` into `ADR 0027 follows ADR 0012.` on one line of `docs/x.md` and leaves its line `See ADR [beta].` unchanged
- **THEN** the check names no path of that commit

#### Scenario: A line with the rewrites of records numbered earlier and a changed word
- **WHEN** a train commit that numbers alpha as that join does turns the line `ADR [alpha] builds on ADR [gamma], first drafted as docs/adr/beta.md.` of `docs/x.md` into `ADR 0027 rests on ADR 0013, first drafted as docs/adr/beta.md.`
- **THEN** the check fails naming that commit and `docs/x.md`

#### Scenario: The same lines in the boarded change's folder
- **WHEN** a train commit that numbers alpha as that join does writes the same two rewrites in `openspec/changes/alpha/notes.md`, which already held `ADR 0027`
- **THEN** the check fails naming the join commit and `openspec/changes/alpha/notes.md`, since the join keeps another record's citation as written in that folder

#### Scenario: The renamed record that quoted its own number
- **WHEN** the join renames `docs/adr/alpha.md`, which held `# ADR [alpha]: alpha` and a line quoting `ADR 0027`, to `docs/adr/0027-alpha.md` with its heading rewritten to `# ADR 0027: alpha` and nothing else changed
- **THEN** the check names no path of that commit

#### Scenario: The renamed record with a line that rewrites one earlier record and keeps another's path
- **WHEN** the same rename also turns the record's line `Builds on ADR [gamma], first drafted as docs/adr/beta.md.` into `Builds on ADR 0013, first drafted as docs/adr/beta.md.`
- **THEN** the check names no path of that commit

#### Scenario: A numbered copy beside the kept record
- **WHEN** a train commit keeps `docs/adr/alpha.md` and adds `docs/adr/0027-alpha.md` whose text is the exact rewrite of `docs/adr/alpha.md`
- **THEN** the check fails naming that commit and `docs/adr/0027-alpha.md`, since no record was renamed

#### Scenario: A renamed record with another edit
- **WHEN** the same rename also changes a word of another line of the record, or of its line that rewrites `ADR [gamma]` and keeps `docs/adr/beta.md`
- **THEN** the check fails naming the join commit and `docs/adr/0027-alpha.md`

### Requirement: The train's own record includes its folder of the same number
On a pull request from `train/<n>`, the train's own record SHALL be the file `openspec/trains/<n>.md` and every file under the folder `openspec/trains/<n>/` of the same number. A train commit that adds or edits files in that folder SHALL pass the rule on the train's own commits, whose refusal SHALL name the folder right after the record. No other path under `openspec/trains/` SHALL pass as the record, and the record file SHALL still be required.

#### Scenario: The record's commit with its TAP files
- **WHEN** the record's commit on `train/4` adds `openspec/trains/4.md` and `openspec/trains/4/change-beta__plugins.x.hooks.x.test.mjs.tap`
- **THEN** the rule on the train's own commits passes

#### Scenario: A file under another train's folder
- **WHEN** a commit on `train/4` that no boarded head holds adds `openspec/trains/3/change-beta__a.tap`
- **THEN** the check fails naming that commit and `openspec/trains/3/change-beta__a.tap`

#### Scenario: The folder without the record
- **WHEN** the pull request from `train/4` holds `openspec/trains/4/` with a `.tap` file and no `openspec/trains/4.md`
- **THEN** the check fails saying the train record is missing and that the departure writes it

#### Scenario: A red update's commit with its TAP files
- **WHEN** the record's rewrite by `depart --update` on `train/4` adds `openspec/trains/4/run-3__plugins.x.hooks.x.test.mjs.tap`
- **THEN** the rule on the train's own commits does not name that commit or that path

#### Scenario: A folder whose name only starts with the number
- **WHEN** a commit on `train/4` that no boarded head holds adds `openspec/trains/4x/a.tap`
- **THEN** the check fails naming that commit and `openspec/trains/4x/a.tap`

#### Scenario: A file beside the record under another name
- **WHEN** a commit on `train/4` that no boarded head holds adds `openspec/trains/4.md.bak`
- **THEN** the check fails naming that commit and `openspec/trains/4.md.bak`, and its line lists what the train's own commits may change with `openspec/trains/4.md, its folder openspec/trains/4/` among them

### Requirement: The train's own-commit rule accepts the Number item the join wrote
In a train commit, the record a boarded change's join numbered SHALL be judged as if its header item
`- Number: <NNNN>, given by the delivery train at the join of change <id>`, with no suffix or
` (train <n>)` of this train, held the `- Number: none` item of its unnumbered form, `<NNNN>` being the
record's number and `<id>` a boarded change. Any other item text SHALL fail as before. A change's own
pull request check SHALL judge its commits as before.

#### Scenario: A join that numbers an ADR and writes its item
- **WHEN** a join of train 4 renames `docs/adr/alpha.md`, whose header holds a three-line `- Number: none; ...` item, to `docs/adr/0027-alpha.md` holding `- Number: 0027, given by the delivery train at the join of change alpha`, `alpha` being boarded
- **THEN** the train's own-commit rule passes for `docs/adr/0027-alpha.md`, and so does the same join with ` (train 4)` at the end of the item

#### Scenario: The written item beside a rewritten citation in the record
- **WHEN** the same join also rewrites, on another line of the record, a citation of a record numbered before it
- **THEN** the train's own-commit rule passes for `docs/adr/0027-alpha.md`

#### Scenario: An item that is not the join's
- **WHEN** the item reads `- Number: 0026, given by ...` for the record numbered 0027, or names a change the train does not board, or ends ` (train 5)` on train 4, or the unnumbered form held no `- Number: none` item
- **THEN** the check fails naming the join commit and `docs/adr/0027-alpha.md`

#### Scenario: A change's own pull request
- **WHEN** a commit on a change's own branch renames its record and writes the same item
- **THEN** that commit is judged as it was before this rule
