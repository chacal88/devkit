# commit-attribution Specification

## Purpose
Says which attribution lines a commit and a pull request made for a change carry: those of the
session that conducts the change, asked for by the loops, passed by the session to the commit agent,
and written by the commit agent over the lines of its own environment.

## Requirements

### Requirement: The session appends its own attribution lines to the commit agent's prompt
When the session hands work to the commit agent, it SHALL end the prompt with the attribution block,
after the brief and the shipping skill's sentence for that step: a header line, one commit-trailer
line per line the session ends its own commit messages with, one pull-request-footer line per line
it ends its own pull-request descriptions with, each verbatim, and a closing line saying that the
caller's lines win over the agent's own environment.

#### Scenario: The session has attribution lines
- **WHEN** the session would end its own commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and its pull-request descriptions with a footer line
- **THEN** the block holds `Commit trailer: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `PR footer: ` followed by that footer line, each once, and the closing line

#### Scenario: The session has none
- **WHEN** the session would end its own commit messages and pull-request descriptions with no attribution line
- **THEN** the block is the line `Attribution (from the caller): none` followed by the closing line

#### Scenario: Every dispatch of the commit agent names the block
- **WHEN** the shipping skill's rows `commit`, `open-pr`, `push` and `open-archive-pr`, and the devkit skill's `agent` items, are read
- **THEN** each of them says to append the attribution block when it hands work to the commit agent

### Requirement: The commit agent writes the caller's attribution lines over its own
The commit agent SHALL take the attribution lines of its commits and pull requests from the caller's
attribution block over the lines its own environment gives it. Without a block it SHALL keep its
earlier behaviour: the lines the environment or the user requires, and none of its own.

#### Scenario: The caller gives lines
- **WHEN** the caller's block holds commit-trailer lines and pull-request-footer lines
- **THEN** the commit message ends with exactly the commit-trailer lines, those of trailer form as its last paragraph and the others in a paragraph before it, each group in the block's order, with no other `Co-Authored-By` line or attribution trailer, and the pull-request description ends with exactly the footer lines, with no other footer

#### Scenario: The caller gives no footer line
- **WHEN** the caller's block holds commit-trailer lines and no pull-request-footer line
- **THEN** the pull request the agent opens has no attribution footer

#### Scenario: The caller says none
- **WHEN** the caller's block is `Attribution (from the caller): none`
- **THEN** the commit message has no `Co-Authored-By` line and no attribution trailer, and the pull-request description has no attribution footer

#### Scenario: An older caller gives no block
- **WHEN** the prompt holds no attribution block
- **THEN** the agent adds the attribution lines its environment or the user requires, and none of its own

#### Scenario: A real commit in a scratch project
- **WHEN** the commit agent, run on its own model, makes a commit-only call in a scratch git project whose prompt carries the block with `Commit trailer: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- **THEN** `git log -1 --format='%(trailers)'` shows exactly that line and no line naming the agent's own model

### Requirement: Every hand-off to the commit agent asks the session for its attribution lines
Every action of the change loop and of the project loop that hands work to the commit agent SHALL end
its brief with one fixed request: the session handing it off appends below the brief, verbatim, the
lines it ends its own commit messages and pull-request descriptions with, as an attribution block, or
a block saying it has none. The request SHALL name no attribution line itself, and no hand-off to
another agent SHALL carry it.

#### Scenario: A commit before the review
- **WHEN** the change loop's next action hands the step `commit` to the commit agent
- **THEN** the action's brief ends with the attribution request, after the sentence naming the files' language

#### Scenario: Opening or updating the change's pull request
- **WHEN** the change loop's next action hands the step `open-pr` or `push` to the commit agent
- **THEN** the action's brief ends with the attribution request

#### Scenario: The archive pull request
- **WHEN** the change loop's next action hands the step `open-archive-pr` to the commit agent
- **THEN** the action's brief ends with the attribution request

#### Scenario: A slice's commit
- **WHEN** the project loop hands a slice's uncommitted files to the commit agent, before the review or after the archive in `plan` ship mode
- **THEN** the action's brief ends with the attribution request, after the sentence naming the files the commit may hold

#### Scenario: A slice's pull request
- **WHEN** the project loop hands the step `open-pr` or `push` of a slice to the commit agent
- **THEN** the action's brief ends with the attribution request

#### Scenario: A roadmap run
- **WHEN** a roadmap run hands a change's commit step to the commit agent
- **THEN** the brief it hands is the change loop's brief unchanged, attribution request included

#### Scenario: A hand-off to another agent
- **WHEN** the next action hands a stage or a step to the planner, the readiness reviewer, the implementer, the verifier or the ADR reviewer
- **THEN** its brief holds no attribution request and still ends with the loop's own last sentence

