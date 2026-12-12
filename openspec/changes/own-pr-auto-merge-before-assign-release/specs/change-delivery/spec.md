<!-- devkit-stage specs result=passed attempt=1 commit=919244aec9926e02fc1487b46b0b51dd9159c0ab -->
# Spec Delta

## ADDED Requirements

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

### Requirement: The release rule reads only the words of the merge command
The release rule SHALL take the selector and the options from the words of the `gh pr merge` command itself. A
redirection and its target, a pipe and what follows it, a comment and a command substitution SHALL NOT be its
selector, and a `--disable-auto` written there SHALL NOT count.

#### Scenario: Shell syntax is not the pull request's name
- **WHEN** no pull request is named and the command carries `2>&1`, `| tail`, `> file`, `# note` or a `$( )` option value
- **THEN** the current branch's pull request is judged, and an assigned and current release passes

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
missing. It SHALL fetch nothing. `--disable-auto` SHALL still pass in each case.

#### Scenario: The pull request view failed
- **WHEN** `gh pr view` exits non-zero, times out, is missing, or prints what is not the expected JSON, or the selector is a variable or quoted text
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

#### Scenario: Turning auto-merge off with an unreadable input
- **WHEN** any one of the four inputs above cannot be read and the session runs `gh pr merge 7 --disable-auto`
- **THEN** the hook exits 0
