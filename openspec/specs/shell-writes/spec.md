# shell-writes Specification

## Purpose
Says how the guard reads the files a shell command writes, so that a write through the shell is held to the same
writer rules as an edit tool's write.

## Requirements

### Requirement: A patch through the shell is judged by the files it writes
In a project that opted in, a `patch` or `gpatch` run through the shell SHALL be judged as a shell write to each file
it writes. Those files are the file operand when one is given. Otherwise they are the files the diff's header lines
name, after the `-p` strip and the `-d` folder, read from the diff file given by `-i`, `<` or a second operand. A
refusal SHALL start `patch writes <path>:` and give the reason that write would get.

#### Scenario: A redirected diff that touches product code
- **WHEN** the main session runs `patch -p1 < x.diff` while the change's readiness is not approved, and `x.diff` changes `src/a.ts`
- **THEN** the command is refused, the reason starts `patch writes src/a.ts:` and says product code stays closed

#### Scenario: The same diff given with -i
- **WHEN** the main session runs `patch -p1 -i x.diff` with the same `x.diff`
- **THEN** the command is refused the same way

#### Scenario: A diff that touches only the change folder
- **WHEN** the main session runs `patch -p1 < x.diff` or `patch -p1 -i x.diff`, and `x.diff` changes only `openspec/changes/feat/design.md`
- **THEN** the command is allowed

#### Scenario: The implementer past the approved readiness
- **WHEN** the `tdd-implementer` agent runs `patch -p1 -i x.diff` with the diff that changes `src/a.ts`, and readiness says `- Status: APPROVED`
- **THEN** the command is allowed

#### Scenario: A file operand
- **WHEN** the main session runs `patch src/a.ts x.diff` before the approved readiness
- **THEN** the command is refused, naming `src/a.ts`

### Requirement: A patch whose files cannot be read is refused while product code is closed
When the guard cannot tell which files a `patch` writes, the command SHALL be refused wherever a write to a
product-code file would be refused, with a reason saying the guard cannot read the files the patch writes, and
allowed elsewhere. It cannot tell when the diff comes from a pipe or a here-document, a path holds a variable or a
quote, or the diff cannot be read or names no file.

#### Scenario: A diff from a pipe
- **WHEN** the main session runs `git diff main | patch -p1` while the change's readiness is not approved
- **THEN** the command is refused and the reason says the guard cannot read the files the patch writes

#### Scenario: A diff path built from a variable
- **WHEN** the main session runs `patch -p1 -i "$DIFF"` while the change's readiness is not approved
- **THEN** the command is refused the same way

#### Scenario: A diff file that does not exist
- **WHEN** the main session runs `patch -p1 < missing.diff` while the change's readiness is not approved
- **THEN** the command is refused the same way

#### Scenario: The implementer past the approved readiness
- **WHEN** the `tdd-implementer` agent runs `git diff main | patch -p1` and readiness says `- Status: APPROVED`
- **THEN** the command is allowed

### Requirement: A crash of the shell hook blocks the command where devkit is adopted or adoption cannot be told
When the hook on shell commands fails on an error it did not catch while judging a command, a synchronous
error or a rejection alike, it SHALL block the command (exit 2) when the session's project opted in to
devkit, or when asking whether it opted in fails. Its stderr SHALL be one line, `devkit guard: <error
message>`, with no stack trace. `DEVKIT_BYPASS=1` SHALL still let the command run. An error the guard
catches on its own keeps its own rule.

#### Scenario: A synchronous error in an opted-in project
- **WHEN** the session's folder is in a project whose `openspec/config.yaml` selects `devkit` or `devkit-lite`, and judging the command throws (the payload's command is the number 5)
- **THEN** the hook exits 2 and its stderr is the one line `devkit guard: ` followed by the error's message

