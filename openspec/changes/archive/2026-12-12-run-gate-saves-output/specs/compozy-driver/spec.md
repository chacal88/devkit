<!-- devkit-stage specs result=passed attempt=1 commit=5b8ac7b5a64dbba7ad6411035f7af7dbb584e886 -->
# Spec Delta

## ADDED Requirements

### Requirement: The phase gate's run saves the proof lines of each part
Each time the run runs a phase gate, green or red, it SHALL write `proof/gate-<task>.txt` in the change
folder, replacing any earlier file of that task. Per part run, in order, the file SHALL hold the line
`# <part> at <commit>`, the part's lines that start with `selected ` or `suite: ` outside a test file's
`=== <file>` block, and `# exit <code>`, and nothing else. No part after a red one is listed, and the
gate's reply and tick stay as before.

#### Scenario: A green gate of two parts
- **WHEN** the gate `sh a.sh && sh b.sh` of task 1.2 is green, and each part prints a `selected` line, a `suite:` line and other lines on standard output and standard error
- **THEN** `proof/gate-1.2.txt` holds, for `sh a.sh` then `sh b.sh`, the header naming the part and the worktree's commit, that part's `selected` and `suite:` lines and `# exit 0`, and no other line; the task is ticked and the reply is the green reply of before

#### Scenario: A part that prints neither line
- **WHEN** a part of a green gate prints only `all checks passed`
- **THEN** the file holds that part's header followed by `# exit 0`

#### Scenario: A gate red at a middle part
- **WHEN** the gate `sh a.sh && sh red.sh && sh b.sh` stops at `sh red.sh`, which exits 3
- **THEN** the file holds the lines of `sh a.sh` and of `sh red.sh`, ending with `# exit 3`; no line names `sh b.sh`, the task is not ticked, and the reply names the red part and its output tail as before

#### Scenario: A part killed by a signal
- **WHEN** a part is ended by the signal SIGTERM
- **THEN** the file's last line is `# exit SIGTERM` and the gate is red

#### Scenario: A second run of the same task
- **WHEN** the gate of a task runs red, then runs again green with other lines
- **THEN** the file holds the second run's lines only

#### Scenario: Lines inside a test file's block
- **WHEN** a part prints `=== plugins/x.test.mjs`, then a `selected` and a `suite:` line, then `=== plugins/x.test.mjs: pass 1.0s`, then a `suite:` line
- **THEN** only the last `suite:` line of those is in the file

#### Scenario: A block that never closes
- **WHEN** a part's standard output opens a `=== <file>` block that no closing line ends
- **THEN** no line of that stream after the opening line is in the file

#### Scenario: A proof file that cannot be written
- **WHEN** the change folder holds a file named `proof`
- **THEN** the step fails and the task is not ticked

### Requirement: The gate's proof lines hold no path of the machine
A kept line SHALL write a path under the repository root, read as the run sees it or by its real path, as a
path relative to that root, and the root itself as `.`. A kept line that then still holds a path under the
home folder or a temporary folder (`TMPDIR`, the system temporary folder, `/tmp`, `/var/tmp`,
`/var/folders`, their `/private` forms) SHALL NOT be written.

#### Scenario: A path under the root
- **WHEN** a part prints `selected <root>/plugins/a.test.mjs by <real path of the root>/plugins/a.mjs`
- **THEN** the file holds `selected plugins/a.test.mjs by plugins/a.mjs`

#### Scenario: A home path outside the root
- **WHEN** a part prints a `selected` line naming a file under the home folder and outside the root
- **THEN** that line is not in the file

#### Scenario: A temporary path outside the root
- **WHEN** a part prints a `suite:` line naming a folder under `TMPDIR`, or a `selected` line naming a folder beside the root whose name starts with the root's
- **THEN** that line is not in the file, and the file holds no absolute path under the home folder or a temporary folder

#### Scenario: A line under the root that also names a home path
- **WHEN** a `selected` line names a file under the root and a file under the home folder
- **THEN** that line is not in the file
