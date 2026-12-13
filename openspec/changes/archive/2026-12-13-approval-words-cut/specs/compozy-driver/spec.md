<!-- devkit-stage specs result=passed attempt=1 commit=6f1de1bbb7271cec0818c3b03e3e3f8e11dd7883 -->
# Spec Delta

## ADDED Requirements

### Requirement: The plan approval's record step refuses words over 200 characters
The kit's `record-approval` SHALL count the owner's words after their white space is collapsed to
one space and trimmed, in UTF-16 code units. Words of more than 200 SHALL be refused before anything
is read or written: the step exits non-zero naming the limit and the length it got, and leaves
`approval.md` and the run record as they were. Words of 200 or fewer SHALL be written whole. The
approval request SHALL tell the owner that the words hold at most 200 characters.

#### Scenario: Words of 201 characters
- **WHEN** `record-approval` runs at the run's approval with words of 201 characters
- **THEN** it exits non-zero with a message that holds 200 and 201, and `approval.md` and the run record are absent or byte for byte unchanged

#### Scenario: Words of 200 characters
- **WHEN** `record-approval` runs at the run's approval with words of 200 characters
- **THEN** `approval.md`'s words line holds all 200 of them

#### Scenario: The length is read after the white space is collapsed
- **WHEN** the words hold runs of spaces and line breaks and are 200 characters once each run is one space and the ends are trimmed
- **THEN** they are accepted and written whole, and words that are 201 characters once collapsed are refused

#### Scenario: A shorter answer after a refused one
- **WHEN** `record-approval` refused words of 201 characters and runs again with shorter words
- **THEN** it writes `approval.md` with the shorter words

#### Scenario: The request states the limit
- **WHEN** the run asks the owner for the plan approval
- **THEN** the request's prompt says that the words hold at most 200 characters

## MODIFIED Requirements

### Requirement: The gate's proof lines hold no path of the machine
A kept line SHALL write a path under the repository root, read as the run sees it or by its real path, as a
path relative to that root, and the root itself, also right before a sentence's period, as `.`. A kept line that
then still holds a path under the home folder or a temporary folder (`TMPDIR`, the system temporary folder,
`/tmp`, `/var/tmp`, `/var/folders`, their `/private` forms), as the run's environment or the process names it,
SHALL NOT be written.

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

#### Scenario: A home folder followed by a run of dots
- **WHEN** a kept line names the home folder followed by `...`
- **THEN** that line is not in the file

#### Scenario: A home folder in a file URL with a host
- **WHEN** a kept line names the home folder right after `file://<host>`
- **THEN** that line is not in the file

#### Scenario: The root before a sentence's period
- **WHEN** a part prints `suite: at <root>.`
- **THEN** the file holds `suite: at .`

#### Scenario: A folder only the run's environment names
- **WHEN** the run's environment sets `TMPDIR` to a folder the process's own environment does not name, and a part prints a `selected` line under that folder
- **THEN** that line is not in the file
