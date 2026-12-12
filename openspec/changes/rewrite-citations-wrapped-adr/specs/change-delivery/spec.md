<!-- devkit-stage specs result=passed attempt=1 commit=321c15036e185c0b1fd4eab4988e548c85d902f0 -->
# Spec Delta

## ADDED Requirements

### Requirement: A citation that wraps after the word ADR is read as one citation
A citation SHALL also be read when it wraps after the word `ADR`: the word, spaces or tabs, one
line break, spaces or tabs and at most one prefix `//`, `#`, `*` or `>` with its spaces, then the
bracketed slug. A blank line between the two parts SHALL be no citation. Every reader of the
one-line form SHALL read the wrapped form, and the numbering SHALL write the number in place of
the bracketed slug, keeping the break, the indentation and the prefix.
`ADR` after a letter or digit is no citation.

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

#### Scenario: A wrapped citation still standing
- **WHEN** a head holds `docs/adr/0027-feat.md` with the release written and `docs/z.md` still holds a wrapped citation of `feat`
- **THEN** the release reads `hand`, naming `docs/adr/feat.md`

#### Scenario: A wrapped number read back
- **WHEN** the step numbered a wrapped citation of `feat` in `docs/x.md` and in the change's own `design.md`, and the base then numbered another record `0027`
- **THEN** the step's commit stales neither the evidence nor the plan approval, the train's line rule accepts it, and the next run gives both back and writes `0028`, the break kept
