<!-- devkit-stage specs result=passed attempt=1 commit=80779a4de90f4be0a3101263829f0c85e711ed4d -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A citation lives in every text file but tests and fixtures
The files that hold ADR citations SHALL be every tracked text file outside `openspec/changes/`
except test files and fixtures: a name matching `*.test.*` or `*-fixtures.*`, or a file under a
`test` or `tests` folder. They SHALL be read on the lines a branch adds for its citations, whole
for a citation still standing. The rewrite, the numbers a later run or a join gives back and the
release edit that stales nothing SHALL read them whole and the numbered change's own folder but
its `release.md`.

#### Scenario: A citation in a source file
- **WHEN** the base's highest ADR is `0026` and `plugins/a/hooks/x.mjs` holds the comment `// see ADR [feat]`
- **THEN** the comment says `// see ADR 0027` after the numbering

#### Scenario: A test fixture
- **WHEN** `plugins/a/hooks/x.test.mjs`, `plugins/a/hooks/x-fixtures.mjs` and `tests/a.md` each hold the text `ADR [feat] in docs/adr/feat.md`
- **THEN** none of them changes, and none is read as a citation still standing

#### Scenario: A test literal edited by hand
- **WHEN** a commit after the recorded evidence changes the literal `docs/adr/feat.md` to `docs/adr/0002-feat.md` in `plugins/a/hooks/x.test.mjs` and nothing else
- **THEN** the evidence is stale, naming that commit and that file

#### Scenario: The change's own folder is given back and numbered again
- **WHEN** `assign-release` wrote `ADR 0027` in the change's own `design.md` and in `docs/x.md`, and the branch then merges a base that numbered another record `0027`
- **THEN** the next run gives both back and writes `ADR 0028` in both, with no other edit of `design.md`

#### Scenario: An illustrative citation the base already holds
- **WHEN** a spec of `openspec/specs/` holds on the base an illustrative citation of the slug `feat`, the base has no `docs/adr/<NNNN>-feat.md`, and the branch adds only an unrelated line to that spec
- **THEN** that citation is not read as the change's: the delivery checker does not answer `blocked` for it, and neither the step nor the join refuses the change

#### Scenario: An added citation read whatever git's diff settings say
- **WHEN** the repository or the environment sets `diff.external`, `GIT_EXTERNAL_DIFF`, a textconv driver, `color.ui=always` or a `-diff` attribute for a spec of `openspec/specs/`, and the branch adds to that spec a line citing the slug `other`, with no `docs/adr/<NNNN>-other.md` on the base
- **THEN** that citation is read as the change's: the delivery checker of a project with no train answers `blocked` for it, and the step and the join refuse the change

#### Scenario: A diff of the added lines that fails
- **WHEN** the `git diff` that lists the changed files or reads their added lines exits non-zero, as it does with a `diff.orderFile` that names a missing file
- **THEN** the release state is an error naming git's failure, not an empty list of citations: the delivery checker answers `blocked` with it, and the step and the join refuse the change

#### Scenario: A changed file the scan cannot read
- **WHEN** the branch adds the line `Amends ADR [other].` to `docs/spec.md`, whose text at the head is over the 64 MiB read buffer of `git show`
- **THEN** the release state is an error that reads `cannot read the ADR citations: git show cannot read docs/spec.md at the head`: the delivery checker answers `blocked` with it, and `--assign` and the train's join exit 2 with it, commit nothing and leave the worktree as it was

#### Scenario: A binary file over the read buffer
- **WHEN** the branch changes `docs/data.md`, whose text at the head holds a NUL byte and is over the 64 MiB read buffer
- **THEN** the release state is the same error, naming `docs/data.md`, and the delivery is blocked in the same way

#### Scenario: Paths the scan skips
- **WHEN** the branch deletes `docs/old.md`, moves `docs/a.md` to `docs/b.md`, changes the gitlink `vendor/lib`, or changes `docs/c.md` to a text under the buffer that holds a NUL byte
- **THEN** none of these paths makes the release state an error, and none is read for citations but `docs/b.md`, whose lines are added

