<!-- devkit-stage specs result=passed attempt=2 commit=1a05bf19f0743b033183b60925b7e56b049dd5dd -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The slice readout shows the five stages
Unless the stage check cannot read the slice's stages, the readout of a slice SHALL list the five stages, each as passed, not applicable, ready or blocked,
in the person's language, followed by one line on what comes after the roadmap stage when every stage
is settled. When the slice's metadata names the machine that claimed it, the readout SHALL show that
machine on the line after its title; when it names none, the readout SHALL have no such line.

#### Scenario: A slice in its architecture stage
- **WHEN** the business stage passed, the domain model stage does not apply, and the architecture stage has no record
- **THEN** the readout shows business passed, domain model not applicable, architecture ready, implementation plan and roadmap blocked

#### Scenario: Every stage settled
- **WHEN** the five stages passed or do not apply and the ADR review is pending
- **THEN** the readout shows the five stages and one line saying the ADR review comes next

#### Scenario: A claimed slice
- **WHEN** the slice `billing` was opened on the machine `avel` in a repository with an `origin` remote
- **THEN** the line after the readout's title names `avel`, in the person's language, and the stage lines follow it unchanged

#### Scenario: A slice with no claim
- **WHEN** the slice's metadata names no machine, or names one that is not 1 to 64 letters, digits, dots, underscores or dashes starting with a letter or a digit
- **THEN** the readout has no machine line and is otherwise the same

### Requirement: The slice archive is refused while the stage check cannot read the slice's stages
Before any folder moves, `project-loop.mjs archive <slice>` SHALL refuse a slice whose stage check reads it as
begun under the previous script or ends `marker-missing`: it SHALL exit 2 with the result `archive-refused` and
the reply `project-loop.mjs next` gives that slice, in the person's language, which names the stage file whose
first line is missing and `/devkit project <slice>`, and the slice's folder SHALL stay active.

#### Scenario: A slice whose first stage file lost its marker
- **WHEN** the slice `billing` records its flow version, every stage up to the review is settled, its `business.md` has lost its first line, the devkit-stage comment, and `project-loop.mjs archive billing` runs
- **THEN** it exits 2 with the result `archive-refused` and a reply that names `openspec/changes/billing/business.md`, the line to restore and `/devkit project billing`, and not `/ship-change`; `openspec/changes/billing/` stays, and nothing is added under `openspec/changes/archive/`

#### Scenario: A slice begun under the previous script
- **WHEN** the slice `billing` records no flow version, its `business.md` has no stage header, and `project-loop.mjs archive billing` runs
- **THEN** it exits 2 with the result `archive-refused` and the same reply, naming `openspec/changes/billing/business.md`, the line to restore and `/devkit project billing`, and not `/ship-change`; `openspec/changes/billing/` stays, and nothing is added under `openspec/changes/archive/`

## ADDED Requirements

### Requirement: The slice readout names the file to restore when the stage check cannot read the slice's stages
When the stage check of an active slice ends `marker-missing` or reads the slice as begun under the previous
script, `project-loop.mjs status <slice>` SHALL exit 0 and print the slice's title, its machine line as the
readout gives it, and one line in the person's language that names the stage file whose first line is missing,
says to restore that line from the last commit of the file that has it and then to type
`/devkit project <slice>`. It SHALL print no stage line.

#### Scenario: A slice whose first stage file lost its marker
- **WHEN** the slice `billing` records its flow version, was opened on this machine, its `business.md` has lost its first line, the devkit-stage comment, and `project-loop.mjs status billing` runs
- **THEN** it exits 0 and prints three lines: the title, the machine line, and the line that names `openspec/changes/billing/business.md`, the line to restore and `/devkit project billing`

#### Scenario: A slice read as begun under the previous script
- **WHEN** the slice `billing` records no flow version and its `business.md`, the first file of the earliest stage that has files, has no stage header
- **THEN** the readout is the same three lines, naming `openspec/changes/billing/business.md`

#### Scenario: An unreadable slice with no claim
- **WHEN** the same slice's metadata names no machine
- **THEN** the readout is the title and the line that names the file, and nothing else

### Requirement: The project command stops a slice whose stages cannot be read with the file to restore
When the stage check of an active slice ends `marker-missing` or reads the slice as begun under the previous
script, `project-loop.mjs next --slice <slice>` and `wait --slice <slice>` SHALL end the run blocked with exit
code 2 and a reply in the person's language that names the stage file whose first line is missing, says to
restore that line from the last commit of the file that has it and then to type `/devkit project <slice>`, and
names neither `/ship-change` nor a git command.

#### Scenario: A slice whose first stage file lost its marker
- **WHEN** the slice `billing` records its flow version, its `business.md` has lost its first line, and `project-loop.mjs next --slice billing` runs
- **THEN** it exits 2 with a blocked end at the business stage whose reply names `openspec/changes/billing/business.md` and `/devkit project billing`, and not `/ship-change`

#### Scenario: A slice read as begun under the previous script
- **WHEN** the slice `billing` records no flow version, its `business.md` has no stage header, and `project-loop.mjs next --slice billing` runs
- **THEN** it ends the same way, naming `openspec/changes/billing/business.md`, and it neither fails nor answers that the next step is unknown

#### Scenario: The wait follows the end
- **WHEN** `project-loop.mjs wait --slice billing` runs on either slice
- **THEN** it returns the same blocked end with exit code 2 without waiting
