<!-- devkit-stage specs result=passed attempt=1 commit=e143d53b0b37d14975aad1bbaf699cfe8bd6ee72 -->
# Spec Delta

## ADDED Requirements

### Requirement: A firing in another folder is refused naming both folders
A tick's firing whose root chose devkit SHALL be blocked before the model when its session runs
outside that project, with a one-line reason naming the session's folder and the root and saying to
type `/devkit roadmap` in a session of that project, and logged with the reason `folder-mismatch`. A
root that did not choose devkit SHALL get no output. This rule takes precedence, for such a firing,
over the last sentence of "An empty tick is refused before the model".

#### Scenario: Fired in another project's folder
- **WHEN** the project's task fires in a session whose folder is inside another project, whatever that project's own choice of devkit
- **THEN** the hook prints `{"decision":"block"}` with a one-line reason naming the session's folder, the project's root and `/devkit roadmap` and saying to delete the task in the app, and no model call is made, even while an item of the run is ready

#### Scenario: Fired in a folder in no project
- **WHEN** the project's task fires in a session whose folder has no `openspec/changes` folder at or above it
- **THEN** the hook prints the same block, naming that folder as the folder it fired in

#### Scenario: The envelope and the bare prompt
- **WHEN** the same firing arrives in the scheduler's envelope and as the bare stored prompt, in the same folder outside the project
- **THEN** the hook prints the same block for both

#### Scenario: A root that did not choose devkit
- **WHEN** a firing's prompt names a root whose `openspec/config.yaml` selects no devkit schema, or that has none, and it fires in that root, in another project's folder, or in a folder in no project
- **THEN** the hook prints nothing and logs nothing

#### Scenario: The block is logged
- **WHEN** the hook's decisions are logged and a firing is refused because it runs outside its project
- **THEN** the log gets one line with the decision `block` and the reason `folder-mismatch`

#### Scenario: The project's own folder and an unread task id
- **WHEN** the project's task fires in the project's own folder or a folder inside it, or a task whose name is no task id of the project fires with its line naming the project
- **THEN** the hook answers as before this requirement: the tick's note or its block when the task is the project's, and for the unread name the block with the reason `task-id-unread` in the project's folder and no output elsewhere