#### Scenario: A rejection while judging a train's pull request in an opted-in project
- **WHEN** the session's folder is in an opted-in project, the command opens the pull request of `train/3`, whose record exists, and reading that record rejects with `stub reader failed`
- **THEN** the hook exits 2 and its stderr is `devkit guard: stub reader failed` and a newline

#### Scenario: A session folder that is not a path
- **WHEN** the payload is `{"cwd":5,"tool_input":{"command":"ls"}}`
- **THEN** the hook exits 2 and its stderr is one `devkit guard:` line naming the argument that must be a string

#### Scenario: A project configuration that cannot be read
- **WHEN** the session's folder is in a project whose `openspec/config.yaml` is a folder, so asking whether the project opted in throws
- **THEN** the hook exits 2 and its stderr is one `devkit guard:` line

#### Scenario: A payload that is not an object
- **WHEN** the payload is the JSON `null` and the hook runs in the folder of an opted-in project
- **THEN** the hook exits 2: the hook's own folder is the session's project, as for a payload with no `cwd`

#### Scenario: The bypass
- **WHEN** the hook runs with `DEVKIT_BYPASS=1` in its environment and the payload is `{"cwd":5,"tool_input":{"command":"ls"}}` or a command that throws in an opted-in project
- **THEN** the hook exits 0 and prints nothing

#### Scenario: A failed read the guard catches
- **WHEN** the shell hook judges `git commit -m x` in an opted-in project where the refusal-marker rule cannot read git (no repository, or an index that cannot be read)
- **THEN** the command is allowed (exit 0), as before this requirement: an error the guard catches never reaches the hook's crash exit

#### Scenario: A normal verdict
- **WHEN** the hook refuses a command the normal way (`git push --force`, or the pull request of a train whose branch holds no record) or lets one through (`ls`)
- **THEN** a refusal keeps its own message and exit 2, and an allowed command exits 0 and prints nothing, as before

### Requirement: A crash of the shell hook outside a devkit project lets the command run
When the session's folder has no project root, or its project's `openspec/config.yaml` selects neither
devkit schema, a crash of the hook on shell commands SHALL exit 1, which the host reads as a
non-blocking error, with the same one stderr line. The session's project decides, not the command's
targets: a session outside devkit whose command reaches into a devkit project is not blocked on a crash
(a declared limit).

#### Scenario: No project root
- **WHEN** the session's folder has no `openspec/changes/` in it or above it, and judging the command throws
- **THEN** the hook exits 1 and its stderr is the one line `devkit guard: ` followed by the error's message

#### Scenario: A project that did not opt in
- **WHEN** the session's project has no `openspec/config.yaml`, or one whose `schema:` is `spec-driven`, and judging the command throws
- **THEN** the hook exits 1 with the same one line

#### Scenario: A payload that is not an object, outside any project
- **WHEN** the payload is the JSON `null` and the hook runs in a folder with no project root
- **THEN** the hook exits 1

#### Scenario: The declared limit
- **WHEN** the session's folder has no project root, its command is `cd <a devkit project> && ` followed by the pull request of `train/3`, and reading that train's record rejects
- **THEN** the hook exits 1: the crash is not blocked, because the session's project did not opt in

### Requirement: The destination of a copy, move or in-place edit is the last of the command's own words
For `cp`, `mv`, `install`, `touch`, `truncate`, `sed -i` and `perl -i`, the shell hook SHALL take the
destination from the command's own words: a redirection and its target are no word, the words end at a
`#` that starts a word, and an unescaped `|` or `&` starts another command, read on its own; a `|`, `&`
or `#` inside a substitution or an expansion does none of this. The redirection and `tee` targets are
read as before.

#### Scenario: Shell syntax after an outside destination
- **WHEN** a sibling worktree's change has no plan approval, and a checkout with no active change runs `cp a.txt <outside>/body.md` or `sed -i '' 's/a/b/' <outside>/body.md` followed by ` 2>/dev/null`, ` 2>&1`, ` | cat`, ` &`, ` # copy it` or ` \` and a new line, where `<outside>` is a folder outside the repository
- **THEN** the command is not refused

