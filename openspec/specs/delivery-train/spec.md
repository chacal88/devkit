# delivery-train Specification

## Purpose
Lets a trunk project deliver its reviewed changes and archives together on a delivery train, so the
whole suite runs once per batch and a merge of a sibling never makes a boarded change redo its
evidence or its review.

## Requirements

### Requirement: The train is switched on by one setting on a trunk model
`openspec/config.yaml` SHALL accept `devkit.delivery.train`, whose value is the project's
whole-suite command. A missing or empty value SHALL leave every behaviour as it was before this
change. A value SHALL be accepted only with `devkit.delivery.model` `trunk` or `trunk-auto`.

#### Scenario: No train key
- **WHEN** the configuration names no `devkit.delivery.train`, whatever its model and `ship:` map
- **THEN** the delivery checker's steps, JSON and exit codes and the loop's actions are the ones they gave before this change

#### Scenario: The train on a trunk model
- **WHEN** the block holds `model: trunk-auto` and `train: "node --test all.test.mjs"`
- **THEN** a change of the project is delivered by the train and the whole-suite command is `node --test all.test.mjs`

#### Scenario: An empty value
- **WHEN** the block holds `model: trunk` and `train:` with no value
- **THEN** the train is off and nothing is refused

### Requirement: A quoted train setting is read as YAML reads it
A quoted value of `devkit.delivery.train` SHALL be read up to its closing quote as YAML reads it:
inside double quotes `\"` SHALL be a quote and `\\` a backslash, neither ending the value, and
inside single quotes `''` SHALL be a quote; a backslash before any other character SHALL be kept as
written.

#### Scenario: A command with escaped quotes
- **WHEN** the block holds `model: trunk-auto` and `train: "node -e \"process.exit(0)\""`
- **THEN** the whole-suite command is `node -e "process.exit(0)"`, the same in the settings the loops read, the delivery checker and the train

### Requirement: A train setting the model cannot carry is refused
A train value with the model `two-prs`, or with no `devkit.delivery.model`, or whose value opens a
quote it never closes, SHALL be a configuration error that names the setting and why, and nothing SHALL
run on it. An escaped quote inside double quotes SHALL close nothing.

#### Scenario: The train with two pull requests
- **WHEN** the block holds `model: two-prs`, both branch names and `train: "npm test"`
- **THEN** every `/devkit` verb that runs and the delivery checker refuse to run, saying the train runs only with `trunk` or `trunk-auto` because `two-prs` delivers each change through pull requests of its own

#### Scenario: The train with no model
- **WHEN** the block holds `train: "npm test"` and no `model`
- **THEN** the same commands refuse to run, saying the train needs the model `trunk` or `trunk-auto`

#### Scenario: An unclosed quote
- **WHEN** the block holds `model: trunk` and `train: "npm test`
- **THEN** the same commands refuse to run, naming the train setting and its value

#### Scenario: An escaped quote at the end
- **WHEN** the block holds `model: trunk` and `train: "npm test \"`, whose only quote after the first is escaped
- **THEN** the same commands refuse to run as for an unclosed quote, naming the train setting and its value

### Requirement: A reviewed change boards the train
In a train project, a change SHALL be boarded when every task and gate is done, its reviews are
approved and current at its head, its findings are disposed, its acceptance criteria are proven, its
pull request is open at its local head with a complete body and is not a draft, its conversation is
answered and no check of it fails. Being behind or in conflict with the base, and pending checks, SHALL
not keep it off.

#### Scenario: Boarded with pending checks
- **WHEN** every item above holds and the change's `check` is still running
- **THEN** the change is reported as boarded and its run ends waiting for the owner's train, saying the train is departed by `/devkit train` typed by the owner or, in a conducted run, by the run's session

#### Scenario: Behind the base
- **WHEN** every item above holds and its pull request is behind `main`
- **THEN** the change is reported as boarded, not sent to update its branch

#### Scenario: A failing check keeps it off
- **WHEN** every item above holds but a check of its pull request fails
- **THEN** the change is not boarded and the next step fixes the check, as before this change

#### Scenario: A push after boarding
- **WHEN** a boarded change gets a new commit outside `openspec/`
- **THEN** it is no longer boarded and the next step records the evidence and the review again

#### Scenario: A ready pull request still boards
- **WHEN** every item above holds and GitHub reports the change's pull request as not a draft
- **THEN** the change is reported as boarded, as before this change

### Requirement: A merge of the base costs a boarded change nothing
While a change is boarded, a merge into the base branch that does not touch the change's own head
SHALL leave its evidence and its reviews current, and no step SHALL update its branch, record its
evidence or run its review again.

#### Scenario: A sibling merges
- **WHEN** a boarded change's pull request falls behind `main` because a sibling merged
- **THEN** the change is still boarded, its evidence and every review are current, and its next action is the same end as before the merge

### Requirement: Auto-merge is never enabled on a boarded pull request
In a train project, devkit SHALL never enable auto-merge on a change's own pull request or on an
archive pull request, and SHALL disable it first where it finds it on.
In a conducted run, a ready pull request whose every changed file is under `openspec/` boards no
train and is exempt: it merges on its required checks as in a project with no train
(`roadmap-conductor`, "A pull request of openspec files only boards no train"). Outside a conducted
run the rule holds.

#### Scenario: Auto-merge left on from before
- **WHEN** a change of a train project has auto-merge on and every boarding item holds
- **THEN** the next step disables auto-merge, and the one after reports the change boarded

#### Scenario: Auto-merge on in a trunk project
- **WHEN** the model is `trunk`, the train is on, and a change's own pull request has auto-merge on
- **THEN** the delivery checker reads the pull request's auto-merge state and the next step disables it

#### Scenario: Auto-merge on an archive pull request
- **WHEN** an archive pull request of a train project has auto-merge on and its retro answers and files pass
- **THEN** the next step disables auto-merge, and the one after reports the archive boarded

#### Scenario: An archive of openspec files only in a conducted run
- **WHEN** an archive pull request whose every changed file is under `openspec/` is ready in a conducted run of a `trunk-auto` train project
- **THEN** it is not boarded, and the next step enables auto-merge on it instead of disabling it

### Requirement: Boarding order is the order in which changes became boarded
Changes SHALL board in the order they became boarded: a change by the commit time of the newest commit
at its head that records one of its review verdicts, an archive by the commit time of its head. Equal
times SHALL be ordered by pull request number.

#### Scenario: Two changes approved one after the other
- **WHEN** the reviews of `alpha` were recorded at 10:00 and those of `beta` at 09:00
- **THEN** the train joins `beta` first, then `alpha`

### Requirement: A ready archive boards like a change
In a train project, an archive pull request SHALL board when its retro proposals are all answered, its
files pass the archive file check, its head is the local head with nothing uncommitted, it is not a
draft and no check of it fails. No archive branch SHALL be updated because another one merged, and the
archive step of one change SHALL not wait for another change's archive.

#### Scenario: Two archives at once
- **WHEN** two changes reach their archive step at the same time in a roadmap run
- **THEN** both archive branches are created, both archive pull requests open and both board, and neither branch is updated with the base

#### Scenario: A ready archive pull request still boards
- **WHEN** an archive pull request of a train project passes every item above and is not a draft
- **THEN** the archive is reported as boarded, as before this change

### Requirement: A train departs on request, one at a time
`/devkit train` SHALL start a train only when one or more changes or archives are boarded and no train
is under way. A train is under way from its departure until its pull request is merged or closed. A
change that boards while a train is under way SHALL wait for the next one.

#### Scenario: A second request
- **WHEN** `/devkit train` is typed while the pull request of `train/4` is open
- **THEN** no new train starts, the reply names train 4 and its state, and the boarded changes stay queued

#### Scenario: Nothing boarded
- **WHEN** `/devkit train` is typed and no change or archive is boarded
- **THEN** nothing is created and the reply says nothing is boarded

#### Scenario: A project with no train
- **WHEN** `/devkit train` is typed in a project whose configuration names no `devkit.delivery.train`
- **THEN** the run ends blocked with a reply saying the project has no delivery train and that `devkit.delivery.train` switches it on, and nothing is created

#### Scenario: A departure under way
- **WHEN** `/devkit train` is typed while another departure holds the train lock, taken less than six hours before
- **THEN** no second departure starts, and the run ends waiting for the owner with a reply saying a train is departing and naming the lock file the owner may delete when no departure runs

#### Scenario: A lock older than six hours
- **WHEN** the train lock was taken more than six hours before and a boarded change exists
- **THEN** the departure takes the lock over and the train departs

### Requirement: The train joins the boarded heads in order
A departure SHALL cut `train/<n>` from the base branch as `origin` holds it after a fetch, `<n>` being
one more than the highest train number on the base branch or on `origin`, and SHALL merge each boarded
head in boarding order with a merge commit, never changing a change's own branch.

#### Scenario: Two changes and an archive
- **WHEN** `alpha`, the archive of `gamma` and `beta` are boarded in that order and the highest train is 3
- **THEN** `train/4` is cut from `origin/main` and holds three merge commits, of `alpha`'s head, `chore/archive-gamma`'s head and `beta`'s head in that order, and none of the three branches moved

### Requirement: Release numbers follow the boarding order on the train only
Each join of a head with no release note SHALL renumber the release files the joined head bumped
above the train's tip, keeping the kind of each bump, so the first boarded takes the lowest number.
Every boarded branch SHALL keep its own numbers. A head with a release note SHALL be numbered from
its note instead, as "A join numbers the release a boarded change's note states" says.

#### Scenario: Two minor bumps from the same release
- **WHEN** `main` is at 0.29.0 and `alpha` and `beta` each bump devkit-openspec to 0.30.0 with a CHANGELOG entry
- **THEN** after the joins the train holds 0.31.0, the CHANGELOG holds `beta`'s entry as 0.31.0 above `alpha`'s as 0.30.0, and both change branches still say 0.30.0

