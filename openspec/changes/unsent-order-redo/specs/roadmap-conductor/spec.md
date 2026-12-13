<!-- devkit-stage specs result=passed attempt=1 commit=b2483400ba677eb8d80f29c59cb2712f7cd07ffd -->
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
- **THEN** `a` gets no order, and the run's session says that `a` is ready and held by the machine's load, with the load and the limit, and that the owner may say to start anyway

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

## ADDED Requirements

### Requirement: An order no session took up is given again after 30 minutes
When an item's recorded order went to its current session, no session took it up, and it was
recorded 30 minutes ago or more or its time cannot be read, the run session's next call SHALL give
the same order again, with the same message, and record its time, but only while the item is ready
as for a first order; its own order SHALL take no place from it. It is the same order: the run file
SHALL keep one record for the item. Nothing SHALL give an order on a timer.

#### Scenario: The order again after 30 minutes
- **WHEN** `a`'s order to its session was recorded 30 minutes ago or more, no session took it up, `a` is otherwise ready, and the run's session runs its call
- **THEN** `a`'s session gets the order's message again, the run file records the time of this order, and a call within the next 30 minutes sends none

#### Scenario: No order again under 30 minutes
- **WHEN** `a`'s order was recorded less than 30 minutes ago and no session took it up
- **THEN** the run's session's call sends `a`'s session nothing, and `a`'s recorded order is unchanged

#### Scenario: An order whose time cannot be read
- **WHEN** the time recorded for `a`'s order does not parse as a time, no session took it up, and `a` is otherwise ready
- **THEN** `a`'s session gets the order again

#### Scenario: An order taken up
- **WHEN** `a`'s session took up its order and the order was recorded 90 minutes ago
- **THEN** no order is given to `a` again

#### Scenario: An order to an earlier session
- **WHEN** `a`'s order, recorded 90 minutes ago, went to a session the run has since replaced, and no session took it up
- **THEN** no order is given to `a` again, and `a`'s current session gets a wake-up as before

#### Scenario: Its own order takes no place
- **WHEN** the run has one place and `a`'s order, recorded 40 minutes ago, is the only order no session took up
- **THEN** `a` gets its order again

#### Scenario: Another order holds the place
- **WHEN** the run has one place, `b`'s order was recorded a minute ago and not taken up, and `a`'s order was recorded 40 minutes ago and not taken up
- **THEN** `a` gets no order again

#### Scenario: An item no longer ready
- **WHEN** `a`'s order was recorded 40 minutes ago and not taken up, and the load is above the limit, or `a`'s `after:` item is not archived, or `a` holds a hold that is not ready, or the run is stopping
- **THEN** `a` gets no order again

### Requirement: A line this checkout cannot read is neither ordered, woken nor claimed
When an item's change is open in the clone and this checkout cannot read its next step, the run's
session SHALL give the item no order and no wake-up, the item SHALL take no place, and the call
SHALL say why and go on to the next ready item. The item's session SHALL claim nothing for it,
write nothing, say why and end its turn, unless it already holds the item's live claim. An item
whose change is not open yet SHALL be ordered and claimed as before.

#### Scenario: The run's session leaves a line it cannot read
- **WHEN** the run has one place, `x` and then `a` are ready, both changes are open, and `x`'s next step cannot be read
- **THEN** `a` gets its order, `x` gets none, and the call says that `x` stopped because its change cannot be read

#### Scenario: No wake-up for a line it cannot read
- **WHEN** `x` was ordered and claimed once, its wait has ended, and its next step cannot be read
- **THEN** `x`'s session gets no wake-up, the run file records none, and the call says why

#### Scenario: The item's session of a line it cannot read
- **WHEN** `x`'s session reads its recorded order, it holds no claim on `x`, and `x`'s next step cannot be read
- **THEN** it says why, records no claim, changes nothing in the run file, and ends its turn

#### Scenario: Its own claim on a line it cannot read
- **WHEN** `x`'s session reads its recorded order while it holds the live claim on `x`, and `x`'s next step cannot be read
- **THEN** it gets the claim again and goes on with `x`'s drive

#### Scenario: A change not open yet
- **WHEN** `a` is ready and its change has no folder in any checkout of the clone
- **THEN** `a` gets its order, and `a`'s session gets the claim

### Requirement: A review-round delegation answers a review's dispute
When the standing answers delegate `review-round` and an item's drive ends `stop-review-deadlock`,
the item SHALL be held delegated with the quoted standing answer, with no line for the owner; the
request of that deadlock SHALL keep the hold and write no file; and the run's session SHALL record one more round in
its sweep with the delegated words, never in the drive that reached the deadlock. With no such
delegation the deadlock SHALL stay a line for the owner.

#### Scenario: A delegated review dispute
- **WHEN** the standing answers delegate `review-round` on line 7 and `a`'s drive ends at `stop-review-deadlock`, then writes the deadlock's request
- **THEN** `a` is held delegated, quoting line 7 and naming who decides, the request writes no file, the run file holds no line for the owner, and the run's session's sweep prints the delegated words and records one more round of `a`'s review with them

#### Scenario: A review dispute not delegated
- **WHEN** the standing answers delegate no `review-round` and `a`'s drive ends at `stop-review-deadlock`, then writes the deadlock's request
- **THEN** the run file holds one line for the owner of `a`'s dispute, naming the request, and no round is recorded
