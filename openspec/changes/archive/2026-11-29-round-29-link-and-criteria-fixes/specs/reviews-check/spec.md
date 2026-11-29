<!-- devkit-stage specs result=passed attempt=1 commit=3638fbc9f8e22b06e1a2ed0ed8c642ec17813d5e -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The train's own commits change only releases, the roadmap and its record
Every train commit not reachable from a boarded head or from the base branch SHALL change, beyond
what Git merges by itself, only release files, the CI pin, `openspec/roadmap.md`, a named roadmap file
`openspec/roadmaps/<name>.md`, the train's own record, and the numbering of a boarded change's
unnumbered ADR: the file renamed and citations that differ only by that number, outside
`openspec/changes/` or in that change's folder; any other path SHALL fail, naming commit and path.

#### Scenario: A commit pushed onto the train
- **WHEN** a commit on `train/4` that no boarded head holds edits `plugins/x/hooks/a.mjs`
- **THEN** the check fails naming that commit and `plugins/x/hooks/a.mjs`

#### Scenario: The joins and the record
- **WHEN** the train's own commits are its join merges, whose resolutions edit only release files, and the record's commit
- **THEN** this rule passes

#### Scenario: A join that numbers an ADR
- **WHEN** a join renames `docs/adr/alpha.md` to `docs/adr/0027-alpha.md` and rewrites `ADR [alpha]` to `ADR 0027` in `docs/openspec-flow.md`
- **THEN** this rule passes

#### Scenario: A join that numbers an ADR in the boarded change's own folder
- **WHEN** the same join rewrites `ADR [alpha]` to `ADR 0027` and `docs/adr/alpha.md` to `docs/adr/0027-alpha.md` in `openspec/changes/alpha/design.md`, `alpha` being boarded
- **THEN** this rule passes

#### Scenario: A join that numbers an ADR and edits a sentence
- **WHEN** the same join also changes a sentence of `docs/openspec-flow.md`, or of `openspec/changes/alpha/design.md`, that is not a citation
- **THEN** the check fails naming the join commit and that path

#### Scenario: A join that rewrites a folder of a change it does not board
- **WHEN** a join rewrites `ADR [alpha]` to `ADR 0027` in `openspec/changes/other/notes.md`, `other` not being boarded
- **THEN** the check fails naming the join commit and `openspec/changes/other/notes.md`

#### Scenario: A join that resolves a named roadmap file
- **WHEN** a join's resolution edits `openspec/roadmaps/alpha.md`
- **THEN** this rule passes, and a resolution that edits `openspec/roadmaps/Beta.md` fails naming that path