#### Scenario: The same command into product code
- **WHEN** the same commands name `src/a.ts` of that checkout as the destination
- **THEN** each is refused for the sibling's missing plan approval

#### Scenario: A sign inside a word
- **WHEN** the command is `cp a b#c` or `touch a\&b`
- **THEN** the destination is `b#c` or `a\&b`

#### Scenario: A sign inside a substitution or an expansion
- **WHEN** the command is `cp $(ls | head -1) src/a.ts`, `cp $(a 2>&1 & b) src/a.ts`, ``cp `ls | head -1` src/a.ts``, `cp <(ls | head -1) src/a.ts`, `cp >(cat | wc) src/a.ts`, `cp $(cat <(ls | head)) src/a.ts`, `mv $((1|2)) src/a.ts`, `cp ${x:-a|b} src/a.ts` or ``cp `a # b` src/a.ts``
- **THEN** the destination is `src/a.ts`
- **AND** for `cp $(ls | head -1) /x/body.md | cat` the destinations are `/x/body.md`, since a `|` after the group still ends the words, and `cat`, the last word as written of a command with a substitution

#### Scenario: A second command after a pipe or an ampersand
- **WHEN** the command is `touch a & touch src/x.ts`, `cp a b & cp c src/d.js`, `cp a b | cp c src/d.js` or `cp a b |& cp c src/d.js`
- **THEN** `src/x.ts` or `src/d.js` is a destination the hook judges, and so is `a` or `b`
- **AND** for `cp a.txt /x/body.md 2>&1 | cat &` the only destination is `/x/body.md`

### Requirement: A continued line is joined as the shell joins it
For the destinations of the shell hook, a line ending in an odd number of `\` SHALL be one line with the
next, the two joined with nothing between, except inside a comment or a here-document; a line ending in
an even number SHALL NOT continue, and a `\` and a new line inside double quotes SHALL stay inside the
string.

#### Scenario: A comment or a here-document that ends in a backslash
- **WHEN** a comment line ends in `\` and the next line is `cp c src/d.js`, or a here-document's body line ends in `\` and the command goes on after its terminator with `cp c src/d.js`
- **THEN** `src/d.js` is a destination the hook judges

#### Scenario: Backslashes at a line end
- **WHEN** a line `cp x /w/src\` is followed by a line `/a.ts`, or a line `echo a\\` is followed by a line `cp x src/a.ts`
- **THEN** the destination is `/w/src/a.ts` in the first, and `src/a.ts` in the second

### Requirement: A command the hook cannot read exactly is also judged by its words as written
When the command, outside its comments, holds a `\` outside quotes once its continued lines are joined, a
backtick, `$(`, `${`, `<(` or `>(`, a single-quoted string holding a `"`, a double-quoted string holding
`$(`, `${` or a backtick, or the redirection `&>`, `>|` or a `>&` not followed by a digit or `-`, the
shell hook SHALL also judge the last word of each of its segments as written (split at `&&`, `||`, `;`
and new lines).

#### Scenario: A command the hook cannot read exactly
- **WHEN** the command is `cp a\ #1 src/a.ts`, ``cp \`x src/a.ts``, `cp \${x src/a.ts`, `cp ${f%(*} src/a.ts`, `cp ${x//(/_} src/a.ts`, `cp "a'b" 'c' "d # e" src/a.ts` or `cp "$(a "x | y")" src/a.ts`
- **THEN** `src/a.ts` is a destination the hook judges

#### Scenario: A redirection to a file the hook does not capture
- **WHEN** the command is `cp a /x/b &>src/x.ts`, `cp a /x/b >|src/x.ts` or `cp a /x/b >&src/x.ts`
- **THEN** `/x/b` is a destination the hook judges, and so is the command's last word as written
