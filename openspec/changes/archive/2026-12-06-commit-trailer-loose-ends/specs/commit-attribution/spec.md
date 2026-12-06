<!-- devkit-stage specs result=passed attempt=1 commit=775968366e4cd31981a7ccd7783b00cf7e906bc9 -->
# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
