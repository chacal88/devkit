<!-- devkit-stage specs result=passed attempt=2 commit=e6493c377736bbabae7fc4936bfe0cd178b403bd -->
# Spec Delta

## REMOVED Requirements

### Requirement: A lock never traps
**Reason**: its scenario "The entry cannot read" names the `devkit-session` skill, which no pack ships
since the session per change of a roadmap run was removed (ADR 0044); OpenSpec cannot drop a scenario
under MODIFIED, so the requirement is replaced by "A lock never traps a session" below.
**Migration**: none; the four other scenarios are kept word for word under the new header, and "A
skill call" still says that no lock decides a skill call.

## ADDED Requirements

### Requirement: A lock never traps a session
Every lock of this capability SHALL allow the action when it cannot read the session's record, the
checkers, git or GitHub, in a project that has not opted in to devkit, and when the session was
started with `DEVKIT_BYPASS=1`.

#### Scenario: An error while deciding
- **WHEN** the checker fails or the session's record cannot be read while a lock decides
- **THEN** the action is allowed

#### Scenario: A project that has not opted in
- **WHEN** the project's schema is not `devkit` or `devkit-lite`
- **THEN** no lock of this capability refuses anything

#### Scenario: Bypass
- **WHEN** the session was started with `DEVKIT_BYPASS=1`
- **THEN** no lock of this capability refuses anything

#### Scenario: A skill call
- **WHEN** any session calls any skill
- **THEN** no lock of this capability refuses the call
