<!-- devkit-stage specs result=passed attempt=1 commit=bf779904fcdba7268af72952557a25329b013791 -->
# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: The commit agent ends the message with a separated trailer block
The attribution lines of trailer form (`Token: value`: letters, digits and hyphens, a colon, a space
and a value) SHALL be the commit message's last paragraph, after a blank line, one per line with no
blank line between them, whether the caller, the environment or the user gives them. Any other
attribution line and any body footer SHALL be in a paragraph before that block.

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
