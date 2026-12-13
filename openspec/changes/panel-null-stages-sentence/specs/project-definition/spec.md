<!-- devkit-stage specs result=passed attempt=1 commit=97f9470dc213b9d589d5a6c9f27467c23fb589a0 -->
# Spec Delta

## ADDED Requirements

### Requirement: The slice archive is refused while the stage check cannot read the slice's stages
Before any folder moves, `project-loop.mjs archive <slice>` SHALL refuse a slice whose stage check reads it as
begun under the previous script or ends `marker-missing`: it SHALL exit 2 with the result `archive-refused` and
a reply in the person's language that gives the checker's reason, and the slice's folder SHALL stay active.

#### Scenario: A slice whose first stage file lost its marker
- **WHEN** the slice `billing` records its flow version, every stage up to the review is settled, its `business.md` has lost its first line, the devkit-stage comment, and `project-loop.mjs archive billing` runs
- **THEN** it exits 2 with the result `archive-refused` and a reply that names `openspec/changes/billing/business.md` and the line to restore, `openspec/changes/billing/` stays, and nothing is added under `openspec/changes/archive/`

#### Scenario: A slice begun under the previous script
- **WHEN** the slice `billing` records no flow version, its `business.md` has no stage header, and `project-loop.mjs archive billing` runs
- **THEN** it exits 2 with the result `archive-refused` and a reply that says the slice began under the previous script, `openspec/changes/billing/` stays, and nothing is added under `openspec/changes/archive/`
