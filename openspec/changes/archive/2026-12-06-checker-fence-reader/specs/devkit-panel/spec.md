<!-- devkit-stage specs result=passed attempt=1 commit=499c8ab2f0ba32ba7a1af7fc25d37eda250b489f -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The stage detail shows the current stage
A press on the current stage row SHALL open the stage detail in a second pane that Esc closes: the
stage's place among the state's stages, its title, and for the implementation stage its phases with
tasks done out of total and a bar, who is in the stage with its skills, the current phase's gate
command, its open tasks and the stage's file (a press that opens its text in the second pane).

#### Scenario: The implementation stage
- **WHEN** the current stage is the eleventh of 15 and `tasks.md` holds 5 phases with 21 of 23 tasks done
- **THEN** the detail reads "Stage 11 of 15", "Phase 5 of 5 · 21 of 23 tasks", a bar at 91%, the phases with their counts, the gate command of phase 5, the open tasks of phase 5 and `Tasks`, a press that opens `tasks.md`'s text in the second pane

#### Scenario: Tasks inside a fenced block
- **WHEN** `tasks.md` quotes a checkbox line and a `## N.` heading inside a fenced block, and another fence never closes
- **THEN** the quoted lines count as no task and no phase, the lines after the unclosed fence are read, and the counts equal those of the delivery checker on the same file, except that until the roadmap line `panel-fence-reader` lands the panel keeps the previous reading of an unclosed fence (no fence) and of the CommonMark corners that `fencedLines` of `deliver-check.mjs` now follows, so its counts may differ from the checker's on those inputs

#### Scenario: An empty tasks file
- **WHEN** the current stage is the implementation and `tasks.md` is empty
- **THEN** the detail shows the stage's place, title, who is in it and its file, and no phase, gate or open-task section

#### Scenario: Esc
- **WHEN** the person presses Esc in the stage detail
- **THEN** the detail closes and the main pane stays as it was
