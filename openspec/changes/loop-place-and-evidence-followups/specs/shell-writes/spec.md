<!-- devkit-stage specs result=passed attempt=1 commit=34449c21f3372b87abd95204484aff04ff7b87f9 -->
# Spec Delta

## Purpose

Says how the guard reads the files a shell command writes, so that a write through the shell is held to the same
writer rules as an edit tool's write.

## ADDED Requirements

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
