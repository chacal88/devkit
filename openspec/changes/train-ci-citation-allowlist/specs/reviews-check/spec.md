<!-- devkit-stage specs result=passed attempt=2 commit=b8871bcd307985f1ff65483739551596e7ba72cf -->
# Spec Delta

## ADDED Requirements

### Requirement: The train's citation rewrites are judged line by line
A text file present before and after a train commit, outside `openspec/changes/` or in a boarded
change's folder but its `release.md`, and no test file or fixture, SHALL pass when every changed line
is the line before with an unnumbered citation of a record that commit numbered turned into its
number, even if the file held that number before; an `- ADR:` line of a boarded change's folder SHALL
NOT change. A refusal SHALL name the commit and path and say such citations are allowed.

#### Scenario: A file of the boarded change that already quoted the number
- **WHEN** a join numbers `docs/adr/alpha.md` to `docs/adr/0027-alpha.md`, `alpha` being boarded, and rewrites `ADR [alpha]` to `ADR 0027` on one line of `openspec/changes/alpha/evidence.md`, whose other line already held `ADR 0027` before the join
- **THEN** this rule passes and the check names no path of that commit

#### Scenario: A file outside the change folders that already quoted the number
- **WHEN** the same join rewrites `ADR [alpha]` to `ADR 0027` on one line of `docs/alpha.md`, whose other line already held `ADR 0027`
- **THEN** this rule passes

#### Scenario: A number turned back into the unnumbered citation
- **WHEN** the same join also turns `ADR 0027` back into `ADR [alpha]` on a line of `openspec/changes/alpha/evidence.md`
- **THEN** the check fails naming the join commit and `openspec/changes/alpha/evidence.md`

#### Scenario: A number written where the line held no unnumbered citation
- **WHEN** the same join also writes `ADR 0027` on a line of `openspec/changes/alpha/evidence.md` that held no `ADR [alpha]`
- **THEN** the check fails naming the join commit and `openspec/changes/alpha/evidence.md`

#### Scenario: A line that changes something besides the citation
- **WHEN** the same join turns `ADR [alpha]` into `ADR 0027` on a line of `openspec/changes/alpha/evidence.md` and also changes a word of that line
- **THEN** the check fails naming the join commit and `openspec/changes/alpha/evidence.md`

#### Scenario: The same rewrite in a folder of a change the train does not board
- **WHEN** the same join rewrites `ADR [alpha]` to `ADR 0027` on one line of `openspec/changes/other/notes.md`, whose other line already held `ADR 0027`, `other` not being boarded
- **THEN** the check fails naming the join commit and `openspec/changes/other/notes.md`

#### Scenario: The file form of the citation
- **WHEN** the same join rewrites `docs/adr/alpha.md` to `docs/adr/0027-alpha.md` on one line of `openspec/changes/alpha/design.md`, whose other line already held `ADR 0027`
- **THEN** this rule passes

#### Scenario: A test file or the boarded change's release note
- **WHEN** the same join rewrites `ADR [alpha]` to `ADR 0027` on one line of `docs/x.test.mjs` or of `openspec/changes/alpha/release.md`, whose other line already held `ADR 0027`
- **THEN** the check fails naming the join commit and that path

#### Scenario: An `- ADR:` line of the boarded change's folder
- **WHEN** the same join rewrites the path `docs/adr/alpha.md` of the `- ADR:` line of `openspec/changes/alpha/decisions.md` to `docs/adr/0027-alpha.md`, and another line of that file already held `ADR 0027`
- **THEN** the check fails naming the join commit and `openspec/changes/alpha/decisions.md`

#### Scenario: A record the commit did not number
- **WHEN** a train commit adds `docs/adr/0027-alpha.md` where no `docs/adr/alpha.md` was before it, and turns `ADR [alpha]` into `ADR 0027` on one line of `docs/alpha.md`, whose other line already held `ADR 0027`
- **THEN** the check fails naming that commit and `docs/alpha.md`

#### Scenario: The refusal says what the train's own commits may change
- **WHEN** the check refuses a path of a train commit on train 2
- **THEN** the refusal reads `<commit> (<subject>) changes <path>: the train's own commits change only release files, the CI pin, the roadmap files, openspec/trains/2.md and the citations of an ADR numbered at the join`
