<!-- devkit-stage specs result=passed attempt=1 commit=0a4efc431a1b3e9bce2a6f0700066160d8eea8b0 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The panels show no time a command does not give
No panel SHALL show a time of day or a duration other than the footer's "updated ... ago, next in ..."
and how long a change has been in its state, which the state command gives as `since`.

#### Scenario: A running change
- **WHEN** a change has run its stage for hours and its state gives `since` `null`
- **THEN** its line, its panel and its detail carry no time

#### Scenario: The screens with no time
- **WHEN** a change's state gives a `since`
- **THEN** the roadmap panel's Now box, the band, the stage detail and the change panel's stage rows carry no time

## ADDED Requirements

### Requirement: A line under In progress and the Now box show how long the change has been in its state
A line under In progress of a change on this clone whose state was read, and the change panel's Now
box, SHALL show how long ago the state's `since` was by the pane's own clock: `agora` (`now`) under one
minute, then whole minutes, hours or days (`12 min`, `5 h`, `2 d`), in the pack's language. A `since`
that is `null` or cannot be read SHALL draw no time.

#### Scenario: The cards of the approved mock
- **WHEN** at the pane's clock the board holds `coordination-panels` running whose `since` is 30 seconds old, `compozy-driver-gaps` running at 12 minutes and `helper-conductor` waiting for the owner at 5 hours
- **THEN** their lines end with ` · agora`, ` · 12 min` and ` · 5 h`, the first two in the body ink and the third in the accent colour

#### Scenario: No time known
- **WHEN** a line's state gives `since` `null`, the line is open on another machine, or its state was never read
- **THEN** the line draws no time and reads as it did before this requirement

#### Scenario: The Now box of the change panel
- **WHEN** the change panel shows a change running whose `since` is 12 minutes old, then one waiting for the owner at 5 hours, then one with `since` `null`
- **THEN** the Now box draws `12 min` left of the `Claude age` pill, then `5 h` left of the `você age` pill, then no time

#### Scenario: The units
- **WHEN** a `since` is 59 seconds, 60 seconds, 59 minutes, 60 minutes, 23 hours and 59 minutes, 24 hours, or 48 hours old, or a few milliseconds after the pane's clock
- **THEN** the time reads `agora`, `1 min`, `59 min`, `1 h`, `23 h`, `1 d`, `2 d`, and `agora`

#### Scenario: English
- **WHEN** the pack's `language` is `en`
- **THEN** the same times read `now`, `12 min`, `5 h` and `2 d`
