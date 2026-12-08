# compozy-kit-setup Specification

## Purpose
Says how the kit installer of devkit-compozy, which `/devkit setup` runs, installs the CompozyOS kit's
files into a project and installs them again on a later run without losing a project's own edits,
and what the kit tells an unattended run about the grill.

## Requirements

### Requirement: The kit records what it installed
Every run of the kit installer devkit-compozy ships (`install-kit.mjs`, run by `/devkit setup`)
SHALL record, for each kit file it writes under `.compozy/`, a digest of the bytes written and the
inputs it filled them with, so that a later run can tell a file the project edited from one it did
not.

#### Scenario: A first install
- **WHEN** the kit installer runs in a project with no `.compozy/`
- **THEN** it writes `config.toml`, `README.md`, one `agents/<role>/AGENT.md` for every role the kit ships an agent for, `loops/devkit-change/loop.yaml`, `loops/devkit-review/loop.yaml`, `loops/devkit-roadmap/loop.yaml`, `loops/devkit-train/loop.yaml` and `bin/devkit-kit`, and records a digest for each with the inputs used

#### Scenario: A re-run over a kit with three loops
- **WHEN** the kit installer runs again in a project whose `.compozy/` holds the three loops of the earlier kit, as installed
- **THEN** it writes `loops/devkit-train/loop.yaml`, updates the files the project did not edit, and records a digest for each

### Requirement: A re-run updates the files the project did not edit
On a re-run, a kit file whose bytes still match the recorded digest SHALL be replaced by the
current template, filled with the recorded inputs, without a question. A kit file whose bytes
already equal that rendering SHALL be reported `same`, SHALL NOT be written, and SHALL have its
digest recorded.

#### Scenario: An unedited file with a newer template
- **WHEN** the kit's `README.md` template changed and the project's `.compozy/README.md` matches its recorded digest
- **THEN** the re-run writes the new `README.md` and records its new digest

#### Scenario: A file already equal to its rendering
- **WHEN** the project's `.compozy/config.toml` already equals the current template filled with the recorded inputs and the kit installer runs again
- **THEN** the re-run reports it `same`, does not write it, and records its digest in the manifest

### Requirement: A re-run never replaces an edited file without the owner's yes
On a re-run, a kit file that differs from its recorded digest, or has none, and differs from the
current template SHALL be left in place; the run SHALL show its difference from the current
template and write it only when the owner accepts that file.

#### Scenario: An edited loop
- **WHEN** the project edited `.compozy/loops/devkit-change/loop.yaml` after the install and the kit installer runs again
- **THEN** the file is left as the project edited it, its difference from the current template is shown, and the other unedited files are updated

#### Scenario: The owner accepts the difference
- **WHEN** the owner answers yes for `loop.yaml` and the run is repeated with that file accepted
- **THEN** `loop.yaml` is replaced by the current template and its digest recorded

#### Scenario: An install from before the record existed
- **WHEN** `.compozy/` has no record of digests and its `config.toml` differs from the current template
- **THEN** `config.toml` is treated as edited: shown, and left in place until the owner accepts it

### Requirement: A re-run removes the retired files the project did not edit
On a re-run, each file of the old kit (`agents/tech-lead/AGENT.md`, `agents/dev/AGENT.md`,
`agents/qa/AGENT.md`, `agents/design/AGENT.md` and `loops/openspec-change/loop.yaml`) whose bytes
match its recorded digest SHALL be deleted, with its folder when the folder is left empty, and
reported as removed.

#### Scenario: The old kit untouched
- **WHEN** the kit installer runs over a project that has the old kit as it installed it
- **THEN** the four old agents and the old loop are deleted and reported, and the new agents and loops are written

### Requirement: A retired file the project edited stays and is named
On a re-run, a retired file that differs from its recorded digest, or has none, SHALL be left in
place and named in the run's output for the owner to decide; it SHALL be deleted only when the owner
accepts that file.

#### Scenario: A hand-edited old agent
- **WHEN** the project edited `.compozy/agents/qa/AGENT.md` and the kit installer runs again
- **THEN** that file stays, the output names it as edited and kept, and the other retired files are deleted

#### Scenario: The owner accepts the removal
- **WHEN** the owner answers yes for that file and the run is repeated with it accepted
- **THEN** the file is deleted and reported as removed

