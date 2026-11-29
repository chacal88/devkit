<!-- devkit-stage specs result=passed attempt=1 commit=af6cb4073ef3e92e28f4e43dcf5a0b9e5b1fb19b -->
# Spec Delta

## MODIFIED Requirements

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

### Requirement: The train's pull request merges with a merge commit
The departure SHALL push the train branch and open one pull request to the base branch from it. In
`trunk-auto` devkit SHALL enable auto-merge on it with the merge method `merge`, pinned to its head,
once its record is green and current and it is not behind, unless GitHub reports the pull request
mergeable already (`CLEAN`), when devkit SHALL merge it with the merge method `merge`, pinned to its
head, with no flag that bypasses the branch's rules; in `trunk` the run SHALL end waiting for the
owner's merge.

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
- **THEN** the next step merges the train's pull request with the merge method `merge` pinned to its head, auto-merge is not asked for, and the run after the merge goes on to the merged train's steps

#### Scenario: Auto-merge refused because the checks finished meanwhile
- **WHEN** auto-merge was asked for while a check ran, GitHub refused it because the pull request had become mergeable, and the loop is called again with that step's progress key
- **THEN** the next step merges the train's pull request, and the run does not end blocked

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
