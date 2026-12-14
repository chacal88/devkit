<!-- devkit-stage specs result=passed attempt=1 commit=27e7bb829b9071c0cab772ee9c7b02ee05008674 -->
# Spec Delta

## ADDED Requirements

### Requirement: A session sets its title before it carries out the action
The `devkit` skill SHALL tell a session that sets its own title to set it before it carries out the
action that carries the title, so that the session shows the new stage while a long action, such as an
`agent` action's stage agent, runs.

#### Scenario: The loop part
- **WHEN** the skill's `## Loop` part is read
- **THEN** it says that the session's own title is set before the action that carries it is carried out
