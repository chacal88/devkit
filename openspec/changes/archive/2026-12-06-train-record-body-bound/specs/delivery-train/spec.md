<!-- devkit-stage specs result=passed attempt=1 commit=c720a58d081a6af225d6904deaa0132b6f47e678 -->
# Spec Delta

## ADDED Requirements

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
