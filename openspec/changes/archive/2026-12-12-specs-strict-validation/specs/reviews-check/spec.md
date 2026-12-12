<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: The train's own commits change only releases, the roadmap and its record, or number an ADR
Every train commit not reachable from a boarded head or from the base branch SHALL change, beyond
what Git merges by itself, only release files, the CI pin, `openspec/roadmap.md`, a named roadmap
file `openspec/roadmaps/<name>.md`, the train's own record, and the numbering of a boarded change's
unnumbered ADR; any other path SHALL fail, naming commit and path.

#### Scenario: A commit pushed onto the train
- **WHEN** a commit on `train/4` that no boarded head holds edits `plugins/x/hooks/a.mjs`
- **THEN** the check fails naming that commit and `plugins/x/hooks/a.mjs`

#### Scenario: The joins and the record
- **WHEN** the train's own commits are its join merges, whose resolutions edit only release files, and the record's commit
- **THEN** this rule passes

#### Scenario: A join that resolves a named roadmap file
- **WHEN** a join's resolution edits `openspec/roadmaps/alpha.md`
- **THEN** this rule passes, and a resolution that edits `openspec/roadmaps/Beta.md` fails naming that path

### Requirement: The numbering of an ADR a train commit may hold
The numbering of a boarded change's unnumbered ADR that a train commit may hold SHALL be the file
renamed and citations that differ only by that number, outside `openspec/changes/` or in a boarded
change's folder, and outside `openspec/changes/` also by the number of a record numbered before the
commit.

#### Scenario: A join that numbers an ADR
- **WHEN** a join renames `docs/adr/alpha.md` to `docs/adr/0027-alpha.md` and rewrites `ADR [alpha]` to `ADR 0027` in `docs/openspec-flow.md`
- **THEN** this rule passes

#### Scenario: A join that numbers an ADR and rewrites a record numbered before it
- **WHEN** the same join also rewrites `ADR [beta]` to `ADR 0012` in `docs/openspec-flow.md`, `docs/adr/0012-beta.md` being on the train before the join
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

## REMOVED Requirements

### Requirement: The train's own commits change only releases, the roadmap and its record
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The train's own commits change only releases, the roadmap and its record, or number an ADR", "The numbering of an ADR a train commit may hold"; every scenario of this requirement is under exactly one of them, unchanged.
