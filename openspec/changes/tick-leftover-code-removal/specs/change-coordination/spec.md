<!-- devkit-stage specs result=passed attempt=1 commit=f38b1e1377ada5d5ac40b991d81753685a3aa94d -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A change session sets its own title
The `devkit` skill SHALL tell a `/devkit change` session and an item's session, the main session only, to set its title with `mcp__ccd_session_mgmt__set_session_title` and `session_id` `self`, once per title, silently when the tool fails, a `/devkit change` session when a `sessionTitle` or a declared end's `devkit-title:` line differs from its last. The run's session SHALL carry out each `rename` with its `to`. No other part SHALL name the tool.

#### Scenario: The loop part
- **WHEN** the skill's `## Loop` part is read
- **THEN** it says that a `/devkit change` session sets a new `sessionTitle`, or the title of a declared end's `devkit-title:` line, once with that tool and `session_id` `self`, loading it with the ToolSearch query `select:mcp__ccd_session_mgmt__set_session_title`, to say nothing when it does not load, errs or is refused, and that only the main session sets it

#### Scenario: The run's session
- **WHEN** the skill's step for the actions `conduct` prints is read
- **THEN** it says to carry out a `rename` action with that tool, the action's `to` as `session_id` and its title exactly, once, saying nothing when it fails

#### Scenario: No other session
- **WHEN** the skill's drive, train, CompozyOS and project parts are read
- **THEN** none of them names `set_session_title`

### Requirement: Only a change's own sessions set their title
The skill's rule for a session's own title SHALL name only a `/devkit change` session and an item's session: the run's session, the train's session and a CompozyOS run SHALL NOT set their own title, whatever an action they read carries.

#### Scenario: The sessions the rule names
- **WHEN** the skill's `## Loop` part is read
- **THEN** its title rule names a `/devkit change` session and an item's session, and says that the run's session, the train's session and a CompozyOS run never set their own title, whatever an action they read carries

#### Scenario: The run's session reads a change's action
- **WHEN** the run's session runs `change-loop.mjs next --change <id>` to record an owner's gate, and the action carries a `sessionTitle`
- **THEN** by the skill's rule it does not set its own title
