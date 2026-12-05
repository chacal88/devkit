# delivery-train Specification

## Purpose
Lets a trunk project deliver its reviewed changes and archives together on a delivery train, so the
whole suite runs once per batch and a merge of a sibling never makes a boarded change redo its
evidence or its review.

## Requirements

### Requirement: The train is switched on by one setting
`openspec/config.yaml` SHALL accept `devkit.delivery.train`, whose value is the project's whole-suite
command. A missing or empty value SHALL leave every behaviour as it was before this change. A value
SHALL be accepted only with `devkit.delivery.model` `trunk` or `trunk-auto`. A quoted value SHALL
be read up to its closing quote as YAML reads it: inside double quotes `\"` SHALL be a quote and
`\\` a backslash, neither ending the value, and inside single quotes `''` SHALL be a quote; a
backslash before any other character SHALL be kept as written.

#### Scenario: No train key
- **WHEN** the configuration names no `devkit.delivery.train`, whatever its model and `ship:` map
- **THEN** the delivery checker's steps, JSON and exit codes and the loop's actions are the ones they gave before this change

#### Scenario: The train on a trunk model
- **WHEN** the block holds `model: trunk-auto` and `train: "node --test all.test.mjs"`
- **THEN** a change of the project is delivered by the train and the whole-suite command is `node --test all.test.mjs`

#### Scenario: An empty value
- **WHEN** the block holds `model: trunk` and `train:` with no value
- **THEN** the train is off and nothing is refused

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
- **THEN** the change is reported as boarded and its run ends waiting for the train's departure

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

#### Scenario: Auto-merge left on from before
- **WHEN** a change of a train project has auto-merge on and every boarding item holds
- **THEN** the next step disables auto-merge, and the one after reports the change boarded

#### Scenario: Auto-merge on in a trunk project
- **WHEN** the model is `trunk`, the train is on, and a change's own pull request has auto-merge on
- **THEN** the delivery checker reads the pull request's auto-merge state and the next step disables it

#### Scenario: Auto-merge on an archive pull request
- **WHEN** an archive pull request of a train project has auto-merge on and its retro answers and files pass
- **THEN** the next step disables auto-merge, and the one after reports the archive boarded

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
gave when the change was held.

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
- **WHEN** train 4 lists `beta` as left `held` at its current head with the reason `red on its own head`, and the pull request of train 4 is open
- **THEN** `beta`'s run ends waiting on GitHub naming that pull request, and is not boarded
- **AND** once that pull request is merged or closed, `beta`'s next action hands the implementer the merge of `origin/main` and the reason `red on its own head`, with no failure and no paths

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

### Requirement: The train's pull request merges with a merge commit
The departure SHALL push the train branch and open one pull request to the base branch from it. In
`trunk-auto` devkit SHALL enable auto-merge on it with the merge method `merge`, pinned to its head,
once its record is green and current and it is not behind, unless GitHub reports the pull request
mergeable already (`CLEAN`: every required check passed, no conflict). Then devkit SHALL merge it
at the head GitHub reported `CLEAN` with exactly `gh pr merge <n> --merge --match-head-commit <head>
--body "<body>"`, never with `--admin`, `--auto` or a force, where `<body>` is `devkit train <n>: direct merge. GitHub reported pull request #<number> CLEAN at <head> (every required check passed, no conflict), where auto-merge is refused or not needed.`
with the train's number, the pull request's number and the full head filled in, so the merge
commit on the base branch records that the merge was direct and why. devkit SHALL add no commit to
the train branch and push nothing to it between that read and the merge, and SHALL NOT edit
`openspec/trains/<n>.md` for it. devkit SHALL merge directly only a train's own pull request, never
a change's own pull request or an archive's. Any other status SHALL keep the path above:
auto-merge enabled and the wait, or the train brought up to date when it is behind. In `trunk` the
run SHALL end waiting for the owner's merge.

#### Scenario: A departed train not pushed yet
- **WHEN** the local branch `train/4` holds its record and `origin` has no `train/4`
- **THEN** the next step pushes `train/4` to `origin`, never with force

#### Scenario: A pushed train with no pull request
- **WHEN** `train/4` is on `origin` and no pull request has it as its head
- **THEN** the next step opens one pull request from `train/4` to the base branch whose body is the train record

#### Scenario: Trunk with automatic merge
- **WHEN** the project's `merge_method` is `squash`, the model `trunk-auto`, the train's record is green, and a required check of the train's pull request still runs
- **THEN** auto-merge is enabled on the train's pull request with the merge method `merge` and its head

#### Scenario: Trunk with automatic merge, the pull request already mergeable
- **WHEN** the model is `trunk-auto`, the train's record is green and current, its checks passed, auto-merge is off, and GitHub reports the train's pull request `CLEAN`
- **THEN** the next step merges it directly and auto-merge is not asked for

#### Scenario: The direct merge's command
- **WHEN** the model is `trunk-auto` and GitHub reports the train's pull request `CLEAN` at its head
- **THEN** the next step's command is exactly `gh pr merge <number> --merge --match-head-commit <head> --body "<body>"` with `<body>` `devkit train <n>: direct merge. GitHub reported pull request #<number> CLEAN at <head> (every required check passed, no conflict), where auto-merge is refused or not needed.`, with no `--admin`, no `--auto` and no force, and the run after the merge goes on to the merged train's steps

#### Scenario: No commit before the direct merge
- **WHEN** GitHub reports the train's pull request `CLEAN` at its head and the next step is the direct merge
- **THEN** the train branch's head when it merges is the head GitHub reported `CLEAN`, the one the command's `--match-head-commit` names, no commit was added to the train branch or pushed since that read, and `openspec/trains/<n>.md` is the record the departure wrote

#### Scenario: The base after a direct merge and after an automatic one
- **WHEN** one train's pull request was merged directly and another's by auto-merge
- **THEN** the body of the first's merge commit on the base branch holds the direct merge's text naming `CLEAN` and the head, and the second's merge commit holds no such text

#### Scenario: A train pull request that is not clean
- **WHEN** the model is `trunk-auto` and GitHub reports the train's pull request `BLOCKED`, `UNSTABLE`, `DIRTY`, `UNKNOWN` or `HAS_HOOKS`, or a check still runs
- **THEN** auto-merge is enabled on it with the merge method `merge` pinned to its head as before, and it is not merged directly

#### Scenario: A change's own pull request GitHub reports clean
- **WHEN** a change's own pull request, or an archive's, has its checks passed and GitHub reports it `CLEAN`
- **THEN** devkit does not merge it directly: it boards the train, or takes the step it took before this change (auto-merge enabled with `--auto`), and the train's steps never name its number

#### Scenario: Auto-merge refused because the checks finished meanwhile
- **WHEN** auto-merge was asked for while a check ran, GitHub refused it because the pull request had become mergeable, and the loop is called again with that step's progress key
- **THEN** the next step is the direct merge with its `--body`, and the run does not end blocked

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

#### Scenario: Trunk with checks still running
- **WHEN** the model is `trunk` and a check of the train's pull request is pending
- **THEN** the run ends waiting on GitHub for the checks, not for the owner

#### Scenario: Trunk
- **WHEN** the model is `trunk` and the train's record is green
- **THEN** the run ends waiting for the owner, naming the train's pull request

#### Scenario: The base moved under an open train
- **WHEN** an unboarded pull request merged into `main` while the train's pull request is open and behind
- **THEN** the train merges `origin/main` with its releases renumbered above it, runs the suite once more, records it, and its pull request goes on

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