#### Scenario: The request follows the agent the action names
- **WHEN** the delivery checker's row for a commit step names an agent other than the commit agent
- **THEN** the action hands the step to that agent and its brief holds no attribution request

#### Scenario: The request names no line of its own
- **WHEN** the attribution request is read
- **THEN** it names the block's header, its two kinds of line and the word `none`, and holds no model name, no e-mail address and no footer text

### Requirement: The commit agent ends the message with a separated trailer block
The attribution lines of trailer form (`Token: value`: letters, digits and hyphens, a colon, a space
and a value) SHALL be the commit message's last paragraph, after a blank line, one per line with no
blank line between them, whether the caller, the environment or the user gives them. Any other
attribution line and any body footer, of trailer form (`Refs:`, `Closes:`) or not, SHALL be in a
paragraph before that block.

#### Scenario: The caller's lines are read as trailers
- **WHEN** the caller's block holds `Commit trailer: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and the agent runs on another model
- **THEN** the message's last paragraph is that line, a blank line separates it from the body, and `git log -1 --format='%(trailers)'` prints exactly that line

#### Scenario: The environment's lines take the same shape
- **WHEN** the prompt holds no attribution block and the environment or the user requires attribution lines of trailer form
- **THEN** those lines are the message's last paragraph, after a blank line, one per line, and git reads each as a trailer

#### Scenario: None writes no block
- **WHEN** the caller's block is `Attribution (from the caller): none`
- **THEN** the message holds no attribution line and git reads no attribution trailer from it

#### Scenario: A line not of trailer form
- **WHEN** the block gives a `Commit trailer:` line of trailer form followed by one that is not
- **THEN** the line not of trailer form is in a paragraph of its own before the block, byte for byte, and git reads only the line of trailer form

#### Scenario: A breaking change footer
- **WHEN** the message carries a `BREAKING CHANGE:` footer and the block gives a line of trailer form
- **THEN** the footer is in a paragraph before the block, and the block holds only the attribution lines of trailer form

#### Scenario: A body footer of trailer form
- **WHEN** the message carries a footer of trailer form such as `Refs: #12` and the block gives a line of trailer form
- **THEN** the footer is in a paragraph before the block, and `git interpret-trailers --parse` of the message lists only the attribution lines of trailer form

#### Scenario: The documents state the shape
- **WHEN** the commit message skill's attribution bullet and the `**Attribution.**` paragraph of `docs/openspec-flow.md` are read
- **THEN** each says that the attribution lines of trailer form are the message's last paragraph, after a blank line

### Requirement: The commit agent checks the trailer block before and after the commit
Before a commit whose message it writes, the commit agent SHALL read the message file with `git
interpret-trailers --parse --no-divider` and commit only when every expected attribution line of
trailer form is read, fixing the message otherwise. After the commit it SHALL read `git log -1
--format='%(trailers)'`; a missing line SHALL stop it with no push and no amend. A message with no
attribution line of trailer form SHALL take neither check.

#### Scenario: A glued block is fixed before the commit
- **WHEN** the message file's attribution line has no blank line before it, so the check reads no trailer
- **THEN** the agent fixes the message file and checks it again, and commits only when the check reads every expected line

#### Scenario: A divider line in the body
- **WHEN** the body holds a line `---` and the block is the last paragraph
- **THEN** the check before the commit reads the block, as `git log --format='%(trailers)'` does after it

#### Scenario: The confirmation misses a line
- **WHEN** after the commit `git log -1 --format='%(trailers)'` lacks an expected line (a commit-msg hook removed the blank line before the block)
- **THEN** the agent does not push and does not amend, and returns `Outcome: refused` naming the commit's sha and each missing line

#### Scenario: None runs no check
- **WHEN** the caller's block is `Attribution (from the caller): none`
- **THEN** the agent runs neither `git interpret-trailers` nor the `%(trailers)` confirmation

#### Scenario: Every message the agent writes is checked
- **WHEN** the agent commits, for an ordinary call, a commit-only call or an archive call, a message with an attribution line of trailer form
- **THEN** it runs the check before the commit and the confirmation after it

#### Scenario: A message with no attribution line of trailer form
- **WHEN** the message the agent writes has no attribution line of trailer form (a block with only `PR footer:` lines or only lines not of trailer form, or no block and no such line from the environment or the user)
- **THEN** the agent runs neither `git interpret-trailers` nor the `%(trailers)` confirmation

#### Scenario: A call that writes no message
- **WHEN** the call writes no commit message (a push of commits already made, `push-support`, the cherry-picks of a test-branch archive call)
- **THEN** the agent runs no trailer check