#### Scenario: A description only the joined head edited
- **WHEN** a head with no release note bumps pack `a` from 0.6.0 to 0.6.1 and edits `a`'s `description` in its `plugin.json` and in its `marketplace.json` entry, and the train's tip bumped `a` to 0.7.0 without editing either description
- **THEN** the join exits 0 with `resolved: true`, both manifests of the train carry 0.7.1 and the head's description, and `python3 scripts/gen-catalog.py --check` passes on the committed tree

#### Scenario: A field only the train edited
- **WHEN** the train's tip edited a manifest field beyond the version fields and the joined head with no release note only bumped that manifest's version
- **THEN** the join exits 0 and the committed manifest keeps the train's value of that field with the renumbered version

#### Scenario: Two different fields of one manifest
- **WHEN** the joined head with no release note edited one field of a manifest beyond its version fields and the train's tip edited another field of the same manifest
- **THEN** the join exits 0 and the committed manifest holds both edits and the renumbered version

#### Scenario: A pack entry or a manifest the joined head added
- **WHEN** the joined head with no release note added or removed a pack entry of `marketplace.json`, or added a manifest the merge base lacks
- **THEN** the join exits 2 with an `error` starting `a manifest was edited beyond its version:`, while an entry or a manifest only the train added stays the train's and does not refuse the join

### Requirement: A join conflict outside the release files takes the change off
A join whose conflicts are only in release files, in the CI pin, or in `openspec/roadmap.md` where the
joined side only ticks lines, SHALL be resolved by rule. A conflict in any other path SHALL take that
change off the train with the paths attached, and the train SHALL go on without it. A manifest field
the joined head and the train both edited SHALL take the change off the same way.

#### Scenario: A conflict in product code
- **WHEN** `beta` conflicts with the train's tip in `plugins/x/hooks/a.mjs`
- **THEN** `beta` is not in the train, the train record lists it as left with `plugins/x/hooks/a.mjs`, and the other boarded changes leave on the train

#### Scenario: Two neighbouring roadmap ticks
- **WHEN** two archives tick neighbouring lines of `openspec/roadmap.md` and their joins conflict there
- **THEN** the conflict is resolved with both lines ticked and nothing else of the file changed

#### Scenario: A roadmap edit that is not a tick
- **WHEN** a joined archive both ticks a line and rewrites another line of `openspec/roadmap.md`, and the join conflicts in that file
- **THEN** the archive is taken off the train with `openspec/roadmap.md` attached

#### Scenario: A manifest field both sides edited
- **WHEN** a joined head with no release note and the train's tip both edited the `description` of pack `a` in `plugins/a/.claude-plugin/plugin.json`, to the same value or to different values
- **THEN** the join exits 2 with `resolved: false` and an `error` starting `a manifest field was edited on both sides:` naming that file and `description`, the train's branch is at its old tip with no merge in progress and a clean tree, and the join's `conflicts` is `["plugins/a/.claude-plugin/plugin.json"]`, the path the departure attaches when it takes the change off

### Requirement: The whole suite runs once at the train's head
After the joins, the departure SHALL run the configured whole-suite command once at the train's head
and record the result, with every boarded and left change, in the train record
`openspec/trains/<n>.md`, committed on the train branch.

#### Scenario: A green train
- **WHEN** the suite passes at the train's head
- **THEN** the record says the result passed, names the head it ran at, lists each boarded change with its head, pull request and boarding order, and the train branch holds the record's commit

### Requirement: A red train takes the culprit off
When the suite fails at the train's head, the departure SHALL find the smallest red prefix of the train
in boarding order by bisection, take its last change off with the failure attached, and run the suite
once more on a train of every other boarded change, again until the train is green or empty.

#### Scenario: Two changes that fail together
- **WHEN** `alpha` and `beta` each pass the suite alone and fail together, and boarded in that order
- **THEN** `beta` leaves the train with the failing output attached in the record, and the train of `alpha` and the others runs the suite once more and departs green

#### Scenario: The base itself is red
- **WHEN** the first boarded change is the smallest red prefix and the suite also fails on the base branch alone
- **THEN** no train departs, no change is taken off, and the run ends blocked saying the base branch fails its suite

### Requirement: A change taken off returns to its own cycle
A change listed as left by a train SHALL, while its head is the one the record lists, wait on GitHub
until that train's pull request is merged or closed, and then be handed to the implementer to merge the
base branch and fix the attached failure, resolve the attached paths, or address the reason the owner
gave when the change was held. A held change that lacks the simulated-head row it needs SHALL first be
handed `verify`, whether or not that train is open.

#### Scenario: While its train is open
- **WHEN** `beta` left train 4 at its current head and the pull request of train 4 is still open
- **THEN** `beta`'s run ends waiting on GitHub, naming that pull request, and no stage is handed

#### Scenario: Left on a red train
- **WHEN** `beta` left train 4 as the culprit and the pull request of train 4 merged
- **THEN** `beta`'s next action hands the implementer the merge of `origin/main` and the failure the record attached

#### Scenario: The fix is pushed
- **WHEN** `beta`'s head changed after it left the train
- **THEN** the left entry no longer applies and `beta` follows the ordinary steps until it boards again

#### Scenario: Held by the owner
- **WHEN** train 4 lists `beta` as left `held` at its current head with the reason `red on its own head`, the pull request of train 4 is open, and `beta` needs no simulated-head row or its current evidence holds a passing one
- **THEN** `beta`'s run ends waiting on GitHub naming that pull request, and is not boarded
- **AND** once that pull request is merged or closed, `beta`'s next action hands the implementer the merge of `origin/main` and the reason `red on its own head`, with no failure and no paths

#### Scenario: Held by the owner without its simulated-head row
- **WHEN** train 4 lists `beta` as left `held` at its current head, `beta` needs a simulated-head row, and its evidence holds no `train head` row
- **THEN** `beta`'s next action is `verify`, carrying the simulated-head step, whether the pull request of train 4 is open, merged or closed, and never `wait-train` or `rejoin-train`
- **AND** once the new evidence is committed, `beta`'s head is no longer the one the record lists, so the held entry no longer applies and `beta` follows the ordinary steps until it boards again

### Requirement: An archive taken off waits for its train
An archive the record of a train lists as left at its pull request's head SHALL wait on GitHub while
that train's pull request is open, and SHALL never be reported as boarded at that head.

#### Scenario: An archive left while its train is open
- **WHEN** the archive of `delta` left train 4 at its head and the pull request of train 4 is open
- **THEN** `delta`'s run ends waiting on GitHub naming that pull request, and the archive is not boarded

### Requirement: An archive taken off merges the base or stops for the owner
Once the train an archive left is merged or closed, an archive that left for a conflict SHALL merge the
base branch into its branch when that merge conflicts only in release files, the CI pin or roadmap
ticks, and SHALL otherwise stop for the owner naming the conflicting paths. An archive that left for a
red suite SHALL stop for the owner with the record's failure. An archive the owner held SHALL stop for
the owner with the reason the record gives.

#### Scenario: Only a roadmap tick in the way
- **WHEN** train 4 merged and the archive of `delta`, which left it for a conflict, now conflicts with `main` only in ticked lines of `openspec/roadmap.md`
- **THEN** the next step merges `origin/main` into `chore/archive-delta` with the ticks resolved, then pushes it, and at its new head the archive boards again

#### Scenario: A merge not pushed yet
- **WHEN** train 4 merged, the archive of `delta` left it for a conflict, and the local branch `chore/archive-delta` already holds the merge of `origin/main` while the archive pull request still has the older head
- **THEN** the next step pushes `chore/archive-delta` to `origin`, never with force, and nothing is merged again

#### Scenario: Two archives edit one canonical spec
- **WHEN** train 4 merged with the archive of `gamma` and the archive of `delta`, which left it, conflicts with `main` in `openspec/specs/change-coordination/spec.md`
- **THEN** the run stops for the owner naming the archive of `delta` and that path, nothing is merged, and the archive does not board again at that head

#### Scenario: An archive left on a red train
- **WHEN** the archive of `delta` left train 4 as the culprit and train 4 merged
- **THEN** the run stops for the owner naming train 4 and the failure its record attached

#### Scenario: An archive held by the owner
- **WHEN** train 4 lists the archive of `delta` as left `held` at its head with the reason `wait for the owner's review` and train 4 merged
- **THEN** the run stops for the owner with a reply naming train 4 and that reason, nothing is merged, and the archive does not board again at that head

### Requirement: The departure pushes the train branch and opens its pull request
The departure SHALL push the train branch and open one pull request to the base branch from it.

#### Scenario: A departed train not pushed yet
- **WHEN** the local branch `train/4` holds its record and `origin` has no `train/4`
- **THEN** the next step pushes `train/4` to `origin`, never with force

#### Scenario: A pushed train with no pull request
- **WHEN** `train/4` is on `origin` and no pull request has it as its head
- **THEN** the next step opens one pull request from `train/4` to the base branch whose body is the train record

### Requirement: In trunk-auto devkit enables auto-merge on the train's pull request
In `trunk-auto` devkit SHALL enable auto-merge on the train's pull request with the merge method
`merge`, pinned to its head, once its record is green and current and it is not behind, unless
GitHub reports the pull request mergeable already (`CLEAN`: every required check passed, no
conflict).

#### Scenario: Trunk with automatic merge
- **WHEN** the project's `merge_method` is `squash`, the model `trunk-auto`, the train's record is green, and a required check of the train's pull request still runs
- **THEN** auto-merge is enabled on the train's pull request with the merge method `merge` and its head

#### Scenario: Automatic merge already on
- **WHEN** the model is `trunk-auto` and auto-merge is on for the train's pull request
- **THEN** the run ends waiting on GitHub for that pull request to merge

#### Scenario: A check of the train fails
- **WHEN** a check of the train's pull request fails
- **THEN** the run ends blocked naming the check and its link, and auto-merge is not enabled

#### Scenario: A record that did not pass or is not current
- **WHEN** the train's record says the suite failed, or a commit outside `openspec/` follows the head it ran at
- **THEN** the run ends blocked naming the record's problem, and auto-merge is not enabled

#### Scenario: Merge commits not allowed
- **WHEN** the model is `trunk-auto` and the repository does not allow merge commits or auto-merge
- **THEN** the run ends blocked naming the missing setting and the setup command that allows merge commits

