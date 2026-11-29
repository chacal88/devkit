<!-- devkit-stage specs result=passed attempt=1 commit=224471fc78cc6ef90c7113cbea4443dbd0dcc0a1 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A merge commit is judged by what it brings into the branch
When the delivery checker decides whether a recorded `Commit:` is still current, a merge commit
after it SHALL count only the files that differ between its first parent and itself, edits made
while resolving and moved files included, and a file outside `openspec/` among them SHALL make the
record stale, unless the merge is a merge of the base that the own-files rule exempts (requirement
"A merge of the base is judged by the change's own files"). Every other commit after the record,
each commit the merge brings in included, SHALL be judged by its own files as before, under the
same exemption for a commit of the base. The stage checker SHALL report the same.

#### Scenario: The base brings only openspec files
- **WHEN** a branch has a product commit before the commit its reviews and `evidence.md` record, and a merge of the base after the record brings only files under `openspec/`
- **THEN** the delivery checker reads the approved or declined reviews and the evidence as current, and the stage checker reports the evidence and review stages passed

#### Scenario: A rejected review when the base brings only openspec files
- **WHEN** the same merge comes after a review that rejects at the recorded commit
- **THEN** the rejected review is stale and the reason names the merge commit and the first file it brought, as the rule for a rejected verdict says (`verdict-files`)

#### Scenario: The base brings a product file
- **WHEN** the same merge brings a file outside `openspec/` from the base, and `origin/<base>` is not available, or that file is one of the change's own files and the merge changed the lines the branch changed in it
- **THEN** the record is stale with the reason `<recorded short> is behind <merge short>, which touches <that file>`, and the stage checker reports the evidence stage stale

#### Scenario: A product edit made while resolving the merge
- **WHEN** the base brings only files under `openspec/` and the merge commit also changes a file outside `openspec/` that is one of the change's own files, or `origin/<base>` is not available
- **THEN** the record is stale and the reason names the merge commit and that file

#### Scenario: A product file moved under openspec by the merge
- **WHEN** the merge commit moves one of the change's own files from outside `openspec/` to a path under `openspec/`, or moves any product file while `origin/<base>` is not available
- **THEN** the record is stale and the reason names the merge commit and the file's old path

#### Scenario: A product commit the merge brings in
- **WHEN** a commit of the base adds a file outside `openspec/` and a later commit of the base removes it, so the merge itself brings only files under `openspec/`, and `origin/<base>` is not available
- **THEN** the record is stale and the reason names a commit of the base, not the merge

#### Scenario: The branch's head is a merge made on the base
- **WHEN** the base merged the branch and the branch was then moved onto that merge, so the merge's first parent is the base
- **THEN** the merge is read against its first parent, and the branch's own product file that differs makes the record stale

#### Scenario: A root commit the merge brings in
- **WHEN** a merge of an unrelated history brings only files under `openspec/`, and that history's root commit adds a file outside `openspec/` that the merge leaves out
- **THEN** the record is stale and the reason names that root commit and that file

#### Scenario: A plain commit after a merge
- **WHEN** a merge of the base that brings only files under `openspec/` is followed by a one-parent commit that changes a file outside `openspec/`
- **THEN** the record is stale and the reason names that commit and that file

#### Scenario: Only plain commits after the record
- **WHEN** every commit after the record has one parent
- **THEN** the record is current or stale exactly as before this change, with the same reason

### Requirement: A merge of the base is judged by the change's own files
The change's own files SHALL be the paths that differ between the merge base of `origin/<base>` and
the head, and the head, plus every path under `openspec/changes/<id>/`; a release file SHALL never
be one. A merge of the base, and each commit of the base it brings in, SHALL leave the recorded
evidence and the approved or declined reviews current when none of its files is one of them, or
when the merge left the lines the branch changed in each such file present and unchanged, and
SHALL make them stale otherwise, the reason naming that commit and that file.

