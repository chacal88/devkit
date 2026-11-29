<!-- devkit-stage specs result=passed attempt=1 commit=a1615ef6335b012ce12028842e5122ab8a8ae083 -->
# Spec Delta

## ADDED Requirements

### Requirement: The suite's converted tests run on a fake git unless the real-git switch is set
A run of `scripts/test-suite.mjs` with `DEVKIT_SUITE_GIT` unset or empty SHALL send every git call of a converted test, its child Node processes included, to the fake git and to no `git` program. With `DEVKIT_SUITE_GIT=real` the same tests SHALL run on real git and keep their names and results.

#### Scenario: No switch
- **WHEN** `node scripts/test-suite.mjs` runs with `DEVKIT_SUITE_GIT` unset and a counting `git` first on `PATH`
- **THEN** the counted calls come only from the real-layer tests and from the runner's own reads, and every converted test passes

#### Scenario: The switch set
- **WHEN** `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` runs
- **THEN** every git call goes to real git, the run passes, and its sorted test names equal those of the run without the switch

### Requirement: An unknown switch value is a usage error
The runner SHALL refuse a `DEVKIT_SUITE_GIT` value other than empty or `real` before any file runs, exiting 2 with a message on standard error that names the value and the two accepted values, and a test file run on its own SHALL fail the same way.

#### Scenario: A misspelled value
- **WHEN** `DEVKIT_SUITE_GIT=Real node scripts/test-suite.mjs` runs
- **THEN** it exits 2, runs no file, and standard error names `Real` and the two accepted values

### Requirement: The whole-suite runs that guard the base run on real git
The train's command (`devkit.delivery.train` in `openspec/config.yaml`) and CI's `check` job on a push to `main` SHALL set `DEVKIT_SUITE_GIT=real`. When `--own-files`, with or without `--direct`, falls back to the whole suite because the branch is a train branch, the runner SHALL run every file with the switch set. A change's own pull request and a local `--own-files` run of either tier SHALL keep the fake.

#### Scenario: A train's pull request
- **WHEN** `node scripts/test-suite.mjs --own-files` runs with `GITHUB_HEAD_REF=train/7`
- **THEN** it selects the whole suite and each file runs with `DEVKIT_SUITE_GIT=real`

#### Scenario: The direct tier on a train branch
- **WHEN** `node scripts/test-suite.mjs --own-files --direct` runs with `GITHUB_HEAD_REF=train/7`
- **THEN** it selects the whole suite and each file runs with `DEVKIT_SUITE_GIT=real`

#### Scenario: A change's pull request
- **WHEN** the same command runs on a change branch and selects files
- **THEN** each selected file runs with the switch as the caller set it, unset in CI's pull request job

### Requirement: The fake refuses what it cannot answer
The fake SHALL answer only the command forms of its table, from the repository the test built through it. A command, a flag or a git environment variable outside the table SHALL fail the test with a message naming `git` and its arguments, even when the code under test catches the error; the fake SHALL never answer it with empty output and a zero exit.

#### Scenario: A subcommand the table lacks
- **WHEN** code under a converted test runs `git bisect start`
- **THEN** the call exits non-zero and the test fails with a message naming `git bisect start`

#### Scenario: A refusal the code under test swallows
- **WHEN** a hook wraps the refused call in a try/catch and goes on
- **THEN** the test still fails, naming the refused command

### Requirement: The real layer stays on real git
The tests of what reads or changes a repository for real (among them the guard's git readings, the collectors' contract, the train's and the release's merges, worktree creation, a change's open and push, a read of the suite's own checkout, a repository another program reads, a git state or form the fake does not hold), of git as a diff tool on no repository (`git diff --no-index`), and of the fake or the seam against real git SHALL use real git with or without the switch.

#### Scenario: A release merge test without the switch
- **WHEN** a test of `release-merge.mjs` that merges a branch runs with `DEVKIT_SUITE_GIT` unset
- **THEN** its git calls reach real git and the counting `git` on `PATH` counts them

### Requirement: Production scripts reach git only through the seam
A suite test SHALL fail, naming the file and the line, when a production script under the suite's four folders spawns git outside the seam, unless the spawn is one of the listed exceptions. No production script SHALL read the switch or the fake's variables, or import the fake, so no hook uses the fake outside a test run.

#### Scenario: A new direct spawn
- **WHEN** a production script under `plugins/openspec/hooks/` gains `spawnSync('git', ...)` outside the seam
- **THEN** the seam check fails and names that file and line

#### Scenario: A hook outside a test run
- **WHEN** a hook runs in a project with `DEVKIT_SUITE_GIT` and `DEVKIT_GIT_FAKE_STATE` set and no preload
- **THEN** it spawns real git exactly as before
