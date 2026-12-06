<!-- devkit-stage specs result=passed attempt=1 commit=8b94aa6e56fab6487d147763a1b9801215c3f9e9 -->
# Spec Delta

## ADDED Requirements

### Requirement: The agents' check holds the installed kit to its manifest and templates
When the repository holds `.compozy/`, the check of the kit's agents SHALL also fail while a file its
`kit-manifest.json` lists is missing or has a digest other than the recorded one, while an installed
agent differs from its template, is missing or has no manifest entry, or while the manifest is missing or
unreadable. It SHALL name each such file, write nothing, and name the kit installer run on the
repository as the repair. A root with no `.compozy/` SHALL NOT fail on this part.

#### Scenario: A stale digest
- **WHEN** `.compozy/agents/commit-and-pr/AGENT.md` equals its template but `kit-manifest.json` records another digest for it
- **THEN** the check exits 1 naming that file, the recorded digest, the file's digest and `node plugins/compozy/kit/scripts/install-kit.mjs .`, and no file changes

#### Scenario: A file the manifest lists is missing
- **WHEN** `.compozy/loops/devkit-train/loop.yaml` is deleted and the manifest still lists it
- **THEN** the check exits 1 naming that file as missing and the installer as the repair

#### Scenario: An installed agent differs from its template
- **WHEN** a line is added to `.compozy/agents/spec-reviewer/AGENT.md` and its recorded digest is set to the new file's
- **THEN** the check exits 1 naming `spec-reviewer`'s installed file as differing from its template, and the installer as the repair

#### Scenario: An installed agent or its entry is missing
- **WHEN** the template of `test-runner` has no installed copy, or the manifest has no entry for `agents/adr-author/AGENT.md`
- **THEN** the check exits 1 naming that file, and the installer as the repair

#### Scenario: The named repair repairs
- **WHEN** the check fails on a stale digest and the kit installer is run on the repository
- **THEN** the check exits 0

#### Scenario: A root with no installed kit
- **WHEN** the check runs on a root that holds the templates and their sources but no `.compozy/`
- **THEN** this part names nothing, the check exits 0 when the templates are up to date, and `.compozy/` is not created

#### Scenario: This repository as merged
- **WHEN** the check runs on this repository
- **THEN** it exits 0, and the templates are still checked against their sources as before
