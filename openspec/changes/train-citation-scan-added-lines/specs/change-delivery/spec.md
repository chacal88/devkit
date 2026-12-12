<!-- devkit-stage specs result=passed attempt=1 commit=152509db24219de229a45babdf64675e1c83f0c0 -->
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
