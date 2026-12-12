<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: The setup lists the changes under way and asks once before it replaces the schemas
Before `install-schemas.sh` replaces a project's schemas, `/devkit setup` SHALL list each change
under way in the main checkout and its worktrees, with its script and what the upgrade changes for
it, and SHALL ask the owner once before replacing them.

#### Scenario: Three changes under way
- **WHEN** the project has a full-script change with a ticked task, a full-script change with an approved readiness and no ticked task, and a short-script change, all under way
- **THEN** the listing names each with its script and says, respectively, that it continues where it was with no approval asked, that it asks the owner's approval once before its implementation, and that it continues where it was without going back to the grill

### Requirement: A slice under way is listed as continuing on the new project script
A slice under way on `devkit-project` SHALL be listed as continuing on the new project script with
its files kept. Nothing SHALL be written for it.

#### Scenario: A slice under way
- **WHEN** a slice on `devkit-project` is under way and the owner answers yes to the listing
- **THEN** the listing names it as continuing on the new project script with its stage records and documents kept, and no file is written for it

### Requirement: A change under way on another schema is listed as untouched by the upgrade
A change under way on a schema other than `devkit`, `devkit-lite` or `devkit-project` SHALL be
listed as untouched by the upgrade. Nothing SHALL be written for it.

#### Scenario: A change on another schema
- **WHEN** a change on a schema that is neither `devkit`, `devkit-lite` nor `devkit-project` is under way and the owner answers yes to the listing
- **THEN** the listing names it as untouched by the upgrade, and no `approval.md` or other file is written for it

### Requirement: The setup proposes the test commands and writes only the confirmed values
When `/devkit setup` installs or upgrades the flow, it SHALL propose, from the repository, the
values of `devkit.tests.unit`, `devkit.tests.coverage.command` and `devkit.tests.e2e`, ask the owner
for `devkit.tests.coverage.target`, write only the values the owner confirmed into the `devkit:`
block of `openspec/config.yaml`, and keep any value the block already holds.

#### Scenario: A project with a unit suite and no E2E
- **WHEN** the setup runs in a project whose `package.json` has a `test` script and no E2E tool, and the owner confirms `npm test` and gives no target
- **THEN** the block gains `tests:` with `unit: "npm test"` only, and the E2E and unit stages of a change follow that block

#### Scenario: An upgrade keeps what the project set
- **WHEN** the setup runs again in a project whose block already holds `tests.unit` and `tests.coverage.target: 85`
- **THEN** both values are kept as they are and no question is asked about them

### Requirement: A starting configuration from the template shows the test keys as an example
A starting `openspec/config.yaml` the setup writes from its template SHALL show the four keys of
`devkit.tests` as a commented example; one that `openspec init` wrote earlier in the same setup gets
none.

#### Scenario: The starting configuration
- **WHEN** no `openspec/config.yaml` exists when the setup writes the block (no `openspec/config.yaml` was in the project and no `openspec init` of the same setup wrote one), and the setup writes the file from its template
- **THEN** the file shows `unit`, `coverage.command`, `coverage.target` and `e2e` under `devkit.tests` as commented lines, with one line saying that a stage whose command is absent does not run

## REMOVED Requirements

### Requirement: The changes under way are listed before the schemas are replaced
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The setup lists the changes under way and asks once before it replaces the schemas", "A slice under way is listed as continuing on the new project script", "A change under way on another schema is listed as untouched by the upgrade"; every scenario of this requirement is under exactly one of them, unchanged.

### Requirement: The setup asks for the project's test commands
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The setup proposes the test commands and writes only the confirmed values", "A starting configuration from the template shows the test keys as an example"; every scenario of this requirement is under exactly one of them, unchanged.