### Requirement: The content comparison fails safe
When the delivery checker cannot compare the lines the branch changed in an own file that a merge of
the base brings, it SHALL count that file as touched, and the reason SHALL name the merge commit and
that file. It cannot compare a moved, binary or deleted file, a file the merge resolved by hand, or
any file when a git read of the comparison fails. Its diffs SHALL be read whatever git's diff settings say.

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

#### Scenario: Git's diff settings
- **WHEN** the repository sets `diff.external`, a textconv driver for `src/a.ts` or `color.diff=always`, and a merge of `origin/<base>` after R changes the lines the branch changed in `src/a.ts` (the branch deleted a line the base rewrote, merged by a `merge=union` attribute)
- **THEN** `src/a.ts` counts as touched, as it does with no setting

#### Scenario: Inter-hunk context
- **WHEN** the repository sets `diff.interHunkContext` to 10, the branch changed the first and the last line of a twelve-line `src/a.ts`, and a merge of `origin/<base>` after R changes only its sixth line
- **THEN** `src/a.ts` does not count as touched, as with no setting

#### Scenario: A git diff of the comparison that fails
- **WHEN** the repository sets `diff.orderFile` to a file that does not exist, and a merge of `origin/<base>` after R changes other lines of an own file
- **THEN** that file counts as touched

### Requirement: A citation that wraps after the word ADR is read as one citation
A citation that wraps after the word `ADR` SHALL be read as the one-line form: the word, spaces
or tabs, one line break, spaces or tabs and at most one prefix `//`, `#`, `*` or `>`, then the
bracketed slug. A blank line between the two parts is no citation, nor is `ADR` after a letter or
digit. The number SHALL replace the slug, keeping the break, indentation and prefix. A citation
of another change's ADR SHALL count when the branch adds at least one of its lines.

#### Scenario: A wrapped citation in a document
- **WHEN** the base's highest ADR is `0026` and `docs/x.md`, holding no other citation of `feat`, ends a line with `(see ADR` and starts the next with `[feat]).`
- **THEN** after the numbering the first line still ends with `(see ADR`, the next starts with `0027).`, and the file has as many lines as before

#### Scenario: A wrapped citation in a source comment
- **WHEN** `plugins/a/hooks/x.mjs` holds a line ending `// see ADR` and the next line is `//   [feat]`
- **THEN** after the numbering the next line is `//   0027`

#### Scenario: The word ADR glued to a letter or a digit
- **WHEN** the base's highest ADR is `0026` and `docs/x.md` holds, one per line, the slug `[feat]` in brackets after `(ADR `, after `xADR ` and after `7ADR` with a line break
- **THEN** after the numbering only the first reads `(ADR 0027`, and the two glued ones stay as written

#### Scenario: A blank line between the two parts
- **WHEN** a line the branch adds to `docs/y.md` ends with `Amends ADR`, the next line is empty, the one after starts with `[other].`, and the base has no `docs/adr/<NNNN>-other.md`
- **THEN** the step does not refuse the change for `other`, and `docs/y.md` does not change

#### Scenario: A wrapped citation of an ADR not landed
- **WHEN** the branch adds two lines to `docs/y.md`, the first ending with `Amends ADR` and the second starting with `[other].`, and the base has no `docs/adr/<NNNN>-other.md`
- **THEN** the step refuses naming `other`, as for the one-line form, and nothing changes

#### Scenario: A wrapped citation of which the branch adds one line
- **WHEN** the base's `docs/y.md` ends a line with `Amends ADR` and holds `TBD.` on the next, and the branch changes `TBD.` to `[other].`
- **THEN** the step refuses the change naming `other` while `other` has not landed, and numbers that citation once it has; the same edit citing the change's own `feat` is numbered

#### Scenario: A wrapped citation still standing
- **WHEN** a head holds `docs/adr/0027-feat.md` with the release written and `docs/z.md` still holds a wrapped citation of `feat`
- **THEN** the release reads `hand`, naming `docs/adr/feat.md`

#### Scenario: A wrapped number read back
- **WHEN** the step numbered a wrapped citation of `feat` in `docs/x.md` and in the change's own `design.md`, and the base then numbered another record `0027`
- **THEN** the step's commit stales neither the evidence nor the plan approval, the train's line rule accepts it, and the next run gives both back and writes `0028`, the break kept