### Requirement: A refusal after the commit writes a marker in the git common directory
When the confirmation after its own commit misses an expected attribution line, the commit agent
SHALL write the file `devkit-refused/<full sha of the commit>` in the git common directory that `git
rev-parse --path-format=absolute --git-common-dir` prints, holding each missing line, one per line,
before it returns `refused`; it SHALL neither push nor amend.

#### Scenario: The agent's text gives the command
- **WHEN** the commit agent's Method step 3 and its Escalate section are read
- **THEN** step 3 gives the one command that writes the marker under the common directory, named by `git rev-parse --path-format=absolute --git-common-dir` and `git rev-parse HEAD`, and, when that write fails, under `.claude/devkit-refused/` of `git rev-parse --show-toplevel`; Escalate says the refused commit leaves one of those markers and that a reply says a marker was not written only when neither was, the loop's next `push` then not held

#### Scenario: A real refusal in a linked worktree
- **WHEN** the commit agent, run on its own model, commits in a linked worktree of a scratch clone whose commit-msg hook removes the blank line before the attribution block
- **THEN** the file `<common dir>/devkit-refused/<full sha>` exists, its lines are the missing lines, one per line in the block's order (two lines when two are missing), no file of that name exists under the worktree's own git directory, the remote does not hold the commit and the reflog shows no amend

#### Scenario: An accepted commit
- **WHEN** the confirmation after the commit reads every expected line
- **THEN** no marker is written and the call goes on as before this change

### Requirement: A marker the common directory cannot hold goes to the working tree
When the marker of a refusal cannot be written in the git common directory, the commit agent SHALL
write the same file under `<git rev-parse --show-toplevel>/.claude/devkit-refused/`. Only when
neither can be written SHALL its reply say so after the refusal's reason.

#### Scenario: The common directory's marker cannot be written
- **WHEN** the confirmation misses a line and the folder `devkit-refused` in the common directory is not writable
- **THEN** the agent writes `<worktree>/.claude/devkit-refused/<full sha>` with the missing lines, neither pushes nor amends, and its `refused` reason does not say `marker not written`

#### Scenario: The marker cannot be written
- **WHEN** the confirmation misses a line, the folder `devkit-refused` in the common directory is not writable and neither is `.claude/devkit-refused` in the working tree
- **THEN** the agent neither pushes nor amends, no marker exists, and its `refused` reason ends with `(marker not written: ` and the error

### Requirement: A call that runs no confirmation writes no marker
A call of the commit agent that runs no confirmation SHALL write no marker.

#### Scenario: None writes no marker
- **WHEN** the caller's block is `Attribution (from the caller): none`, in a scratch clone whose commit-msg hook joins the message's last two paragraphs
- **THEN** no confirmation runs, no marker is written and the call ships as before this change

### Requirement: The commit agent's reply names no pull request it did not open
The `PR:` line of the commit agent's reply SHALL be the URL `gh` printed for the pull request it opened
or found open, `none (commit only)` on a commit-only call, or `none (refused)` on an ordinary or archive
call refused before a pull request is opened. It SHALL hold no other value. The `Outcome:` line of a
refusal SHALL stay `refused — <reason>`.

#### Scenario: An ordinary call refused before its pull request
- **WHEN** an ordinary call commits and pushes, and `gh pr create` fails
- **THEN** the reply's `PR:` line is `PR: none (refused)`, its `Outcome:` line starts `Outcome: refused — `, and the reply holds no pull-request URL

#### Scenario: An archive call refused before its pull request
- **WHEN** an archive call commits and pushes its branch, and `gh pr create` fails
- **THEN** the reply's `PR:` line is `PR: none (refused)`, its `Outcome:` line starts `Outcome: refused — `, and the reply holds no pull-request URL

#### Scenario: A commit-only call
- **WHEN** a commit-only call ends, shipped or refused
- **THEN** the reply's `PR:` line is `PR: none (commit only)`

#### Scenario: The agent's text gives the values
- **WHEN** the agent's `## Returns` section is read
- **THEN** its `PR:` line offers exactly `<url>`, `none (commit only)` and `none (refused)`, and the section says when each applies and that no other value is written

### Requirement: The commit agent never stages a refusal marker
The commit agent SHALL never stage a path under `.claude/devkit-refused/`, whether it was given the
files by name or derives them from `git status`, and SHALL refuse to commit when such a path is staged,
naming it.

#### Scenario: The agent's text
- **WHEN** the commit agent's Method steps 1 and 2 are read
- **THEN** step 1 says a path under `.claude/devkit-refused/` is never staged, files derived from `git status` included, and step 2 refuses a staged one, naming it

#### Scenario: A real call beside a fallback marker
- **WHEN** the commit agent is asked to commit the files `git status` shows, in a working tree holding an untracked `.claude/devkit-refused/<full sha>` and one new file
- **THEN** its commit holds the new file only, and the marker stays untracked with the same bytes

