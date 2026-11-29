<!-- devkit-stage specs result=passed attempt=1 commit=00482f8ce9c65560be890373f2dac9336e19d93d -->
# Spec Delta

## MODIFIED Requirements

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
