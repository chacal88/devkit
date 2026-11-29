<!-- devkit-stage specs result=passed attempt=1 commit=3638fbc9f8e22b06e1a2ed0ed8c642ec17813d5e -->
# Spec Delta

## ADDED Requirements

### Requirement: The numbering of a change's own records is no plan edit
The plan digest the owner's approval records and the readiness hash it records SHALL be read with
the numbers of the change's own records masked back to their slugs: each record its `decisions.md`
lists by an unnumbered path whose file the tree holds only under one number. While no such record is
numbered, both SHALL be read from the files' bytes as before.

#### Scenario: A plan the delivery numbered
- **WHEN** a task is ticked, `approval.md` records the plan digest and the readiness hash, and the train's join or `assign-release` renames `docs/adr/feat.md` to `docs/adr/0027-feat.md` and rewrites `ADR [feat]` to `ADR 0027` in the change's `proposal.md`, `design.md` and `readiness.md`
- **THEN** the plan readiness and the approval stay passed, and the owner is not asked again

#### Scenario: A plan edited in the same commit
- **WHEN** the same commit also changes a sentence of `design.md` that is not a citation
- **THEN** the plan readiness is reported stale, as for any plan edit

#### Scenario: An approval recorded before the numbering
- **WHEN** the change's record is not numbered yet
- **THEN** the plan digest and the readiness hash equal those of the files' bytes, so an approval recorded before this rule stays current
