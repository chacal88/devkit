<!-- devkit-stage specs result=passed attempt=1 commit=6c41380032e20b020346f02e35adf19d3aef3706 -->
# Spec Delta

## ADDED Requirements

### Requirement: A test pinning only an unnumbered ADR's slug citation fails on its branch
For each unnumbered ADR in the project's ADR folders, a suite test SHALL fail when a test file holds the record's bracketed slug, holds no numbered form of it, and names the path of a real document that cites the record in the slug form and that the delivery's citation rewrite reaches. The failure SHALL name the test file, the slug and the document. A tree with no unnumbered ADR SHALL pass.

#### Scenario: A test holds only the slug form of a document's citation
- **WHEN** `docs/adr/<slug>.md` is unnumbered, `docs/<page>.md` holds `ADR [<slug>]`, and a test file names `docs/<page>.md` and holds `[<slug>]` with no numbered form
- **THEN** the suite test fails with a line naming that test file, `<slug>` and `docs/<page>.md`

#### Scenario: A test holds both forms
- **WHEN** the same test file also calls the citation rewrite on the document's text, or its pattern holds a four-digit alternative beside the slug
- **THEN** the test file is not listed and the suite test passes

#### Scenario: A test holds only a numbered citation
- **WHEN** a test file names the citing document and holds `ADR <NNNN>` but not the bracketed slug
- **THEN** the test file is not listed

#### Scenario: A fixture writer that reads no real citing document
- **WHEN** a test file holds `ADR [<slug>]` only as text it writes into a fixture repository and names no file of the tree that cites the record
- **THEN** the test file is not listed

#### Scenario: No unnumbered ADR in the tree
- **WHEN** every record of the ADR folders is numbered, or the folders are absent
- **THEN** no test file is listed and the suite test passes, as it does on the repository at the change's head