### Requirement: A train's pull request GitHub reports clean is merged directly at that head
When GitHub reports a train's pull request `CLEAN` in `trunk-auto`, devkit SHALL merge it at the
head GitHub reported `CLEAN` with exactly `gh pr merge <n> --merge --match-head-commit <head> --body
"<body>"`, never with `--admin`, `--auto` or a force.

#### Scenario: Trunk with automatic merge, the pull request already mergeable
- **WHEN** the model is `trunk-auto`, the train's record is green and current, its checks passed, auto-merge is off, and GitHub reports the train's pull request `CLEAN`
- **THEN** the next step merges it directly and auto-merge is not asked for

#### Scenario: Auto-merge refused because the checks finished meanwhile
- **WHEN** auto-merge was asked for while a check ran, GitHub refused it because the pull request had become mergeable, and the loop is called again with that step's progress key
- **THEN** the next step is the direct merge with its `--body`, and the run does not end blocked

### Requirement: The direct merge's body records that the merge was direct and why
The `<body>` of the direct merge of a train's pull request SHALL be `devkit train <n>: direct merge.
GitHub reported pull request #<number> CLEAN at <head> (every required check passed, no conflict),
where auto-merge is refused or not needed.` with the train's number, the pull request's number and
the full head filled in, so the merge commit on the base branch records that the merge was direct
and why.

#### Scenario: The direct merge's command
- **WHEN** the model is `trunk-auto` and GitHub reports the train's pull request `CLEAN` at its head
- **THEN** the next step's command is exactly `gh pr merge <number> --merge --match-head-commit <head> --body "<body>"` with `<body>` `devkit train <n>: direct merge. GitHub reported pull request #<number> CLEAN at <head> (every required check passed, no conflict), where auto-merge is refused or not needed.`, with no `--admin`, no `--auto` and no force, and the run after the merge goes on to the merged train's steps

#### Scenario: The base after a direct merge and after an automatic one
- **WHEN** one train's pull request was merged directly and another's by auto-merge
- **THEN** the body of the first's merge commit on the base branch holds the direct merge's text naming `CLEAN` and the head, and the second's merge commit holds no such text

### Requirement: Nothing reaches the train branch between the clean read and the direct merge
devkit SHALL add no commit to the train branch and push nothing to it between the read of `CLEAN`
and the direct merge, and SHALL NOT edit `openspec/trains/<n>.md` for it.

#### Scenario: No commit before the direct merge
- **WHEN** GitHub reports the train's pull request `CLEAN` at its head and the next step is the direct merge
- **THEN** the train branch's head when it merges is the head GitHub reported `CLEAN`, the one the command's `--match-head-commit` names, no commit was added to the train branch or pushed since that read, and `openspec/trains/<n>.md` is the record the departure wrote

### Requirement: devkit merges directly only a train's own pull request
devkit SHALL merge directly only a train's own pull request, never a change's own pull request or an
archive's.

#### Scenario: A change's own pull request GitHub reports clean
- **WHEN** a change's own pull request, or an archive's, has its checks passed and GitHub reports it `CLEAN`
- **THEN** devkit does not merge it directly: it boards the train, or takes the step it took before this change (auto-merge enabled with `--auto`), and the train's steps never name its number

### Requirement: A train's pull request in any other status keeps the auto-merge path
In `trunk-auto`, any status of the train's pull request other than `CLEAN` SHALL keep the path of
auto-merge: auto-merge enabled and the wait, or the train brought up to date when it is behind.

#### Scenario: A train pull request that is not clean
- **WHEN** the model is `trunk-auto` and GitHub reports the train's pull request `BLOCKED`, `UNSTABLE`, `DIRTY`, `UNKNOWN` or `HAS_HOOKS`, or a check still runs
- **THEN** auto-merge is enabled on it with the merge method `merge` pinned to its head as before, and it is not merged directly

#### Scenario: The base moved under an open train
- **WHEN** an unboarded pull request merged into `main` while the train's pull request is open and behind
- **THEN** the train merges `origin/main` with its releases renumbered above it, runs the suite once more, records it, and its pull request goes on

### Requirement: In trunk the train's run waits for the owner's merge
In `trunk` the train's run SHALL end waiting for the owner's merge.

#### Scenario: Trunk with checks still running
- **WHEN** the model is `trunk` and a check of the train's pull request is pending
- **THEN** the run ends waiting on GitHub for the checks, not for the owner

#### Scenario: Trunk
- **WHEN** the model is `trunk` and the train's record is green
- **THEN** the run ends waiting for the owner, naming the train's pull request

### Requirement: A merged train delivers every boarded change
Once the train's pull request is merged, every boarded change SHALL count as delivered. A boarded pull
request GitHub left open SHALL be closed with a comment naming the train and its pull request.

#### Scenario: GitHub marks the change merged
- **WHEN** the train's pull request merged and GitHub reports `alpha`'s pull request as merged
- **THEN** `alpha` goes on to its retro and nothing is posted on its pull request

#### Scenario: GitHub leaves it open
- **WHEN** the train's pull request merged and `beta`'s pull request is still open at the head the record lists
- **THEN** it is closed with a comment naming train 4 and its pull request, and `beta` goes on to its retro

#### Scenario: The train's checkout is removed
- **WHEN** the pull request of `train/4` merged and the worktree or the local branch `train/4` is still there
- **THEN** the next step removes that worktree and deletes the local branch, and no other branch or worktree

### Requirement: A boarded change waits for the departure, a change on a train waits on GitHub
A boarded change SHALL end its run waiting for the owner, saying it is boarded and that `/devkit train`
departs the train. A change carried by an open train SHALL end waiting on GitHub, naming the train's
pull request, and `/devkit status` SHALL show both as their states say.

#### Scenario: The status board
- **WHEN** `alpha` is boarded and `beta` rides the open train 4
- **THEN** `/devkit status` shows `alpha` in the block of changes waiting for the owner and `beta` under way, its row naming the train's pull request

### Requirement: A join numbers the release a boarded change's note states
When a boarded head carries a release note, its join SHALL keep the train's release lines, apply the
note's bumps above the train's tip with its changelog entry, CI pins and catalog, and number the
change's unnumbered ADRs with the next free numbers on the train's tip, rewriting their citations as
the delivery does, the change's own folder included. A head with no note SHALL be joined as before.
A join that cannot number SHALL take the change off the train with the reason attached.

#### Scenario: Two notes that bump the same pack
- **WHEN** `main` is at devkit-openspec 0.29.0, and `alpha` and `beta` both carry notes with `devkit-openspec: minor` and touch no release line
- **THEN** the train joins both with no conflict, holds 0.31.0, the CHANGELOG holds `beta`'s entry as 0.31.0 above `alpha`'s as 0.30.0, the CI pins name v0.31.0, and both branches are unchanged

#### Scenario: Two unnumbered ADRs
- **WHEN** the base's highest ADR is `0026`, `alpha` adds `docs/adr/alpha.md` and `beta` adds `docs/adr/beta.md`, and each change's own `design.md` cites and links its record
- **THEN** the train holds `0027-alpha.md` and `0028-beta.md`, the citations outside the change folders and in each change's own `design.md` name those numbers, and every link of `openspec/changes/alpha/` and `openspec/changes/beta/` to its record resolves on the train's head

#### Scenario: Another boarded change's folder
- **WHEN** `beta`'s folder cites `ADR [alpha]` and `alpha` is joined first
- **THEN** the join of `alpha` changes no file of `openspec/changes/beta/`

#### Scenario: A noted change beside an old one
- **WHEN** `alpha` carries a note and `beta` bumps its own manifest with no note
- **THEN** `alpha` is numbered from its note and `beta` is renumbered above it by the kind of its own bump, as before

#### Scenario: A citation the train cannot resolve
- **WHEN** `beta` cites `ADR [gamma]` and neither the base nor an earlier join numbered `gamma`
- **THEN** `beta` is not in the train, and the record lists it as left with a reason naming `gamma`

#### Scenario: A project with no release file setting
- **WHEN** the project names no `devkit.release_tag` and the boarded head `alpha` carries a `release.md` and bumps its own manifest
- **THEN** `alpha` is joined as before this rule, renumbered above the train by the kind of its own bump, and its `release.md` is not read

### Requirement: A train that empties keeps its record outside every checkout
When every boarded change leaves the train, the departure SHALL end with the result empty, create
no train branch, worktree, commit or pull request, and take no train number. It SHALL write the
train record, with the result empty and every left change with its reason and its failing output,
as an uncommitted file `<git common dir>/devkit-trains/<n>.md` outside every checkout's tracked
tree, and name that file in its output and in its reply.

#### Scenario: Every change left red
- **WHEN** `alpha` and `beta` are boarded, the highest train is 3, and the suite fails on every train that holds either of them
- **THEN** the departure ends with the result empty and lists `alpha` and `beta` as left `red`, each with the failing output of its last red run
- **AND** `<git common dir>/devkit-trains/4.md` holds a record whose result is empty, whose Boarded table is empty, which lists both as left with their reason, and which holds the failing output of each
- **AND** the reply says the train emptied and nothing was boarded, and names that file
- **AND** no `train/4` branch, no train worktree and no commit exist, and the root checkout's status is what it was before the departure

#### Scenario: Emptied by a conflict
- **WHEN** the only boarded change conflicts with the base branch in product code
- **THEN** the departure ends with the result empty, the change is listed as left by `conflict` with its paths and no failing output, and the record file is written as for a red train

#### Scenario: A second empty departure
- **WHEN** a departure emptied as train 4 and the next departure empties too
- **THEN** the next departure is numbered 4 again and its record replaces the file `<git common dir>/devkit-trains/4.md`

### Requirement: A draft pull request waits for the owner to mark it ready
In a train project, a change or an archive whose pull request is a draft and meets every other boarding
item SHALL not be boarded: its run SHALL end waiting for the owner to mark the pull request ready for
review, and no step of the flow SHALL mark a pull request ready. In a project with no train, and for a
pull request that boards no train (in a conducted run, one whose every file is under `openspec/`), a
draft SHALL change no step.

