<!-- devkit-stage specs result=passed attempt=1 commit=8c351e8491742c36d2bf72b7fa6c07bfdd660f20 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A message carries only an order or a wake-up
A message from the run's session to an item's session SHALL say only that the item's session reads its
files again, with the call that reads them; it SHALL carry no decision, no owner's answer and no gate.
Every message after an item's order SHALL be a wake-up, sent only when the item's wait has ended. A
wake-up SHALL be sent once per state of the item, and sent again by the run session's next call when the
last wake-up recorded for that state is 30 minutes old or more, or its recorded time cannot be read;
nothing SHALL send a wake-up on a timer. The repeats SHALL end when the item's state changes (its
session claims it and the claim's time is new, it gets a new hold, or it gets a new session), which
gives one wake-up for the new state at once, or when the item's wait no longer has ended: it holds a
live claim, its hold is not ready, it has no order, it has no session that can be reached, or it is
archived or no longer in the run's queue.

#### Scenario: The order's message
- **WHEN** `a`'s order is sent
- **THEN** the message's first line is a complete sentence naming `a`, and the message holds no owner's words and no gate answer

#### Scenario: A wake-up after an owner's answer
- **WHEN** the owner answered `a`'s plan approval in the run's session and `a` holds no live claim
- **THEN** the answer is written in `a`'s files, and `a`'s session gets one wake-up message

#### Scenario: No second wake-up for the same state
- **WHEN** the run's session runs its call twice within 30 minutes with `a`'s state unchanged since the last wake-up
- **THEN** one wake-up was sent

#### Scenario: The wake-up again after 30 minutes
- **WHEN** `a`'s last wake-up was recorded 30 minutes ago or more, `a`'s state is unchanged and its wait has still ended, and the run's session runs its call
- **THEN** `a`'s session gets the wake-up again, the run file records the time of this wake-up, and a call within the next 30 minutes sends none

#### Scenario: A recorded wake-up whose time cannot be read
- **WHEN** the time recorded for `a`'s last wake-up does not parse as a time, `a`'s state is unchanged and its wait has ended, and the run's session runs its call
- **THEN** `a`'s session gets the wake-up again

#### Scenario: A new state wakes at once
- **WHEN** `a`'s state changed since its last wake-up, which was recorded a minute ago, and its wait has ended
- **THEN** the run session's next call sends `a`'s session a wake-up and records the new state

#### Scenario: No repeat once the wake-up is no longer due
- **WHEN** `a`'s last wake-up was recorded more than 30 minutes ago and `a` holds a live claim, or holds a hold that is not ready, or has no order, or its session was lost, or it is archived
- **THEN** the run session's call sends `a`'s session no wake-up
