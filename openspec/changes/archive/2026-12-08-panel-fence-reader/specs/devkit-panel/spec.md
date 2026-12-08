<!-- devkit-stage specs result=passed attempt=1 commit=98fbceb210ed99f20e1760ea829821207a300b92 -->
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
- **THEN** the quoted lines count as no task and no phase, and the panel's counts equal those of the delivery checker on the same file, read as CommonMark reads a fence at the top level of the text: a fence opens on a line of 0 to 3 spaces followed by three or more backticks or tildes, except that a backtick opening whose info string holds a backtick opens nothing; it closes on a line of 0 to 3 spaces, a run of its character at least as long, and nothing after it but spaces or tabs, so a closing line with text after the run closes nothing; a fence that never closes runs to the end of the file, so no line after its opening counts as a task or a phase

#### Scenario: An empty tasks file
- **WHEN** the current stage is the implementation and `tasks.md` is empty
- **THEN** the detail shows the stage's place, title, who is in it and its file, and no phase, gate or open-task section

#### Scenario: Esc
- **WHEN** the person presses Esc in the stage detail
- **THEN** the detail closes and the main pane stays as it was
