<!-- devkit-stage specs result=passed attempt=3 commit=9e83114eef40ee754282b8e985dfe999642f27d8 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The state's title keeps its form
`state.title`, the board, the state command, the status line and the panels SHALL keep the state's own title: the stage icon and the id, the state icon first while the change is stopped, 📦 once archived. The session's title SHALL NOT replace it in any of them. The roadmap panel SHALL label a line by its short title, or by its id, and not by the state's title.

#### Scenario: The state's title beside the session's
- **WHEN** `next` runs on a change waiting for its plan approval
- **THEN** its `state.title` is `🙋 📝 <id>` and its `sessionTitle` is `🙋 <machine> · plan · <id>`

#### Scenario: An archived change
- **WHEN** `next` runs on an archived change
- **THEN** its `state.title` is `📦 <id>`

#### Scenario: A line of the roadmap panel
- **WHEN** the roadmap panel draws an open line titled `Live proof: a second run`
- **THEN** its label is that title, and the change's `state.title` is what it was