#### Scenario: The base brings only unrelated files
- **WHEN** `evidence.md` and the approved reviews record commit R, and a merge of `origin/<base>` after R brings `src/other.ts` and `openspec/changes/other/tasks.md`, none of which the branch changed
- **THEN** the delivery checker reads the evidence and every approved review as current, it hands no `verify` and no `review` step because of that merge, and the stage checker reports the evidence and review stages passed

#### Scenario: The base brings a file the branch changed
- **WHEN** the branch changed the first line of `src/a.ts` and a merge of `origin/<base>` after R, resolved by hand, changes that first line
- **THEN** the evidence and every review are stale with the reason `<R short> is behind <merge short>, which touches src/a.ts`

#### Scenario: The base brings a test file the branch changed
- **WHEN** the branch changed the first line of `src/a.test.ts` and a merge of `origin/<base>` after R, resolved by hand, changes that first line
- **THEN** the evidence is stale and the reason names the merge commit and `src/a.test.ts`

#### Scenario: One own file among unrelated ones
- **WHEN** a merge of `origin/<base>` after R brings `src/other.ts`, which the branch did not change, and changes the line the branch changed in `src/a.ts`
- **THEN** the evidence and the reviews are stale and the reason names `src/a.ts`

#### Scenario: The base brings only release files
- **WHEN** a merge of `origin/<base>` after R brings only release files (a plugin manifest, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `docs/catalog.md`), the ones the branch itself bumped included, the merge's own resolution of them included
- **THEN** the evidence and every approved review are current

#### Scenario: A file the branch changed then restored
- **WHEN** the branch changed `src/b.ts` in an early commit and restored it later, so it no longer differs from the base, and a merge of `origin/<base>` after R brings a change to `src/b.ts`
- **THEN** `src/b.ts` is not one of the change's own files and that merge leaves the records current

#### Scenario: The base edits other lines of a file the branch changed
- **WHEN** the branch changed the first line of `src/a.ts`, and a merge of `origin/<base>` after R brings, with no conflict, a change to its last line only
- **THEN** the evidence and every approved review are current, and the delivery checker hands no `verify` and no `review` step because of that merge

#### Scenario: The base re-brings the branch's own text
- **WHEN** the base already holds the branch's change to `src/a.ts` (a stack's merge commit) and a merge of `origin/<base>` after R brings it, leaving `src/a.ts` as the branch had it
- **THEN** the evidence and every approved review are current

#### Scenario: Base commits that change an own file and put it back
- **WHEN** a commit of the base changes the last line of `src/a.ts`, a later commit of the base puts it back, and the merge of `origin/<base>` after R leaves `src/a.ts` as the branch had it
- **THEN** the evidence and every approved review are current

## ADDED Requirements

### Requirement: The content comparison fails safe
When the delivery checker cannot compare the lines the branch changed in an own file that a merge of
the base brings, it SHALL count that file as touched, and the reason SHALL name the merge commit and
that file. It cannot compare a moved, binary or deleted file, a file the merge resolved by hand, or
any file when a git read of the comparison fails.

#### Scenario: A binary own file
- **WHEN** the branch changed the binary file `assets/a.png` and a merge of `origin/<base>` after R brings another change to it
- **THEN** the evidence and the reviews are stale and the reason names the merge commit and `assets/a.png`

#### Scenario: An own file the base deletes
- **WHEN** the branch changed `src/a.ts` and a merge of `origin/<base>` after R deletes it
- **THEN** the records are stale and the reason names the merge commit and `src/a.ts`

#### Scenario: An own file the base moves
- **WHEN** the branch changed `src/a.ts` and a merge of `origin/<base>` after R moves it to `src/c.ts`
- **THEN** the records are stale and the reason names the merge commit and `src/a.ts`

#### Scenario: A hand-resolved merge that keeps the branch's lines
- **WHEN** a merge of `origin/<base>` after R conflicts on `src/a.ts` and is resolved by hand with the branch's lines kept and another line rewritten
- **THEN** the records are stale and the reason names the merge commit and `src/a.ts`

#### Scenario: Locally and in CI
- **WHEN** `deliver-check.mjs <id>` and `deliver-check.mjs --ci` judge the same merge of `origin/<base>` after R
- **THEN** both give the same verdict and the same reason