### Requirement: The guard refuses a commit that would take a refusal marker
In an opted-in project, the guard SHALL refuse a Bash command holding a `git commit` when the
commit's index holds a path under `.claude/devkit-refused/`, when a `git add` or `git commit` segment
of the command names such a path, that folder or `.claude`, or when a `git commit -a` would take a
tracked one. The reason SHALL be in English and name the path and the rule. What the guard cannot
read SHALL be allowed; `DEVKIT_BYPASS=1` SHALL skip the rule.

#### Scenario: A staged marker
- **WHEN** a marker `.claude/devkit-refused/<full sha>` is staged and the command is `git commit -m x`, `cd <repo> && git commit -m x` or `git -C <repo> commit -m x`
- **THEN** the command is refused, and the reason names `.claude/devkit-refused/<full sha>` and says a path under `.claude/devkit-refused/` is never committed

#### Scenario: Two staged markers
- **WHEN** two markers are staged and the command is `git commit -m x`
- **THEN** the reason names both paths

#### Scenario: A marker present but not staged
- **WHEN** the marker is in the working tree, untracked, another file is staged and the command is `git commit -m x`
- **THEN** the command is allowed

#### Scenario: Another command
- **WHEN** a marker is staged and the command is `git status` or `git commit-graph write`
- **THEN** the command is allowed

#### Scenario: A project not opted in
- **WHEN** a marker is staged in a project whose `openspec/config.yaml` selects neither devkit schema, and the commit runs there
- **THEN** the command is allowed

#### Scenario: The bypass
- **WHEN** a marker is staged and the hook runs with `DEVKIT_BYPASS=1` in its environment
- **THEN** the command is allowed

#### Scenario: Nothing to read
- **WHEN** the commit runs in an opted-in project folder that is not a git repository, or in a directory that does not exist, so `git diff --cached` fails
- **THEN** the command is allowed

#### Scenario: A marker staged by the same command
- **WHEN** the marker is untracked, `a.txt` is staged and the command is `git add -f .claude/devkit-refused/<full sha> && git commit -m x`
- **THEN** the command is refused and the reason names `.claude/devkit-refused/<full sha>`, while `git add a.txt && git commit -m x` is allowed

#### Scenario: The folder or its parent as the pathspec
- **WHEN** the command is `git add .claude && git commit -m x`, `git add .claude/devkit-refused && git commit -m x` or `git add ./.claude/devkit-refused/ && git commit -m x`
- **THEN** the command is refused, while `git add .claude/settings.json && git commit -m x` and `git add .claude-other && git commit -m x` are allowed

#### Scenario: A marker as the commit's pathspec
- **WHEN** the command is `git commit -m x -- .claude/devkit-refused/<full sha>` or `git commit -m x .claude/devkit-refused/<full sha>`
- **THEN** the command is refused, while `git commit -m x -- a.txt` and `git commit -m .claude/devkit-refused/<full sha>` are allowed

#### Scenario: A commit of every tracked file with a tracked marker
- **WHEN** a marker is tracked and the command is `git commit -am x`, `git commit -a -m x` or `git commit --all -m x`
- **THEN** the command is refused and the reason names the tracked marker

#### Scenario: A commit of every tracked file with no tracked marker
- **WHEN** no marker is tracked, one is untracked in the tree, and the command is `git commit -am x`; or a marker is tracked and the command is `git commit -m x` or `git commit -uall -m x`
- **THEN** the command is allowed

#### Scenario: Staging with no commit in the command
- **WHEN** the command is `git add -f .claude/devkit-refused/<full sha>` or `git add -f .claude/devkit-refused/<full sha> && git status`
- **THEN** the command is allowed, and a later command holding `git commit -m x` is refused by the index read

#### Scenario: A plainly quoted pathspec
- **WHEN** the command is `git add ".claude" && git commit -m x`, `git add '.claude/devkit-refused/<full sha>' && git commit -m x` or `git commit -m x -- ".claude/devkit-refused/<full sha>"`
- **THEN** the command is refused and the reason names the quoted token's content, while `git add "a.txt" && git commit -m x` and `git commit -m '.claude/devkit-refused/<full sha>'` are allowed

#### Scenario: A pathspec the command's text does not give
- **WHEN** the command is `git add $M && git commit -m x`, `git add .c* && git commit -m x`, `git add "$M" && git commit -m x`, `git add ".claude/devkit-refused/*" && git commit -m x`, `git add ".claude/devkit-refused/x y" && git commit -m x` or `git add ".claude"/devkit-refused && git commit -m x`
- **THEN** the command is allowed (a declared limit)
