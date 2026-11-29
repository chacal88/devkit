<!-- devkit-stage specs result=passed attempt=1 commit=3638fbc9f8e22b06e1a2ed0ed8c642ec17813d5e -->
# Spec Delta

## MODIFIED Requirements

### Requirement: An unnumbered ADR is numbered at the delivery
A change with a release note SHALL name each ADR it adds `<folder>/<slug>.md` and cite it
`ADR [<slug>]`. The delivery step and the train's join SHALL rename each such file `decisions.md`
lists to `<folder>/<NNNN>-<slug>.md`, the next free numbers of that folder on the base in listed
order, and rewrite its citations outside `openspec/changes/` and in `openspec/changes/<id>/`, except
its `release.md` and the `- ADR:` lines of its `decisions.md`. No other change folder SHALL change.

#### Scenario: One ADR
- **WHEN** the base's highest ADR is `0026` and the change adds `docs/adr/feat.md`, cited `ADR [feat]` in `docs/x.md`, and its own `design.md` says `ADR [feat]` and links `[the record](../../../docs/adr/feat.md)`
- **THEN** the file becomes `docs/adr/0027-feat.md`, `docs/x.md` says `ADR 0027`, `design.md` says `ADR 0027` and links `../../../docs/adr/0027-feat.md`, and the readiness, approval, reviews and evidence stay current

#### Scenario: Two ADRs of one change
- **WHEN** the change's `decisions.md` lists `docs/adr/feat.md` then `docs/adr/feat-store.md`, the second cites the first as `ADR [feat]` and `(feat.md)`, and the base's highest ADR is `0026`
- **THEN** they become `0027-feat.md` and `0028-feat-store.md`, the second says `ADR 0027` and `(0027-feat.md)`, every `ADR [feat-store]` becomes `ADR 0028` and none becomes `ADR 0027`, and the record of `assign-release`'s commit names the two renames in that order

#### Scenario: The step's own inputs keep their text
- **WHEN** the change's `decisions.md` holds the line ``- ADR: `docs/adr/feat.md` — the rule`` and a sentence `See ADR [feat].`, and its `release.md` body says `Record: ADR [feat].`
- **THEN** after the numbering the `- ADR:` line and `release.md` are as written, the sentence says `See ADR 0027.`, and the `CHANGELOG.md` entry says `Record: ADR 0027.`

#### Scenario: Another change's folder and the archive
- **WHEN** `openspec/changes/other/notes.md` and `openspec/changes/archive/2026-01-01-old/notes.md` each cite `ADR [feat]` and `docs/adr/feat.md`
- **THEN** neither file changes

#### Scenario: The project's settings file
- **WHEN** the context of `openspec/config.yaml` lists `ADR [feat] the rule`
- **THEN** after the numbering it lists `ADR 0027 the rule`

#### Scenario: A foreign slug in the change's own folder
- **WHEN** the change's own `design.md` says `Builds on ADR [other]`, `docs/x.md` says the same, and the base holds `docs/adr/0028-other.md`
- **THEN** `docs/x.md` says `ADR 0028` and the change's `design.md` still says `ADR [other]`

### Requirement: A citation lives in every text file but tests and fixtures
The files that hold ADR citations SHALL be every tracked text file outside `openspec/changes/`
except test files and fixtures: a name matching `*.test.*` or `*-fixtures.*`, or a file under a
folder named `test` or `tests`. They SHALL be read for the citations of a change and for a citation
still standing. The rewrite, the numbers a later run or a join gives back, and the release edit that
stales nothing SHALL read them and the files of the numbered change's own folder but its
`release.md`.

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

## ADDED Requirements

### Requirement: The archive step rewrites the links that leave the moved folder
Right after `openspec archive` moves `openspec/changes/<id>/` to
`openspec/changes/archive/<date>-<id>/`, the archive step SHALL run the link rewrite of the moved
folder. In each Markdown file, an inline link outside fenced blocks and backtick spans that does
not resolve from its new place but resolves from the folder's old place to a file outside the
folder SHALL gain one leading `../`. Every other link SHALL stay as written.

#### Scenario: A link that leaves the folder
- **WHEN** the moved `proposal.md` links `[record](../../../docs/adr/0040-x.md)` and that file exists
- **THEN** the link reads `../../../../docs/adr/0040-x.md`, and `python3 scripts/check.py` reports no broken link under the archived folder

#### Scenario: Links the rewrite leaves alone
- **WHEN** the moved files also link `[design](design.md)`, `[spec](specs/a/spec.md)`, `https://example.com/x.md`, `#why`, a target that did not exist before the move, and a link inside a fenced block or a backtick span
- **THEN** each of them is as written

#### Scenario: A second run
- **WHEN** the rewrite runs again on the same folder
- **THEN** no file changes

#### Scenario: No archived folder
- **WHEN** the rewrite runs for a change with no `openspec/changes/archive/<date>-<id>/`, or with two such folders
- **THEN** it exits 2 naming the change and writes nothing, and the archive step stops as blocked with that line

#### Scenario: A call with no change or an unknown option
- **WHEN** the rewrite runs with no `--change`, or with an option it does not know
- **THEN** it exits 3 with its usage and writes nothing

### Requirement: The acceptance criteria are read from the section's list items
The delivery checker SHALL take a change's acceptance-criterion ids only from the list items of the
`## Acceptance criteria` section of `proposal.md`, else of `requirements.md`: a line that starts
with `- ` or `* ` and then the id, plain or bold, outside a fenced block. An id elsewhere in the
section SHALL ask for no proof row and no mention in the pull-request body.

#### Scenario: A quoted test name
- **WHEN** the section lists `- AC-1 ...` and ``- AC-2 `x` — the test `jira-entry AC-10` passes``, and the evidence proves AC-1 and AC-2
- **THEN** item 4 is met with the ids AC-1 and AC-2, and the pull-request body item asks for no AC-10

#### Scenario: The forms of a criterion
- **WHEN** the section lists `- AC-1: x`, `` - AC-2 `slug` — y `` and `- **AC-3**: z`
- **THEN** the ids are AC-1, AC-2 and AC-3

#### Scenario: Lines that are not criteria
- **WHEN** the section also holds a prose line `AC-4 is proven later`, a table row `| AC-5 | x |` and a list item `- AC-6: w` inside a fenced block
- **THEN** none of AC-4, AC-5 and AC-6 is an id

#### Scenario: A fence that is never closed
- **WHEN** a fence opens in the section and no line closes it before the section ends
- **THEN** no line after the fence is read as a criterion, and with no id before it item 4 is blocked with no acceptance criteria ids found
