<!-- devkit-stage specs result=passed attempt=1 commit=f38b1e1377ada5d5ac40b991d81753685a3aa94d -->
# Spec Delta

## ADDED Requirements

### Requirement: The 1M variant is an explicit opt-in on every stage agent
A `models:` value of `opus[1m]` or `sonnet[1m]` SHALL be accepted and carried by the loop's actions
exactly as written. The suffix SHALL reach only the retry's mapping on the action; a roadmap run's
stage agents and every other stage subagent SHALL run on the plain family, since the session drops
the suffix on the call that starts them.

#### Scenario: A 1M variant for one stage
- **WHEN** the project's `models:` holds `implementation: sonnet[1m]`
- **THEN** the implementation's hand-offs carry the model `sonnet[1m]`

#### Scenario: A 1M variant on a stage subagent
- **WHEN** the implementation's hand-off carries `sonnet[1m]` and the `devkit` skill's Loop is followed
- **THEN** the Agent call's `model` is `sonnet`, and the documents say the opt-in never reaches a stage subagent

#### Scenario: A 1M variant on a roadmap item's stage agent
- **WHEN** the project's `models:` holds `implementation: sonnet[1m]` and a roadmap item's session hands a claimed change's implementation
- **THEN** the implementation agent's Agent call's `model` is `sonnet`

## REMOVED Requirements

### Requirement: The 1M variant is an explicit opt-in
**Reason**: Its scenario "A 1M variant on a roadmap tick's stage agent" names a tick's session, which no longer
exists.
**Migration**: "The 1M variant is an explicit opt-in on every stage agent", whose scenario names a roadmap item's
session.