### Requirement: Inputs the kit no longer uses are dropped
A re-run SHALL drop each recorded input the current kit no longer has a placeholder for, name it in
the output, and SHALL NOT fail because of it; an input given on the command line that the kit does
not have SHALL still be a usage error.

#### Scenario: The old planner input
- **WHEN** the record holds `__PLANNER__` from the old kit and the kit installer runs again
- **THEN** the run completes, the output names the input as dropped, and the new record does not hold it

### Requirement: The kit's agents are generated from the Claude agents
Every agent the kit ships SHALL be generated from the Claude agent file of the same name, with that
agent's description and instructions, and a check run in CI SHALL fail while a generated agent
differs from what its source generates, or an agent is missing or extra.

#### Scenario: A source line changes
- **WHEN** one line of `plugins/core/agents/spec-reviewer.md` changes and the agents are not generated again
- **THEN** the check fails naming `spec-reviewer`, and passes once the agents are generated again

#### Scenario: One agent per role with an agent file
- **WHEN** the kit's agents are listed
- **THEN** there is exactly one per devkit role that has a Claude agent file, named as the role, and none named `tech-lead`, `dev`, `qa` or `design`

### Requirement: The kit installer ships in devkit-compozy with no setup skill
devkit-compozy SHALL ship the kit installer, the generator of the kit's agents and the templates
outside any skill folder, and SHALL ship no skill that installs the kit. `/devkit setup` SHALL be the
only entry that runs the installer, and SHALL find it in the devkit-compozy installed on the machine.

#### Scenario: The pack's skills
- **WHEN** the skills of devkit-compozy are listed
- **THEN** they are `screen-design` and `screen-demo`, and none installs the kit

#### Scenario: The installer found
- **WHEN** `/devkit setup` installs the kit and two versions of devkit-compozy with the kit installer are installed
- **THEN** the installer of the higher version runs, as the kit's resolver picks its own checkers

#### Scenario: An old devkit-compozy only
- **WHEN** the only installed devkit-compozy keeps its installer inside the removed setup skill
- **THEN** the installer is not found, the reply names `devkit-compozy` and the locations tried, and nothing is written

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

### Requirement: Generating the kit's agents refreshes the installed agents and their digests
When the root holds a readable `.compozy/kit-manifest.json`, generating the kit's agents (the generator
run without its check) SHALL write each installed agent that is absent, unedited since the digest the
manifest records, or already equal to its new template from that template, and SHALL set its digest in
the manifest to the template's. An installed agent the project edited SHALL be left with its digest and
named. Nothing else under `.compozy/` SHALL be written.

#### Scenario: An unedited installed agent after its source changes
- **WHEN** a line is added to `plugins/core/agents/spec-reviewer.md`, `.compozy/agents/spec-reviewer/AGENT.md` still has the digest the manifest records, and the generator runs
- **THEN** the installed copy equals the new template, the manifest records its digest, the run names the copy as refreshed, the check exits 0, and the kit installer reports no agent `edited`

#### Scenario: An installed agent copied by hand with its old digest
- **WHEN** `.compozy/agents/commit-and-pr/AGENT.md` equals its template but the manifest records another digest for it, and the generator runs
- **THEN** the manifest records the template's digest for it and the check exits 0

#### Scenario: A missing installed agent
- **WHEN** the installed folder of `test-runner` is deleted and the generator runs
- **THEN** `.compozy/agents/test-runner/AGENT.md` is written equal to its template, the manifest records its digest, and the check exits 0

#### Scenario: An installed agent the project edited
- **WHEN** `.compozy/agents/spec-reviewer/AGENT.md` holds a line the project added, so it differs from its recorded digest, its source changes, and the generator runs
- **THEN** that file and the manifest keep their bytes, the run names the file and the kit installer, and the kit installer reports it `edited`

#### Scenario: A root the refresh leaves alone
- **WHEN** the generator runs on a root with no `.compozy/`, or with `.compozy/` but no manifest or one that cannot be read
- **THEN** no file under `.compozy/` is created or changed and the run prints only the count of agents written

#### Scenario: Nothing to refresh
- **WHEN** every installed agent already equals its template and has that template's digest, and the generator runs
- **THEN** the manifest is not rewritten and the run prints only the count of agents written

#### Scenario: The check still only reads
- **WHEN** a source agent changes and the generator runs with its check
- **THEN** the check exits 1 and no file under `.compozy/` or the templates changes