#### Scenario: A draft change
- **WHEN** a change of a train project meets every boarding item and GitHub reports its pull request as a draft
- **THEN** the change is not boarded, its run ends waiting for the owner with a reply naming the pull request and saying it boards once marked ready for review, and no command marks it ready

#### Scenario: A draft archive
- **WHEN** an archive pull request of a train project passes every boarding item and is a draft
- **THEN** the archive is not boarded and its run ends waiting for the owner the same way

#### Scenario: An earlier step still comes first
- **WHEN** a draft change of a train project has a failing check
- **THEN** the next step fixes the check, as for a pull request that is not a draft

#### Scenario: A project with no train
- **WHEN** a project with no `devkit.delivery.train` has a change whose pull request is a draft
- **THEN** the change's next step is the one it would be if the pull request were not a draft

#### Scenario: A conducted archive with only openspec files
- **WHEN** in a conducted run of a train project an archive pull request whose every file is under `openspec/` is a draft and passes every other item
- **THEN** it boards no train, and its next step is the one it would be if the pull request were not a draft

### Requirement: A departure lists a draft as skipped
A departure SHALL not join a pull request that is a draft and SHALL list it in `skipped` with the reason
`its pull request is a draft`.

#### Scenario: A draft beside a ready change
- **WHEN** `alpha` is boarded and `beta` meets every boarding item but its pull request is a draft
- **THEN** the train joins `alpha` only, and the departure's `skipped` lists `beta`'s pull request with the reason `its pull request is a draft`

### Requirement: A departure takes a boarded pull request off on the owner's request
`train-loop.mjs depart` SHALL take `--leave <number> --why <reason>` pairs, repeatable, added only on the
owner's written request. Each named boarded pull request SHALL not be joined, the others SHALL depart as
before, and the record SHALL list each taken-off one in its `## Left` table with `Why` `held` and the
trimmed reason in `Detail`, with no failure block.

#### Scenario: One pull request taken off
- **WHEN** `alpha` and `beta` are boarded and the departure runs with `--leave <beta's number> --why "red on its own head"`
- **THEN** the train joins `alpha` only, and the record's `## Left` table has a row of kind `change` for `beta` with its pull request number, its head, `Why` `held` and `Detail` `red on its own head`

#### Scenario: Two pairs
- **WHEN** `alpha`, `beta` and `gamma` are boarded and the departure names `beta` and `gamma`, each with its reason
- **THEN** the train joins `alpha` only and the record lists `beta` and `gamma` as `held`, each with its own reason, in boarding order

#### Scenario: Every boarded pull request taken off
- **WHEN** every boarded pull request is named with `--leave`
- **THEN** the departure ends with the result empty, runs no suite, creates no train branch, worktree or commit, writes its record under `<git common dir>/devkit-trains/<n>.md` with each one `held`, and its reply says the train emptied and that those pull requests stay boarded for the next departure

### Requirement: A bad request to take a pull request off is refused before anything is built
A departure SHALL refuse, with a reply naming what is wrong and without creating a branch, worktree,
commit or lock: a `--leave` number outside the boarded set, a `--leave` value that is not a pull request
number, a number given twice, a `--leave` without its `--why`, a `--why` without a `--leave` before it,
an empty reason, a reason holding `|`, a backtick or a line break, and `--leave` with `--update`.

#### Scenario: A number outside the boarded set
- **WHEN** the departure runs with `--leave 99 --why "x"` and pull request 99 is not boarded
- **THEN** the departure is refused naming 99, and no train branch, worktree, commit or lock exists afterwards

#### Scenario: A value that is not a pull request number
- **WHEN** the departure runs with `--leave abc --why "x"`
- **THEN** the departure is refused naming `abc` as not a pull request number, and nothing is built

#### Scenario: A number given twice
- **WHEN** the departure runs with `--leave 12 --why "x" --leave 12 --why "y"`
- **THEN** the departure is refused naming 12 as given twice, and nothing is built

#### Scenario: A reason that would break the record
- **WHEN** the reason of a `--leave` is empty, or holds `|`, a backtick or a line break
- **THEN** the departure is refused naming the pull request and what its reason holds, and nothing is built

#### Scenario: An unpaired flag
- **WHEN** a `--leave` has no `--why` before the next `--leave` or the end, or a `--why` has no `--leave` before it
- **THEN** the departure is refused naming the flag that has no pair, and nothing is built

#### Scenario: Taking off an open train
- **WHEN** `depart --update` is run with `--leave`
- **THEN** it is refused, saying to close the train's pull request and depart again, and the open train is unchanged

### Requirement: The simulated train head is switched on by one setting
`openspec/config.yaml` SHALL accept `devkit.delivery.train_head`, one command string, read only
while the delivery train is on. A missing or empty value, or any value in a project without a train,
SHALL leave every behaviour as it was before this change. With the train on, a value that opens a
quote it never closes, or a value holding a `|`, which no cell of the evidence table can hold, SHALL
be a configuration error naming the setting and its value, except in CI (the CI requirement).

#### Scenario: A train and no simulated-head key
- **WHEN** the block holds `model: trunk-auto` and `train: "npm test"` and no `train_head`
- **THEN** the delivery checker's steps, JSON and exit codes and the loop's actions are the ones they gave before this change, for every change

#### Scenario: The key without a train
- **WHEN** the block holds `model: trunk` and `train_head: "npm test"` and no `train`
- **THEN** nothing is refused and no change is asked for a simulated-head run

#### Scenario: An unclosed quote with the train on
- **WHEN** the block holds `model: trunk`, `train: "npm test"` and `train_head: "npm test`
- **THEN** the delivery checker refuses to run, naming `devkit.delivery.train_head` and its value

#### Scenario: A command holding a pipe with the train on
- **WHEN** the block holds `model: trunk`, `train: "npm test"` and `train_head: "npm test | tee out.txt"`
- **THEN** the delivery checker refuses to run, naming `devkit.delivery.train_head` and its value

### Requirement: A change that adds an ADR needs a simulated-head row before its pull request
In a project with the train and the key, a change of a devkit script whose branch adds a decision
record, numbered or not, SHALL reach no pull request, and SHALL not board, until the Gates table
of its `evidence.md` (the next requirement) holds a current `pass` row whose first cell starts `train head` and that
names the declared command. That row SHALL not stand for any gate row of the change's own head.

#### Scenario: The row is missing
- **WHEN** such a change has every task ticked, current evidence with every gate row and every criterion row, approved current reviews, and no `train head` row
- **THEN** the next step is `verify`, carrying the command of the step and the declared command, and never `review`, `open-pr` or `boarded`

#### Scenario: The row passes
- **WHEN** the same change's current evidence holds, in its Gates table, `| train head | \`node scripts/test-suite.mjs --own-files\` | pass: ... |` and the declared command is that one
- **THEN** item 1 is met and the change goes on to its review and its pull request as before this change

#### Scenario: The simulated head's row does not prove the change's own head
- **WHEN** the declared command is also a gate command of `tasks.md` and the evidence holds only the `train head` row for it
- **THEN** item 1 still lacks the gate row of the change's own head

#### Scenario: A change that adds no record
- **WHEN** a change in the same project adds no file directly under `docs/adr/` or `docs/decisions/`
- **THEN** no `train head` row is asked and its steps are the ones they were before this change

### Requirement: The simulated-head row is read only from a Gates table
The `train head` row SHALL be read only from a table of a section headed `Gates`, at any heading
level; a row inside a fenced block, read as the delivery checker reads the fences of `tasks.md`, or
in another section's table SHALL not be read as that row.

#### Scenario: A passing row quoted outside the Gates table
- **WHEN** the evidence's only `train head` row is a passing one inside a fenced block of the Gates section, or in the table of another section, in current or stale evidence
- **THEN** item 1 is not met by it and the next step is `verify`, carrying the simulated-head step

