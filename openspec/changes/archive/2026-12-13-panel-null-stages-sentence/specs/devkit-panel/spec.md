<!-- devkit-stage specs result=passed attempt=1 commit=97f9470dc213b9d589d5a6c9f27467c23fb589a0 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The change panel shows the change and its stages
The change panel SHALL show the change's id, the summary line of its proposal, the repository and
branch, the driver and the ship mode, a Now box with who acts, one row per stage of the state's
`stages` marked ✓ passed, – not applicable, ● current or ○ other, "N of M" counted as on the roadmap
panel, the agents the flow names per stage with that stage's state, the documents present (each a press that opens its text) and "›
Roadmap" with the archived and total counts of every roadmap.

#### Scenario: The stage rows
- **WHEN** the state lists 15 stages with `implementation` current and the stage results of the same state entry say `mockup` does not apply
- **THEN** 15 rows are drawn, `mockup` with –, `implementation` with ● and its phase and tasks, the later rows with ○, and "10 of 15" equals the count on the change's roadmap line

#### Scenario: A stage the state does not list
- **WHEN** a stage result names `unit-tests` and the state's `stages` do not
- **THEN** no row is drawn for `unit-tests`

#### Scenario: A change whose folder is on a branch with another name
- **WHEN** the state gives the change no `stages`, its state is not `archived`, its branch is not `chore/archive-<id>`, and its reason code is `wrong-branch`
- **THEN** the change panel and the stage detail draw one line, "This change's stages cannot be read: its folder is on a branch with another name." (in Portuguese `As etapas desta change não podem ser lidas: a pasta dela está num branch com outro nome.`), and no "N of M"

#### Scenario: A change begun under the previous script
- **WHEN** the state gives the change no `stages`, its state is not `archived`, its branch is not `chore/archive-<id>`, and its reason code is `previous-script`
- **THEN** the change panel and the stage detail draw one line, "This change's stages cannot be read: it began under the previous script." (in Portuguese `As etapas desta change não podem ser lidas: ela começou no roteiro anterior.`), and no "N of M"

#### Scenario: A change whose stage file lost its marker
- **WHEN** the state gives the change no `stages`, its state is not `archived`, its branch is not `chore/archive-<id>`, and its reason code is `marker-missing`
- **THEN** the change panel and the stage detail draw one line, "This change's stages cannot be read: one of its files lost its first line, the devkit-stage comment." (in Portuguese `As etapas desta change não podem ser lidas: um arquivo dela perdeu a primeira linha, o comentário devkit-stage.`), and no "N of M"

#### Scenario: An archived change
- **WHEN** the state names a worktree for the change, gives it no `stages`, and its state is `archived` or its branch is `chore/archive-<id>` with `<id>` the change's own id, whatever its reason code (a state that names no worktree, such as an archived entry, keeps drawing the line saying the change could not be read)
- **THEN** the change panel and the stage detail draw one line, "This change's stages cannot be read: it is archived." (in Portuguese `As etapas desta change não podem ser lidas: ela está arquivada.`), and no "N of M"

#### Scenario: A change whose stages cannot be read
- **WHEN** the state gives the change no `stages`, its state is not `archived`, its branch is not `chore/archive-<id>`, and its reason code is any other (a wait, a hold, a declared end, `ready`, an empty code), or the state lists stages and its current stage is not among them
- **THEN** the change panel (for no `stages`) and the stage detail draw one line, "This change's stages cannot be read." (in Portuguese `As etapas desta change não podem ser lidas.`), never the sentence of a branch with another name, and the change panel draws no "N of M"

#### Scenario: The agents
- **WHEN** five agents delivered stages before the current one
- **THEN** the three newest are listed with their state and the others fold into "2 that already delivered" (in Portuguese "2 que já entregaram", and "1 que já entregou" for one); the owner is never listed as an agent

#### Scenario: A state with no stage results
- **WHEN** the shown change's state entry lists 15 stages with `implementation` current and carries no `stageResults` key, as an older devkit-openspec prints it
- **THEN** 15 rows are drawn by position (done before the current stage, ● at it, ○ after it) with no stage result, no agent and no document is listed, no error line is drawn, and no `flow-check.mjs` runs
