<!-- devkit-stage specs result=passed attempt=1 commit=dcb98de3c0b098994f077ed8b7eda21e2a19608d -->
# Spec Delta

## ADDED Requirements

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
