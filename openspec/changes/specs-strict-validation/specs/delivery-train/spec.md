<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: The train is switched on by one setting
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The train is switched on by one setting on a trunk model", "A quoted train setting is read as YAML reads it"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The train's pull request merges with a merge commit
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The departure pushes the train branch and opens its pull request", "In trunk-auto devkit enables auto-merge on the train's pull request", "A train's pull request GitHub reports clean is merged directly at that head", "The direct merge's body records that the merge was direct and why", "Nothing reaches the train branch between the clean read and the direct merge", "devkit merges directly only a train's own pull request", "A train's pull request in any other status keeps the auto-merge path", "In trunk the train's run waits for the owner's merge"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: A failing row is set aside once the branch merged its base
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A failing row is set aside once the branch merged its base since the run", "A failing row is set aside when the branch changed only openspec files since the run", "A train head row whose recorded commits cannot be read is acted on as written"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The lists of names the record holds are bounded
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "Each list of names the record holds is bounded", "The lists of names of one record share one budget", "Every owner keeps its failure section and its row whatever the budget"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: A join that numbers an ADR states the number in the record's header
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A join that numbers an ADR rewrites the header's Number item", "The train's number given to a join wins over the branch", "A train number that is not digits or not given to a join is refused", "A join leaves every record and header form it does not number as they are", "The release step does not write the join's number line"; every scenario of this requirement is under exactly one of them, unchanged.
