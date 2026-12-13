<!-- devkit-stage specs result=passed attempt=1 commit=0712f742614410be23ea95100314a1acdedcd430 -->
# Spec Delta

## ADDED Requirements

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
- **WHEN** the session runs `GH_REPO=$(cmd) gh pr merge 7 --auto`, ``GH_REPO=`cmd` gh pr merge 7 --auto``, ``GH_REPO=`git config x` gh pr merge 7 --auto``, `gh -R $(cmd) pr merge 7 --auto`, `gh pr -R $(cmd) merge 7 --auto`, ``gh -R `git config x` pr merge 7 --auto``, ``gh pr -R `git config x` merge 7 --auto`` or `gh -R $(pick -R a/b) pr merge 7 --auto` while the release is unassigned
- **THEN** each merge is refused as unreadable and no `gh` call is made
- **AND** `X=$(cmd) GH_REPO=acme/widgets gh pr merge 7 --auto` is refused as unassigned with `gh pr view` asked with `--repo acme/widgets`, and `gh -R $(cmd) pr view 7` exits 0 with no `gh` call

### Requirement: Words that merge nothing are not judged as a merge
The release rule SHALL NOT judge `gh pr merge` written with `--help` or `-h` as its own word, inside a
comment (a `#` that starts a word, outside quotes, to the end of its line, a final `\` included), or
as words of a simple command that starts with `echo` or `printf` (assignments before it skipped), unless
a `|` follows them. A merge after a `|`, `&`, `;`, `(`, `)`, a backtick or `$(` SHALL still be judged.

#### Scenario: Help, echo, printf and a comment
- **WHEN** the session runs `gh pr merge --help`, `gh pr merge 7 -h`, `echo gh pr merge 7`, `printf gh pr merge 7`, `X=1 echo gh pr merge 7`, `# gh pr merge 7` or `echo hi # ; gh pr merge 7` while the release is unassigned
- **THEN** each exits 0 and no `gh` call is made

#### Scenario: Merges that are still judged
- **WHEN** the session runs `gh pr merge 7 --auto # a note`, `echo hi; gh pr merge 7`, `echo $(gh pr merge 7)`, `echo gh pr merge 7 | sh`, `echo a#b; gh pr merge 7`, `gh pr merge 7 --body -h`, or a comment line ending in `\` followed by a line `gh pr merge 7`, while the release is unassigned
- **THEN** each is refused as unassigned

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