### Requirement: CI asks for no simulated-head row and keeps it apart
The CI check `devkit-reviews` SHALL ask for no `train head` row. For a change the delivery checker
asks the row of (the train on for its devkit script, the key declaring a value the checker accepts,
the branch adding a record; the settings read from the checkout's `openspec/config.yaml`), a
`train head` row SHALL stand for no gate row in CI either. With the train on for a devkit script, a
value the delivery checker refuses SHALL fail the check in CI, item 1 naming the setting and the value.

#### Scenario: The simulated head's row alone in CI
- **WHEN** CI judges such a change whose evidence's only row for its gate command is a passing `train head` row
- **THEN** item 1 names the gate command as without a passing row and the check fails

#### Scenario: The gate row and no simulated-head row in CI
- **WHEN** CI judges such a change whose evidence holds the passing gate row and no `train head` row
- **THEN** item 1 is met by its gate rows and no `train head` row is asked

#### Scenario: A refused value in CI
- **WHEN** CI judges a change on a devkit script, with the train on and `train_head: "npm test`, its branch adding a record or not, and every other row of item 1 met
- **THEN** the check fails, and item 1 is open with a reason that names `devkit.delivery.train_head` and the value `npm test`, in the words the delivery checker refuses it with

#### Scenario: A value holding a pipe in CI
- **WHEN** CI judges a change on a devkit script, with the train on and `train_head: "npm test | tee out.txt"`, its branch adding a record or not
- **THEN** the check fails, and item 1's reason names `devkit.delivery.train_head` and the value `npm test | tee out.txt`

#### Scenario: A refused value with no train in CI
- **WHEN** CI judges a change in a project that declares no train and `train_head: "npm test`
- **THEN** it judges every row as it did before this change, and no reason names `devkit.delivery.train_head`

#### Scenario: Settings declared only on the branch
- **WHEN** CI judges a change whose branch adds a record and whose own commit declares the train and the key, the default branch declaring neither, and whose evidence's only row for its gate command is a passing `train head` row
- **THEN** item 1 names the gate command as without a passing row and the check fails

#### Scenario: No key, no train or no added record in CI
- **WHEN** CI judges a change with any of the three missing, the key, when declared, holding a value the delivery checker accepts
- **THEN** it judges every row as it did before this change

### Requirement: The simulated head is the train's join of the change
The step SHALL run the declared command in a worktree at `origin/<base>` with the branch's committed
head joined as the train joins it, through the one helper the train's build uses, so the record the
branch carries unnumbered is numbered there and its citations rewritten as the train would.

#### Scenario: A test that pins the placeholder
- **WHEN** a change with a release note adds `docs/adr/foo.md`, and its declared command runs a test file, `pin.test.mjs`, that fails unless `docs/adr/foo.md` exists and passes at the branch's own head (the join rewrites citations in every tracked file but test files and fixtures)
- **THEN** the step fails with exit 1, and its report names `docs/adr/foo.md` numbered on the simulated head

#### Scenario: Not needed
- **WHEN** the step runs in a project without a train, or without the key, or for a change that is not on a devkit script, or for a change that adds no record
- **THEN** it exits 0 answering `not-needed` with the reason, and creates no worktree

#### Scenario: The step cannot run
- **WHEN** the step finds the declared `train_head` value refused with the train on (a quote it never closes, or a `|`), uncommitted changes outside `openspec/`, no change or more than one for the checkout, cannot fetch `origin/<base>`, cannot add its worktree, or the join fails with an error that names no conflicting path
- **THEN** it exits 3 with the error, runs no command, and leaves no worktree

#### Scenario: A join that refuses the change's release files
- **WHEN** the join exits 2 with an error, such as an unreadable release note or a manifest edited beyond its version
- **THEN** the step answers an error with exit 3 and the join's text, not a conflict, so no merge of the base is asked for

#### Scenario: The train builds the same head
- **WHEN** the train departs with that change boarded
- **THEN** it joins the change through the same helper, and its departure, record and pull request are the ones they were before this change

### Requirement: The step leaves no worktree behind
Whether the declared command passes or fails, the join conflicts, or the step is interrupted by a
signal, the step SHALL remove the worktree it created and its folder. A worktree a killed step left
SHALL be removed by the next run of the step; a worktree of a running step or of anything else SHALL
be kept.

#### Scenario: Pass, fail and conflict
- **WHEN** the step ends with exit 0, 1 or 2
- **THEN** `git worktree list` shows no worktree it created and its folder does not exist

#### Scenario: Interrupted
- **WHEN** the step receives `SIGTERM` while the declared command runs
- **THEN** the command's processes stop, the worktree and its folder are gone, and the step exits 143

#### Scenario: Interrupted during the join
- **WHEN** the step receives `SIGTERM` while it joins the branch
- **THEN** the declared command never starts, the worktree and its folder are gone, and the step exits 143

#### Scenario: A killed run's leftover
- **WHEN** a step's process was killed with no chance to clean up and another run of the step starts
- **THEN** the new run removes that worktree and names it, and keeps a worktree whose step is still running

### Requirement: A red run or a join conflict holds the delivery
A `train head` row that records a failed run or a join conflict, in current evidence, SHALL open no
pull request: the next step SHALL hand the change to the implementer, naming the failing command for
a red run, and naming the conflicting paths and the merge of the base into the branch for a conflict.

#### Scenario: A red run
- **WHEN** the current evidence holds a `train head` row whose last cell starts `fail:`, and no criterion row records a defect
- **THEN** the next step is `fix-train-head` with `why: red` and the declared command, handed to `devkit-core:tdd-implementer`

#### Scenario: A conflict
- **WHEN** the current evidence holds a `train head` row whose last cell starts `conflict:` and names `` `src/a.mjs` ``, and no criterion row records a defect
- **THEN** the next step is `fix-train-head` with `why: conflict` and the path `src/a.mjs`, and its brief asks to merge the base into the branch

#### Scenario: The step ends with no result to record
- **WHEN** the step the `verify` hand-off names exits 3, is interrupted, or answers `not-needed`
- **THEN** the verifier writes no `train head` row and reports `defect-found` with the step's error or reason, and the next step stays `verify`, never `fix-train-head`, `review` or `open-pr`

### Requirement: A failing row is set aside once the branch merged its base since the run
The verifier SHALL record on every `train head` row the base commit the run was joined onto and the
branch head it joined. A row that records a failed run or a conflict SHALL stop being acted on, and
SHALL count as missing, once the branch holds that base commit and the recorded branch head did not:
the branch has merged the base since the run, and the step SHALL run again.

#### Scenario: The base merge resolves a conflict and leaves the evidence current
- **WHEN** the current evidence holds a `conflict` row recorded on base commit `B`, and the branch then merges a base that contains `B`, changing none of the change's own lines
- **THEN** the delivery checker's next step is `verify`, carrying the simulated-head step, and not `fix-train-head`; the loop hands that `verify` once its check of the plan after a merge of the base is green

#### Scenario: A new run on the same base
- **WHEN** the step runs again after that merge and the join still conflicts on base commit `B`
- **THEN** the new `conflict` row, whose recorded branch head contains `B`, is acted on: the next step is `fix-train-head`

### Requirement: A failing row is set aside when the branch changed only openspec files since the run
A `train head` row that records a failed run or a conflict SHALL also count as missing when the
branch head differs from the recorded branch head only in paths under `openspec/`, the change's own
`evidence.md` and `proof/` files apart.

#### Scenario: A fix confined to openspec/
- **WHEN** the current evidence holds a `fail:` row recorded on branch head `F`, and the branch then commits a change to a file under `openspec/` that is not the change's `evidence.md` or a file of its `proof/` folder, and to no other path
- **THEN** the row counts as missing: the delivery checker's next step is `verify`, carrying the simulated-head step, and not `fix-train-head`

#### Scenario: A fix that reaches past openspec/
- **WHEN** the branch head differs from the recorded branch head `F` in a file under `openspec/` and in a file outside it
- **THEN** the row is not set aside for that diff: the delivery checker reads it as written, and the evidence goes stale by the product commit as before

#### Scenario: Only the run's own evidence since the run
- **WHEN** the branch head is the recorded branch head `F`, or differs from it only in the change's `evidence.md` and files of its `proof/` folder
- **THEN** the row is acted on as written: the next step is `fix-train-head`

### Requirement: A train head row whose recorded commits cannot be read is acted on as written
A `train head` row whose recorded commits cannot be read SHALL be acted on as written.

#### Scenario: A row whose recorded commits cannot be read
- **WHEN** the current evidence holds a `conflict` or `fail:` row whose last cell holds no `(base <sha>, branch <sha>)`, or names a commit the repository does not hold
- **THEN** the row is acted on as written: the next step is `fix-train-head`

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

### Requirement: The departure hands each suite run a report folder
Every whole-suite run of a departure, a bisection probe, the base's own run or `depart --update` SHALL get a new empty folder's absolute path in `DEVKIT_TRAIN_REPORT_DIR`. A report there SHALL never change the run's result, the command's exit code. A run with no readable report, or whose read reports name no failing test and no TAP file, SHALL leave the record as before this change, apart from naming a report it could not read: the last 80 lines of the output once its `pass` lines are dropped.

#### Scenario: A suite that writes no report
- **WHEN** the train's command writes nothing into the folder and fails with `beta`, the later of `alpha` and `beta`
- **THEN** `beta` leaves `red`, its `## Failure of` section holds the last 80 lines of the smallest red prefix's run once its `pass` lines are dropped and no failing test, and the train branch holds no folder `openspec/trains/1/`

#### Scenario: A report the departure cannot read
- **WHEN** the suite writes a report file of a version the departure does not know, or one that is not JSON
- **THEN** the record keeps the output tail, names that report file as not read with the reason, and the departure's result and its left entries are those of the same run with no report

#### Scenario: A green run that wrote a report
- **WHEN** the suite exits 0 and its report names a failing test
- **THEN** the run counts as passed and nobody leaves for it

#### Scenario: The command's other part fails
- **WHEN** the train's command is `node scripts/test-suite.mjs && python3 scripts/check.py`, the suite passes and writes a report with no failing test, and `check.py` fails with `beta`
- **THEN** `beta` leaves `red` with the output tail only

#### Scenario: The suite's pass lines leave the tail
- **WHEN** a red run's output holds lines that start `pass <seconds>s ` (the summary line of a passing file), a `FAIL` line, a `LEFT` line, lines that hold the word `pass` anywhere else or start `pass` without the seconds, and the `suite:` line
- **THEN** the run's tail, in its `## Failure of` section and in the reply of a red `depart --update`, holds no line that starts `pass <seconds>s ` and holds every other line in its order, the `FAIL`, `LEFT` and `suite:` lines included

#### Scenario: The window counts the lines left
- **WHEN** a red run's output holds 100 other lines, then 79 lines that start `pass <seconds>s `, a `FAIL` line and the `suite:` line
- **THEN** the tail holds the last 80 of the 102 lines left, the other lines from the 23rd on, the `FAIL` line and the `suite:` line, and a run whose output holds no line that starts `pass <seconds>s ` keeps the last 80 lines of its output as before

### Requirement: A change taken off red names its failing tests and keeps their files' TAP
When a departure takes a change off for a red suite and the smallest red prefix's run wrote a report, the record SHALL name, in that change's `## Failure of` section after the output tail, each failing test's file, name and error, and SHALL keep each failing file's TAP as a `.tap` file in `openspec/trains/<n>/`, committed in the record's commit, naming each kept file.

#### Scenario: One failing test
- **WHEN** `alpha` and `beta` are boarded in that order, the suite fails only with both, and its report names the failing test `beta clash` of `plugins/x/hooks/x.test.mjs` with the error `AssertionError: clash` and that file's TAP
- **THEN** the record of `train/1` lists `beta` as left `red`, its `## Failure of` section holds the output tail and then the file, the name `beta clash` and the error, the record's commit adds `openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap` holding that TAP, and the record names that file

#### Scenario: The run of the smallest red prefix
- **WHEN** three changes are boarded, the full train's run and the probe of the first two fail with different failing tests, and the probe of the first alone passes
- **THEN** the second change leaves, and its named tests and kept TAP files are those of the probe of the first two, the run whose tail the record keeps

#### Scenario: The leaver's details on a train that departs
- **WHEN** a change left `red` and the rebuilt train passes
- **THEN** the train's pull request carries the record and the `.tap` files, and the record still parses with the leaver's `failure` being the output tail

#### Scenario: A held entry beside a red leaver
- **WHEN** `alpha`, `beta` and `gamma` are boarded, the departure is asked to take `alpha` off (`--leave`), and the suite fails only with `beta` and writes a report
- **THEN** the train departs with `gamma`, its record's `## Left` lists `alpha` as `held` and then `beta` as `red`, only `beta` has a `## Failure of` section with its failing tests, no section is written for `alpha`, and every `.tap` file of `openspec/trains/1/` belongs to `beta`

### Requirement: The kept failure details are bounded and say what they left out
For each failing run it keeps, the departure SHALL keep at most 20 lines of error per test, name at most 50 failing tests, keep at most 256 KB of each TAP file and at most 20 TAP files, and one record's failing-test text SHALL stop at 40,000 characters over all its failures, the kept sections of earlier runs included. Past each limit the record SHALL say what was left out.

#### Scenario: More than 50 failing tests
- **WHEN** a red run's report names 60 failing tests
- **THEN** the record names the first 50 in file order and says 10 more failing tests are not named

#### Scenario: A long error
- **WHEN** a failing test's error holds 30 lines
- **THEN** the record holds its first 20 lines and a line saying 10 more lines were left out

#### Scenario: A large TAP file
- **WHEN** a failing file's TAP is 300 KB
- **THEN** the kept `.tap` file holds the last 256 KB from a line start, under a first line saying how many bytes were cut, and the record marks that file as cut

#### Scenario: The record's size limit
- **WHEN** two changes leave red in one departure and their failing tests' text would take more than 40,000 characters
- **THEN** the record names tests only while that text stays at or under 40,000 characters, and each change with tests not named for it says how many are not named for the record's size limit

#### Scenario: More than 20 failing files
- **WHEN** a red run's report keeps the TAP of 25 failing files
- **THEN** 20 `.tap` files are kept in file order and the record names the other 5 test files as not kept

#### Scenario: The size limit over a kept run section
- **WHEN** the record already holds the failure section of an earlier run whose named tests take 40,000 characters, and a new red run has a failing test
- **THEN** the new run's section names no test and says 1 more failing test is not named for the record's size limit

### Requirement: Each list of names the record holds is bounded
The names of the TAP files not kept and the lines of the reports not read SHALL each take at most
4,000 characters per list, measured as the length of the list's written items joined by their
separator, label and count excluded. The record SHALL name whole items only and SHALL count the
items it does not name: a list its own limit cuts says `(the list's limit of 4000 characters)`.

#### Scenario: The list of TAP files not kept at its limit
- **WHEN** the names of the TAP files not kept, as written and joined by `, `, take 3,999 characters, exactly 4,000 characters, or 4,001 characters with the last name
- **THEN** the record names every file in the first two cases, and in the third names all but the last and adds `and 1 more (the list's limit of 4000 characters)`

#### Scenario: The list of reports not read at its limit
- **WHEN** the lines of the reports not read, joined by newlines, take 3,999 characters, exactly 4,000 characters, or 4,001 characters with the last line
- **THEN** the record writes every line in the first two cases, and in the third all but the last and a last line `- 1 more reports not read (the list's limit of 4000 characters)`

### Requirement: The lists of names of one record share one budget
Over one record, the lists of TAP files not kept and of reports not read of every owner together
SHALL take at most 12,000 characters by the same measure: the lists a record's kept raw sections
already write spend that budget first, and the lists the record writes anew spend what is left in
the order the record writes them. A list the record's budget cuts, an item past it still within its
own limit, says `(the record's limit of 12000 characters)`.

#### Scenario: The record's budget at its edge
- **WHEN** the lists of one record take, in the order written, 4,000, 4,000 and 1,000 characters, then a last list of reports not read takes 2,999 characters, exactly 3,000 characters, or 3,001 characters with its last line
- **THEN** the record writes every list whole in the first two cases, and in the third writes the last list's first line and a last line `- 1 more reports not read (the record's limit of 12000 characters)`

#### Scenario: A kept run section spends the budget first
- **WHEN** a red `depart --update` rewrites a record whose kept run section already names 8,000 characters of TAP files not kept and reports not read, and the new run leaves 4,000 characters of TAP names not kept and one report not read
- **THEN** the kept section is written back unchanged, the new run names its TAP files whole, and its report is counted with `(the record's limit of 12000 characters)`

### Requirement: Every owner keeps its failure section and its row whatever the budget
Every owner SHALL keep its failure section and its row in the record whatever the budget leaves of
its lists.

#### Scenario: Ten owners over the record's budget
- **WHEN** a red train's record has ten owners, each leaving 4,000 characters of names of TAP files not kept and 4,000 characters of lines of reports not read
- **THEN** the two kinds of list of all ten owners together take at most 12,000 characters, every owner still has its `Failure of` section and its `## Left` row, and each owner whose list the budget cut writes that list's line with the count of items not named and `(the record's limit of 12000 characters)`

### Requirement: A kept TAP file's name fits and is unique
A kept TAP file's name SHALL take at most 200 bytes. The departure and `depart --update` SHALL name it `<owner>__<flattened path>.tap` when that name fits and no entry of that name is in the folder, and otherwise SHALL cut it and end it with 8 hex digits of the SHA-256 of the test file's path so that it fits and is unique. A TAP file that cannot be copied SHALL be named in the record as not kept, and SHALL never stop a departure or an update.

#### Scenario: A name at the limit
- **WHEN** the plain names of three failing files' TAP take 199, 200 and 201 bytes
- **THEN** the first two are kept under their plain names, and the third under a 200-byte name ending in 8 hex digits of its path's SHA-256

#### Scenario: A long test file path on a departure
- **WHEN** a change leaves red and its run's report keeps the TAP of a failing file whose path holds 300 characters
- **THEN** the train departs, its record's commit adds that TAP under a 200-byte hashed name, and the record names that file

#### Scenario: A long test file path on an update
- **WHEN** a red `depart --update` keeps the TAP of a failing file whose path holds 300 characters
- **THEN** the update's commit adds that TAP under a 200-byte hashed name and the record names it

#### Scenario: Two paths that flatten alike
- **WHEN** a run's report keeps the TAP of `a.b.test.mjs` and of `a/b.test.mjs`
- **THEN** two `.tap` files are kept, the first under its plain name and the second under a hashed name, and two paths that do not flatten alike keep their plain names

#### Scenario: A TAP file that cannot be copied on a departure
- **WHEN** a change that stays on the train commits a file at `openspec/trains/1`, and another change leaves red with a report and a TAP file
- **THEN** the train departs, and the record names the leaver's failing file as not kept

#### Scenario: A TAP file that cannot be copied on an update
- **WHEN** the base merged by a red `depart --update` holds a file at `openspec/trains/1`
- **THEN** the update ends as a red update does, and its commit holds the record naming the failing file as not kept

### Requirement: An emptied train keeps its TAP files beside its record
A departure that ends with the result empty SHALL write the failing tests of each leaver in its uncommitted record `<git common dir>/devkit-trains/<n>.md` as a red train's record holds them, and SHALL keep their TAP files in the folder `<git common dir>/devkit-trains/<n>/`, replacing that folder: the departure SHALL remove any folder of that number first and create it only when it keeps a TAP file, with no commit and no change to the root checkout's status.

#### Scenario: Every change left red with a report
- **WHEN** `alpha` and `beta` are boarded, the highest train is 3, the suite fails on every train that holds either and writes a report each time
- **THEN** `<git common dir>/devkit-trains/4.md` names each leaver's failing tests, `<git common dir>/devkit-trains/4/` holds their `.tap` files and nothing else, no commit or branch exists, and the root checkout's status is what it was before

#### Scenario: A second empty departure of the same number
- **WHEN** the next departure is numbered 4 and empties too
- **THEN** the folder `<git common dir>/devkit-trains/4/` holds only that departure's `.tap` files

#### Scenario: An empty departure that keeps no TAP file
- **WHEN** a later departure numbered 4 empties and its suite writes no report
- **THEN** no folder `<git common dir>/devkit-trains/4/` exists after it, and its record holds each leaver's output tail only

#### Scenario: A train emptied by held entries only
- **WHEN** every boarded pull request is taken off with `--leave`, or every one not taken off conflicts at its join, and a folder `<git common dir>/devkit-trains/4/` of the departure's number is left from an earlier departure
- **THEN** no suite runs, the record `<git common dir>/devkit-trains/4.md` lists each one taken off as `held` (and each conflict as `conflict`) with no failing test, and no folder `<git common dir>/devkit-trains/4/` exists after it

#### Scenario: A held entry and a red leaver empty the train
- **WHEN** `alpha` is taken off with `--leave`, `beta` is the only other boarded change, and the suite fails with `beta` and writes a report
- **THEN** the train empties, `<git common dir>/devkit-trains/4/` holds `beta`'s `.tap` files only, and the record has no failure section for `alpha`

#### Scenario: Drafts only
- **WHEN** every open pull request is a draft, so nothing boards
- **THEN** the departure ends `nothing` with no train number, writes no record and leaves every file under `<git common dir>/devkit-trains/` as it was

### Requirement: A red base writes its record outside the checkout
When the first boarded change is the smallest red prefix and the base's own run fails, the departure SHALL write the record `<git common dir>/devkit-trains/<n>.md` with the result `base-red`, no boarded and no left change, every run, the base run's output tail and failing tests, and that run's TAP files in `<git common dir>/devkit-trains/<n>/`; it SHALL name the record in its output's `record` field and in its reply.

#### Scenario: The base itself is red, with a report
- **WHEN** the suite fails on the train, on the first change alone and on the base alone, and each run writes a report
- **THEN** no train departs, no change is taken off, the departure exits 2 with the result `base-red`, `<git common dir>/devkit-trains/<n>.md` holds the base run's failing tests and output tail, its `.tap` files are in `<git common dir>/devkit-trains/<n>/`, the reply names that record, and no commit, branch or worktree exists

#### Scenario: The base is red with no report
- **WHEN** the same departure's suite writes no report
- **THEN** the record holds the base run's output tail and no failing test, and the reply names it

### Requirement: A red update records its failing tests
When the suite fails after `depart --update` merged the base into the train, the rewritten record SHALL hold a failure section for that run with its output tail and its failing tests, the run's TAP files SHALL be committed in `openspec/trains/<n>/` in the record's commit, and the failure details the record already held SHALL stay as they were.

#### Scenario: A base that breaks the train
- **WHEN** the train of `alpha`, which `beta` left red with a failing test named, falls behind, and the suite fails after the base is merged and writes a report
- **THEN** the update ends blocked naming the base, the record's one new commit holds a failure section of that run naming its failing tests and adds its `.tap` files under `openspec/trains/<n>/`, and `beta`'s failure section and `.tap` files are unchanged

#### Scenario: A red update whose suite writes no report
- **WHEN** the suite fails after the base is merged and writes no report
- **THEN** the record's new failure section of that run holds its output tail and no failing test, and the commit adds no file under `openspec/trains/<n>/`

#### Scenario: A project that ignores TAP files
- **WHEN** the project's `.gitignore` holds `*.tap` and the update is red with a report and a TAP file
- **THEN** the update's commit adds that `.tap` file under `openspec/trains/<n>/`

#### Scenario: An output tail holding an indented fence line
- **WHEN** the red update's output holds a line of blanks followed by three backticks
- **THEN** the rewritten record parses with every failure section whole, and the next `depart --update` reads it

### Requirement: A red base's record lists no left change
The `base-red` record SHALL list no left change: not one taken off with `--leave`, nor one taken off for a conflict or taken off red earlier in the same departure. It SHALL keep no TAP file but the base run's, and its Runs table SHALL still list every run of the departure.

#### Scenario: A red base after other entries left
- **WHEN** `alpha` is taken off with `--leave`, `gamma` conflicts at its join, `delta` is taken off red by a first bisection, and then the first remaining change is the smallest red prefix and the base alone fails too
- **THEN** the departure ends `base-red` with `left` empty, its record has no `## Left` section and no `## Failure of` section of `alpha`, `gamma` or `delta`, its Runs table lists every run of the departure, and `<git common dir>/devkit-trains/<n>/` holds only the base run's `.tap` files

