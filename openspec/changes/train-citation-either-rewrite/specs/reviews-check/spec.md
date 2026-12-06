<!-- devkit-stage specs result=passed attempt=2 commit=90a2c25ab26c4edc279c3d9b1335555b69ae1f27 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The train's own commits change only releases, the roadmap and its record
Every train commit not reachable from a boarded head or from the base branch SHALL change, beyond
what Git merges by itself, only release files, the CI pin, `openspec/roadmap.md`, a named roadmap file
`openspec/roadmaps/<name>.md`, the train's own record, and the numbering of a boarded change's
unnumbered ADR: the file renamed and citations that differ only by that number, outside
`openspec/changes/` or in a boarded change's folder, and outside `openspec/changes/` also by the number
of a record numbered before the commit; any other path SHALL fail, naming commit and path.

#### Scenario: A commit pushed onto the train
- **WHEN** a commit on `train/4` that no boarded head holds edits `plugins/x/hooks/a.mjs`
- **THEN** the check fails naming that commit and `plugins/x/hooks/a.mjs`

#### Scenario: The joins and the record
- **WHEN** the train's own commits are its join merges, whose resolutions edit only release files, and the record's commit
- **THEN** this rule passes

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

#### Scenario: A join that resolves a named roadmap file
- **WHEN** a join's resolution edits `openspec/roadmaps/alpha.md`
- **THEN** this rule passes, and a resolution that edits `openspec/roadmaps/Beta.md` fails naming that path

### Requirement: The train's line rule follows every rewrite of the join
Outside `openspec/changes/`, provided the commit numbered at least one record, the line rule SHALL
also take the rewrite of a record numbered before the commit, as the join writes it for a landed
record it cites: on each changed line, each such record SHALL have both its citation forms turned
into its number or both kept as written. The record the commit renamed from `<slug>.md` to
`<NNNN>-<slug>.md` SHALL pass when its text after the rename is its text before through the same line
rule.

#### Scenario: A file that quoted the new number and cites a record numbered earlier
- **WHEN** a join numbers `docs/adr/alpha.md` to `docs/adr/0027-alpha.md`, `alpha` being boarded, and in `docs/x.md`, which already held `ADR 0027`, rewrites `ADR [alpha]` to `ADR 0027` on one line and `ADR [beta]` to `ADR 0012` on another, `docs/adr/0012-beta.md` being on the train before the join
- **THEN** the check names no path of that commit

#### Scenario: A line that quotes the path of a record numbered earlier
- **WHEN** the same join turns the line `See ADR [alpha], first drafted as docs/adr/beta.md.` of `docs/x.md` into `See ADR 0027, first drafted as docs/adr/beta.md.`, beta being cited nowhere as `ADR [beta]`
- **THEN** the check names no path of that commit

#### Scenario: A line that rewrites one record numbered earlier and keeps another's path
- **WHEN** the same join turns the line `ADR [alpha] builds on ADR [gamma], first drafted as docs/adr/beta.md.` of `docs/x.md` into `ADR 0027 builds on ADR 0013, first drafted as docs/adr/beta.md.`, `docs/adr/0013-gamma.md` being on the train before the join
- **THEN** the check names no path of that commit

#### Scenario: A record numbered earlier rewritten in one of its two forms
- **WHEN** a train commit that numbers alpha as that join does turns the line `ADR [alpha] follows ADR [beta] (docs/adr/beta.md).` of `docs/x.md` into `ADR 0027 follows ADR 0012 (docs/adr/beta.md).`
- **THEN** the check fails naming that commit and `docs/x.md`

#### Scenario: A record numbered earlier rewritten on one changed line and kept on another
- **WHEN** a train commit that numbers alpha as that join does turns `ADR [alpha] follows ADR [beta].` into `ADR 0027 follows ADR 0012.` on one line of `docs/x.md` and `ADR [alpha] replaces docs/adr/beta.md.` into `ADR 0027 replaces docs/adr/beta.md.` on another
- **THEN** the check names no path of that commit

#### Scenario: A record numbered earlier rewritten on one line and kept on an unchanged line
- **WHEN** a train commit that numbers alpha as that join does turns `ADR [alpha] follows ADR [beta].` into `ADR 0027 follows ADR 0012.` on one line of `docs/x.md` and leaves its line `See ADR [beta].` unchanged
- **THEN** the check names no path of that commit

#### Scenario: A line with the rewrites of records numbered earlier and a changed word
- **WHEN** a train commit that numbers alpha as that join does turns the line `ADR [alpha] builds on ADR [gamma], first drafted as docs/adr/beta.md.` of `docs/x.md` into `ADR 0027 rests on ADR 0013, first drafted as docs/adr/beta.md.`
- **THEN** the check fails naming that commit and `docs/x.md`

#### Scenario: The same lines in the boarded change's folder
- **WHEN** a train commit that numbers alpha as that join does writes the same two rewrites in `openspec/changes/alpha/notes.md`, which already held `ADR 0027`
- **THEN** the check fails naming the join commit and `openspec/changes/alpha/notes.md`, since the join keeps another record's citation as written in that folder

#### Scenario: The renamed record that quoted its own number
- **WHEN** the join renames `docs/adr/alpha.md`, which held `# ADR [alpha]: alpha` and a line quoting `ADR 0027`, to `docs/adr/0027-alpha.md` with its heading rewritten to `# ADR 0027: alpha` and nothing else changed
- **THEN** the check names no path of that commit

#### Scenario: The renamed record with a line that rewrites one earlier record and keeps another's path
- **WHEN** the same rename also turns the record's line `Builds on ADR [gamma], first drafted as docs/adr/beta.md.` into `Builds on ADR 0013, first drafted as docs/adr/beta.md.`
- **THEN** the check names no path of that commit

#### Scenario: A numbered copy beside the kept record
- **WHEN** a train commit keeps `docs/adr/alpha.md` and adds `docs/adr/0027-alpha.md` whose text is the exact rewrite of `docs/adr/alpha.md`
- **THEN** the check fails naming that commit and `docs/adr/0027-alpha.md`, since no record was renamed

#### Scenario: A renamed record with another edit
- **WHEN** the same rename also changes a word of another line of the record, or of its line that rewrites `ADR [gamma]` and keeps `docs/adr/beta.md`
- **THEN** the check fails naming the join commit and `docs/adr/0027-alpha.md`