#### Scenario: A wrapped citation of which the branch adds only the word's line
- **WHEN** the base's `docs/y.md` holds `Keep.` on a line and `[other].` on the next, the branch changes `Keep.` to `Amends ADR`, and the base has no `docs/adr/<NNNN>-other.md`
- **THEN** the step refuses naming `other`, and nothing changes

#### Scenario: A wrapped citation the base holds whole
- **WHEN** the base's `docs/y.md` holds a line ending with `Amends ADR` and the next starting with `[other].`, the branch adds a line just before the first and a line just after the second, and the base has no `docs/adr/<NNNN>-other.md`
- **THEN** the step does not refuse the change for `other`, and `docs/y.md` does not change

#### Scenario: Inter-hunk context set
- **WHEN** the repository sets `diff.interHunkContext` to 5, and the branch adds a line ending with `see ADR` to `docs/y.md` and, four unchanged lines further down, a line starting with `[other]`
- **THEN** the two lines are no citation: the step does not refuse the change for `other`, and `docs/y.md` does not change

### Requirement: A change with a release note assigns its release when only the base holds the reviews workflow
In `merge` mode with no train, for a change with a release note whose one missing setup fact is the reviews workflow, which the local `origin/<default branch>` holds, the checker SHALL let the change pass the merge setup row when its pull request is open, item 5 not blocked and no release row blocks its release, and SHALL answer `assign-release` at the place of row N5 once the pull request is at the local head with the change folder committed; no step that waits for checks or merges comes first.

#### Scenario: The noted change's pull request
- **WHEN** a change with a release note, in `merge` mode with no train, has auto-merge, its merge method and the required `devkit-reviews` rule allowed, `.github/workflows/devkit-reviews.yml` absent at the branch's head and present on the local `origin/main`, its tasks done, its evidence and reviews current, its pull request #12 open at the local head, nothing uncommitted, no conflict and a release not yet assigned
- **THEN** the next step is `assign-release` with `number` 12, `base` `main`, the change's `branch` and the command `release-merge.mjs --assign --base main --json`, with no `conflict` field, and the JSON `merge.setup` object is `{ "ok": false, "missing": [...] }` with the workflow's line as before

#### Scenario: Tasks still open
- **WHEN** the change of the first scenario still has an unticked task in its first phase
- **THEN** the next step is `implement`, not `stop-merge-setup` and not `assign-release`

#### Scenario: A head ahead or an uncommitted file
- **WHEN** the change of the first scenario has a local head ahead of its pull request's head, or a file uncommitted in its change folder
- **THEN** the next step is `push`, and after the push it is `assign-release`

#### Scenario: A file uncommitted outside the change folder
- **WHEN** the change of the first scenario has a file uncommitted outside `openspec/`
- **THEN** the next step is `commit`, not `stop-merge-setup`

#### Scenario: Checks pending or a release already current
- **WHEN** the change of the first scenario has a check pending, holds a release assigned on an earlier base, or holds a release that is current
- **THEN** the next step is the same `assign-release`, never `wait-checks` or `enable-auto-merge`

#### Scenario: Another default branch
- **WHEN** the change of the first scenario has `master` as its default branch and release base
- **THEN** the step's `base` is `master` and its command is `release-merge.mjs --assign --base master --json`

#### Scenario: The release step on a branch behind its base
- **WHEN** the change's branch is behind an `origin/main` that holds the workflow and the command of the `assign-release` step runs in its worktree
- **THEN** it exits 0, the workflow is committed at `HEAD`, `origin/main` is an ancestor of `HEAD`, and the next step is neither `assign-release` nor `stop-merge-setup`

#### Scenario: A change with no release note
- **WHEN** the change of the first scenario has no release note, or its project names no `devkit.release_tag`
- **THEN** the next step is `update-branch` with `number` 12, as before, also with a file uncommitted outside `openspec/`

#### Scenario: A pull request head not in local history
- **WHEN** the change of the first scenario has an open pull request whose head is not in local history, so item 5 is blocked
- **THEN** the next step is `stop-merge-setup`, with `missing` unchanged and the reason ending `the branch must merge origin/main, which holds .github/workflows/devkit-reviews.yml`, never `assign-release`