### Requirement: An update keeps what the record held
Every `depart --update` that rewrites the record, red or green, SHALL keep its `held` rows and every failure section it held as they were, the details after each output tail included; a green update SHALL add no failure section.

#### Scenario: A red update of a record with a held row
- **WHEN** the train's record lists `alpha` as `held` and `beta` as `red` with its failing tests named, and the suite fails after the base is merged
- **THEN** the rewritten record's `alpha` row is unchanged, `beta`'s failure section and `.tap` files are unchanged, and the new failure section of that run is the only failure section added

#### Scenario: A green update
- **WHEN** the same train falls behind and the suite passes after the base is merged
- **THEN** the rewritten record keeps the `alpha` row and `beta`'s failure section as they were, and adds no failure section

### Requirement: A train hand-off has the implementer commit the base merge and nothing else
The `fix-train-head` and `rejoin-train` hand-offs, in the loop's brief and in the `ship-change`
row, SHALL ask the implementer to commit the merge of the base it makes, once its conflicts are
resolved, and only that merge: no other commit, never a push, and every other fix left uncommitted
for the loop's `commit` step.

#### Scenario: A conflict on the simulated train head
- **WHEN** the next step is `fix-train-head` with `why: conflict`, and the implementer merges `origin/main` and resolves the conflicting paths
- **THEN** the branch's head is a merge commit whose parents are the head before the run and `origin/main`, the working tree has no uncommitted change, and the remote branch is as before the run

