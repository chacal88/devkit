<!-- devkit-stage specs result=passed attempt=1 commit=466782280719d598f42f1cac7b7905b5fb8e5f3a -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The run's session orders each item once, when it is ready
The session the run was typed in SHALL record an item's order in the run file and then send the
item's session one message, by itself, only when the item is ready: it has a session, its `after:`
items are archived, a place is free, the machine's load is below its limit or the owner said to
start anyway, the run is not stopping, and no train is ready to depart. An item SHALL be ordered at
most once, except that an order no session took up SHALL be given again after 30 minutes.

#### Scenario: A ready item
- **WHEN** `a` has a session, no `after:`, one place is free and the load is below the limit
- **THEN** the run file records `a`'s order and one message is sent to `a`'s session

#### Scenario: A dependency not archived
- **WHEN** `b (after: a)` has a session and `a` is not archived
- **THEN** no order is recorded for `b` and no message is sent

#### Scenario: No place free
- **WHEN** the run has one place and `a`'s order is recorded and not yet taken up
- **THEN** `c` gets no order

#### Scenario: The machine loaded
- **WHEN** `a` is ready but the load is above the limit and the owner did not say to start anyway
- **THEN** `a` gets no order, and the run's session says that `a` is ready and held by the machine's load, with the load and the limit, and that it starts once the session looks again with the load below the limit; the line does not offer to start anyway

#### Scenario: The machine no longer loaded
- **WHEN** the load is below the limit and `a` is ready
- **THEN** `a` gets its order and no line about the load is said

#### Scenario: A loaded item that waits for its dependency
- **WHEN** the load is above the limit and the only item without an order is `b (after: a)` with `a` not archived
- **THEN** `b` gets no order and no line about the load is said

#### Scenario: The train first
- **WHEN** a change has boarded, no train runs, and `a` is otherwise ready
- **THEN** the run's session claims the train and records no order in that call

#### Scenario: Ordered once
- **WHEN** `a`'s order was recorded less than 30 minutes ago and the run's session runs its call again
- **THEN** no second order is recorded for `a`

#### Scenario: An item without a session
- **WHEN** `b` is ready but the host refused its session
- **THEN** no order is recorded for `b`
