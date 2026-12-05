<!-- devkit-stage specs result=passed attempt=2 commit=e6493c377736bbabae7fc4936bfe0cd178b403bd -->
# Spec Delta

## REMOVED Requirements

### Requirement: The conductor numbers a noted change only through the release step
**Reason**: "the conductor" here is the conduct checker, removed with `conduct-check.mjs`
(ADR [coordination-cleanup]); its rows now come from the change loop's delivery row, and the word
would read as the roadmap conductor of ADR 0044. OpenSpec cannot rename and reword a requirement in
one MODIFIED block, so it is replaced by "The delivery row numbers a noted change only through the
release step" below.
**Migration**: none; the behaviour and both scenarios are kept, with "the delivery row" in place of
"the conductor".

### Requirement: The conductor classifies a noted change's conflict by the release step's rule
**Reason**: as above; replaced by "The delivery row classifies a noted change's conflict by the
release step's rule" below.
**Migration**: none; the behaviour and the three scenarios are kept, with "the delivery row" in place
of "the conductor"; the requirement text's sentence on what the implementer's merge does moves,
unchanged in meaning, into a scenario of its own, so the new text stays within OpenSpec's 500
characters.

## ADDED Requirements

### Requirement: The delivery row numbers a noted change only through the release step
The change loop's delivery row SHALL give `assign-release` to the main session. For a change that
carries a release note it SHALL give no release-conflict step, and no ADR renumbering step for an ADR
the change lists without a number; a numbered ADR such a change lists keeps the renumbering step.

#### Scenario: A noted change in conflict
- **WHEN** a change with a release note conflicts with its base only in release files
- **THEN** the delivery row answers `assign-release` for the main session, not `resolve-release-conflict` for the implementer

#### Scenario: A noted change whose number the base took
- **WHEN** a change with a release note holds `docs/adr/0018-feat.md` from an earlier assignment and the base took `0018`
- **THEN** the delivery row gives no `renumber-adr` step

### Requirement: The delivery row classifies a noted change's conflict by the release step's rule
When the delivery row hands a change with a release note `assign-release`, it SHALL classify the merge
of the base by the release step's own rule: a conflict the step's masked merge resolves keeps
`assign-release`; any other conflict SHALL go to `resolve-base-conflict`, and `assign-release` SHALL
follow once that merge is pushed.

#### Scenario: The merge of a noted change writes no number
- **WHEN** the implementer merges the base for a `resolve-base-conflict` the delivery row handed a change with a release note
- **THEN** the merge takes the base's side of every release line in conflict, keeps the change's own citations as the branch holds them beside the base's entries, and writes no number

#### Scenario: A noted change in conflict outside the release files
- **WHEN** a change with a release note, in a project that names `devkit.release_tag` and sets no delivery train, conflicts with its base in `README.md` and `CHANGELOG.md`
- **THEN** the delivery row answers `resolve-base-conflict` for the implementer, with the base, both paths in `paths`, `README.md` alone in `others` and `noted` set, and once the implementer's merge is pushed the next step is `assign-release`

#### Scenario: A noted change behind a base it conflicts with
- **WHEN** GitHub reports the branch of a change with a release note only behind its base, and the merge of the base would conflict in `README.md`
- **THEN** the delivery row answers `resolve-base-conflict`, not `assign-release`

#### Scenario: A noted change whose base extended a one-line list holding its own citation
- **WHEN** the release step numbered a change with a release note `docs/adr/0002-b.md` and wrote `ADR 0002 the rule` on the one-line list `ADRs: docs/adr/ (0001 start; ADR 0002 the rule)` of `docs/context.yaml`, and the base then released, took `0002` for `docs/adr/0002-other.md` and appended `; 0002 other` to that line
- **THEN** the delivery row answers `resolve-base-conflict` with `docs/context.yaml` in `others` and `noted` set, not `assign-release`; the implementer's merge keeps both entries on the line, the change's as the branch holds it; once that merge is pushed the next step is `assign-release`, whose command exits 0 with `docs/adr/0003-b.md` and the line `ADRs: docs/adr/ (0001 start; ADR 0003 the rule; 0002 other)`