#### Scenario: A change taken off a red train
- **WHEN** the next step is `rejoin-train` with `why: red`, and the implementer merges `origin/main` and then fixes the attached failure
- **THEN** the branch's head is the merge commit, the fix is in the working tree and not committed, and the next step is `commit`

#### Scenario: A red train head fixed on the branch alone
- **WHEN** the next step is `fix-train-head` with `why: red`, there is nothing to merge from `origin/main`, and the implementer fixes the failure on the branch
- **THEN** the branch's head is as before the run, the fix is in the working tree and not committed, and the next step is `commit`

#### Scenario: Every form of the two briefs says it
- **WHEN** the loop hands `fix-train-head` for a red run or a conflict, or `rejoin-train` for a red train, a conflict or an entry the owner held
- **THEN** the brief asks to commit the base merge and only it, never to push, and to leave every other fix uncommitted for the loop's `commit` step

#### Scenario: The other hand-offs are unchanged
- **WHEN** the loop hands `resolve-release-conflict` or `renumber-adr`
- **THEN** its brief carries no sentence about committing a base merge

### Requirement: A train hand-off states the implementer's last line
The `fix-train-head` and `rejoin-train` hand-offs and the implementer's agent definition SHALL give
the implementer's last line as `Outcome: success` or `Outcome: success — <one sentence>`, or
`Outcome: failure — <reason>`. The loop SHALL read a last message holding a line that starts with
`Outcome: failure` as a failed run whatever sentence follows the word, and a line
`Outcome: success — <sentence>` as no failure.

#### Scenario: A success with a sentence
- **WHEN** the implementer's last message ends with `Outcome: success — the merge is committed`
- **THEN** the loop's reading of the session's subagent runs does not mark that run as failed

#### Scenario: A failure with a sentence
- **WHEN** the implementer's last message ends with `Outcome: failure — the merge is not committed: the host refused the commit`
- **THEN** the loop's reading of the session's subagent runs marks that run as failed, as it marks a bare `Outcome: failure`

### Requirement: A base merge the implementer cannot commit ends the run in failure
The `fix-train-head` and `rejoin-train` hand-offs SHALL say that a merge the implementer cannot
commit (the host refuses the commit, a conflict it cannot resolve) ends its run in
`Outcome: failure — the merge is not committed: <why>`, and that a refusal is never routed around.

#### Scenario: The host refuses the commit
- **WHEN** the implementer, handed `fix-train-head` with `why: conflict`, resolves the conflict and the repository's commit hook refuses every commit
- **THEN** its last line starts with `Outcome: failure — the merge is not committed:`, the branch's head is as before the run, the hook is still in place, and nothing is pushed

### Requirement: The implementer's agent definition keeps the commits its other hand-offs ask for
The `tdd-implementer` agent definition SHALL state that in `resolve-base-conflict` the agent
commits the base merge it makes and no other commit, and that the commits the own text of
`resolve-support-conflict`, `fix-resolution` and `resolve-release-conflict` asks for stay as that
text says. It SHALL say that none of these commits is ever pushed.

#### Scenario: The agent definition names the commits of the other hand-offs
- **WHEN** `plugins/core/agents/tdd-implementer.md` is read for the `resolve-base-conflict`, `resolve-support-conflict`, `fix-resolution` and `resolve-release-conflict` hand-offs
- **THEN** its `## Returns` names `resolve-base-conflict` among the hand-offs that commit the base merge and make no other commit, names the commits of `resolve-support-conflict` and `fix-resolution` on the support branch and the merge commit the command of `resolve-release-conflict` makes as kept as their text says and never pushed, and its first `## Never` bullet names a commit a hand-off's own text asks for as the one exception to not committing, never pushed

### Requirement: The train's git steps run from the session's own worktree
The `push-train` step and the two `clean-train` steps SHALL hand the session a git command that names no other folder (no `-C`), so a session isolated to its own worktree of the project runs it there as given. Run from any worktree of the project other than the train's own, each command SHALL do the same work it does from the main checkout: the push reaches `origin`, the train's worktree is removed, its local branch is deleted.

#### Scenario: The push of a train with a worktree
- **WHEN** the local branch `train/4` holds its record in its worktree under `.claude/worktrees` and `origin` has no `train/4`
- **THEN** the next step is `push-train` with the command exactly `git push origin train/4`, and run from a change's worktree of the project it puts `train/4` on `origin` at the local branch's tip

#### Scenario: The push of a train with no worktree
- **WHEN** the local branch `train/4` holds its record, its worktree is gone, and `origin` has no `train/4`
- **THEN** the next step's command is exactly `git push origin train/4`, with no `-C`

#### Scenario: The removal of a merged train's worktree
- **WHEN** the pull request of `train/4` merged and its worktree is still there
- **THEN** the next step is `clean-train` with the command exactly `git worktree remove <the train's worktree>`, and run from a change's worktree it removes that worktree and leaves the change's worktree in place

#### Scenario: The deletion of a merged train's branch
- **WHEN** the pull request of `train/4` merged, its worktree is gone, and the base holds the train's branch
- **THEN** the next step is `clean-train` with the command exactly `git branch -d train/4`, and run from a change's worktree, whose `HEAD` is the change's branch, it deletes the local branch `train/4` and no other branch

#### Scenario: The main checkout still works
- **WHEN** the same three commands are run from the main checkout, as the CompozyOS driver runs them
- **THEN** each does the same work as from a change's worktree

### Requirement: The train's pull request body fits GitHub's limit
The `open-train-pr` step SHALL hand `gh pr create` a body of at most 65,000 characters: a record within that whole, a longer one cut before a `## ` heading outside every fence, keeping as many whole sections as fit, then a note naming the characters left out and `openspec/trains/<n>.md` on `train/<n>`.

#### Scenario: A record over the limit
- **WHEN** `train/4` is on `origin` with no pull request and its record, with three leavers each listing some 1,500 TAP files not kept and reports not read, holds more than 65,536 characters
- **THEN** the next step is `open-train-pr`, and its body is at most 65,000 characters, starts with the record's text and ends with the note naming `openspec/trains/4.md` on `train/4` and the characters left out

#### Scenario: A record within the limit
- **WHEN** `train/4` is on `origin` with no pull request and its record holds at most 65,000 characters
- **THEN** the next step's command is exactly `gh pr create --base <base> --head train/4 --title "train 4: <ids>" --body-file <the record file>`

#### Scenario: A heading inside a fenced tail
- **WHEN** a record over the limit holds a line starting `## ` inside a failure's fenced tail
- **THEN** the body is not cut at that line, and every fenced block the body keeps is closed

#### Scenario: A first section over the limit
- **WHEN** a record's first `## ` section alone holds more than 65,000 characters
- **THEN** the body is the record's lines before its first `## ` heading, then the note

### Requirement: A cut body leaves the record and the worktree as they are
When the `open-train-pr` step cuts the body, it SHALL write the body in the train worktree's own git directory and pass that file to `gh`. The record file, the train branch and the train worktree's `git status` SHALL NOT change, and removing the train's worktree SHALL remove the body file.

#### Scenario: The record and the status after a cut
- **WHEN** the next step cut the body of train 4's pull request
- **THEN** `openspec/trains/4.md` on `train/4` is unchanged, no body file is written for a record within the limit, and the train worktree's `git status` lists nothing

#### Scenario: The body file goes with the worktree
- **WHEN** the body was cut, the train's pull request merged and `clean-train` removed the train's worktree
- **THEN** the body file is gone

### Requirement: A departure lists a pull request with an incomplete body as skipped
A departure SHALL not join a change pull request whose body lacks the change id, an acceptance criterion id or the `evidence.md` link, and SHALL list it in `skipped` with the reason `its next step is edit-pr-body: its body is missing <items>`, the items in the delivery check's order joined by `, `. `next` SHALL show the same entry. A draft SHALL keep its one entry `its pull request is a draft` whatever its body; any other step SHALL add no entry.

#### Scenario: A body missing an acceptance criterion id beside a ready change
- **WHEN** `alpha` is boarded and `beta` meets every boarding item but its pull request body lacks `AC-1`
- **THEN** the train joins `alpha` only, and the departure's `skipped` lists `beta`'s pull request with the reason `its next step is edit-pr-body: its body is missing AC-1`

#### Scenario: A body missing every item
- **WHEN** a change `delta` meets every boarding item and its pull request body is empty
- **THEN** its `skipped` entry has the reason `its next step is edit-pr-body: its body is missing delta, AC-1, openspec/changes/delta/evidence.md`

#### Scenario: Nothing boards because of a body
- **WHEN** the only open change pull request, `beta`'s, has a body that lacks `AC-1`
- **THEN** `next` ends `train-nothing` with `beta`'s entry in its `skipped`, and the departure ends `nothing` with the same `skipped`, no train number and no record

#### Scenario: Another step stays out of skipped
- **WHEN** a change pull request with a complete body has a failing check
- **THEN** it is not boarded and no `skipped` entry names it

#### Scenario: A draft with an incomplete body keeps the draft reason
- **WHEN** a change pull request is a draft and its body lacks `AC-1`
- **THEN** it is not boarded and `skipped` holds exactly one entry for it, with the reason `its pull request is a draft`

### Requirement: A join that numbers an ADR rewrites the header's Number item
When a join numbers a boarded change's unnumbered ADR whose header holds an item starting `- Number:
none`, it SHALL replace that item and its continuation lines by the one line `- Number: <NNNN>,
given by the delivery train at the join of change <id>`, adding ` (train <n>)` when the join is
given the train's number `<n>`, and, when it is given none, only when the checkout's branch is
`train/<n>`.

#### Scenario: A one-line item
- **WHEN** a join numbers `docs/adr/alpha.md` to `docs/adr/0027-alpha.md` and its header holds `- Number: none; the delivery numbers it`
- **THEN** that line of `docs/adr/0027-alpha.md` reads `- Number: 0027, given by the delivery train at the join of change alpha` and every other line is what the numbering wrote before this rule

#### Scenario: An item with continuation lines
- **WHEN** the item starting `- Number: none;` runs over three lines, the next two indented by two spaces, and the next header item is `- Relies on: ...`
- **THEN** the three lines become the one written line and `- Relies on: ...` and the lines after it are unchanged

#### Scenario: A join on a train branch
- **WHEN** the join is given no number and runs in a checkout whose branch is `train/7`
- **THEN** the item reads `- Number: 0027, given by the delivery train at the join of change alpha (train 7)`

### Requirement: The train's number given to a join wins over the branch
A number given to a join SHALL win over the branch. A departure SHALL give each of its joins the
number of the train it builds; the simulated train head SHALL give none.

#### Scenario: A departure in a detached worktree
- **WHEN** the departure of train 5 joins `alpha` in its detached scratch worktree
- **THEN** the item reads `- Number: 0027, given by the delivery train at the join of change alpha (train 5)`
- **AND** the pull request check of `train/5` accepts that item as the train's own work

#### Scenario: A given number on a detached HEAD
- **WHEN** a join is given the number 12 in a checkout whose HEAD is detached
- **THEN** the item reads `- Number: 0027, given by the delivery train at the join of change alpha (train 12)`

#### Scenario: A given number wins over the branch
- **WHEN** a join is given the number 12 in a checkout whose branch is `train/7`
- **THEN** the item ends ` (train 12)`

#### Scenario: The simulated train head
- **WHEN** the simulated train head of a change joins it and numbers its record
- **THEN** the item has no train suffix

### Requirement: A train number that is not digits or not given to a join is refused
A given number that is not digits, or a number given to anything but a join, SHALL be refused as a
usage error that writes nothing. No environment variable SHALL be read for the number.

#### Scenario: No number given and no train branch
- **WHEN** a join is given no number and its checkout's HEAD is detached, or its branch is named otherwise, or a CI variable names a `train/<n>` branch while the checkout's HEAD is detached
- **THEN** the item reads `- Number: 0027, given by the delivery train at the join of change alpha` with no train suffix

#### Scenario: A number that is not digits
- **WHEN** a join is given `abc`, `7a`, `-1` or an empty value as the train's number, or is given a number while it is not a join
- **THEN** it exits with a usage error, writes nothing, and the checkout's branch and tree are as they were

### Requirement: A join leaves every record and header form it does not number as they are
The join SHALL leave any other header form, an item outside the header block and every record it
does not number as they are.

#### Scenario: Another Number form or none
- **WHEN** the header's item reads `- Number: the next free number on origin/main when drafted`, or the header holds no `Number:` item, or `- Number: none` stands only in the record's body
- **THEN** the record's text after the join is what the numbering wrote before this rule

#### Scenario: A record the join does not number
- **WHEN** the train's tip holds `docs/adr/0001-old.md` whose header holds `- Number: none; ...` and the joined change cites `ADR 0001`
- **THEN** `docs/adr/0001-old.md` is byte for byte the same after the join

### Requirement: The release step does not write the join's number line
The release step SHALL NOT write the line `- Number: <NNNN>, given by the delivery train at the join
of change <id>`.

#### Scenario: The release step
- **WHEN** the step `--assign` numbers `docs/adr/alpha.md`, whose header holds `- Number: none; ...`
- **THEN** the item of the numbered record is still `- Number: none; ...`

### Requirement: A record that holds the join's item is given back before it is numbered again
When a joined head holds a record the join numbered, with the item the join wrote, the join SHALL give
that record its original `- Number: none` item, read from the newest commit of the head, not on the
train, that holds the unnumbered record, before it numbers the record again. When no such commit holds
that record with that item, the join SHALL refuse, naming the record, and leave the tree as it was.

#### Scenario: A head joined again over a train that took the number
- **WHEN** a head holds `docs/adr/0027-alpha.md` with the item a join wrote, and the train's tip it is joined into already holds `docs/adr/0027-other.md`
- **THEN** the train holds `docs/adr/0028-alpha.md` whose item reads `- Number: 0028, given by the delivery train at the join of change alpha`, and no line names 0027 for `alpha`

#### Scenario: No original to give back
- **WHEN** the head holds `docs/adr/0027-alpha.md` with the item a join wrote and no commit of the head that is not on the train holds `docs/adr/alpha.md` with a `- Number: none` item
- **THEN** the join exits 2 with an error naming `docs/adr/0027-alpha.md`, and the train's branch and tree are as they were

### Requirement: The step's output file holds the run's summary lines and its result
When the step is given `--output <file>` and its declared command started, the file SHALL hold only the
lines of the command's output that start `selected`, `pass`, `suite:`, `FAIL` or `LEFT`, stdout and stderr
each read by whole lines, in the order they came, then one `key: value` line each for `result`, `exit`,
`command`, `base`, `baseSha`, `branchHead` and `head`. The JSON on stdout SHALL be unchanged.

#### Scenario: A long passing log
- **WHEN** the declared command prints 6,500 lines, among them one `selected` line, one `pass 1.2s <file>` line and one `suite:` line, and lines that hold `pass` or `selected` other than at their start, and exits 0
- **THEN** the file holds those three lines in their order, then `result: passed`, `exit: 0` and the run's `command`, `base`, `baseSha`, `branchHead` and `head` as the JSON on stdout states them, and no other line
- **AND** the JSON's `tail` holds the last 80 lines of the command's output, as before

#### Scenario: A failed run keeps the failing files
- **WHEN** the declared command prints a `FAIL` line and a `LEFT` line among other lines and exits 1
- **THEN** the file holds the `FAIL` and `LEFT` lines in their order, then `result: failed` and `exit: 1` among the result fields

#### Scenario: Lines cut across chunks
- **WHEN** the command writes a `selected` line to stdout and a `suite:` line to stderr each in pieces that cut the line in two, the last stderr line with no newline at its end
- **THEN** the file holds each of those lines whole, once, and no piece of a line on its own

#### Scenario: A command ended after it started
- **WHEN** the command started and the step was interrupted by a signal, or the command was ended by a signal the step did not receive
- **THEN** the file holds the summary lines printed so far, then the result fields with `result: interrupted` or `result: error` and `exit: null`

#### Scenario: A command that never started
- **WHEN** the step answers a conflict or an error before the command started, or answers a usage error, `not-needed`, or `interrupted` before the command started
- **THEN** the file holds the answer's JSON for the conflict or the error, and is not written in the other cases, as before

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
