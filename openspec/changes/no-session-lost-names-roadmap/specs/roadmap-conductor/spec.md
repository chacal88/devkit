<!-- devkit-stage specs result=passed attempt=1 commit=27e7bb829b9071c0cab772ee9c7b02ee05008674 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A session that does not take its message is marked lost
When the run's session cannot send a message to an item's session, the run SHALL mark that session
lost, keep the item's order, and say that the item lost its session and that typing its run's command
again, as the board's no-session row names it, starts a new one. A mark asked for an item the run does not know, or for one with no recorded session
or already marked, SHALL change nothing.

#### Scenario: A message that errs
- **WHEN** the run's session sends `b`'s order and the host answers with an error
- **THEN** the run file marks `b`'s session lost, `b`'s order is kept, and the reply says `b` lost its session and to type `/devkit roadmap` again

#### Scenario: A message that errs in a named roadmap's run
- **WHEN** the run's session of the named roadmap `alpha` sends `a1`'s order and the host answers with an error
- **THEN** the reply says `a1` lost its session and to type `/devkit roadmap alpha` again, in English and in Brazilian Portuguese

#### Scenario: An item the run does not know
- **WHEN** a mark is asked for `z`, which the run file records no session for
- **THEN** the run file is as it was and no line is said

#### Scenario: A session marked once
- **WHEN** a mark is asked for `b`, whose session is already marked lost
- **THEN** the run file is as it was

### Requirement: A wake-up goes once per state of the item and again after 30 minutes
Every message after an item's order SHALL be a wake-up, sent only when the item's wait has ended. A
wake-up SHALL be sent once per state of the item, and sent again by the run session's next call that reaches its wake-ups when the
last wake-up recorded for that state is 30 minutes old or more, or its recorded time cannot be read;
nothing SHALL send a wake-up on a timer.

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

### Requirement: An item's session starts with its waiting title
Each `start-session` action of a roadmap run's typed command SHALL give the host the title `💤 <this machine> · <request word> · <id>` in the call's language, in place of `devkit: <id>`, its other fields unchanged. `started` SHALL record in the run file's `titles` the session and that title for each session it records; a refused start SHALL record no title. A run typed again SHALL keep the `titles` of its queue's items and drop the others.

#### Scenario: The start title
- **WHEN** the typed command of an items run gives a `start-session` action for the item `a` with `--lang en`
- **THEN** its input's title is `💤 <this machine> · request · a`, and with `--lang pt-BR` it is `💤 <this machine> · pedido · a`

#### Scenario: The started session's title is recorded
- **WHEN** `started` records the session `local_a` for the item `a`
- **THEN** the run file's `titles.a` holds the session `local_a`, that title and the time

#### Scenario: A refused start
- **WHEN** `started` records a refused start for the item `b`
- **THEN** the run file holds no `titles.b`

#### Scenario: A run typed again
- **WHEN** the run file records `titles` for `a` and `b`, and a run is typed again whose queue holds `a` and not `b`
- **THEN** the run file still records `titles.a` as it was and records no `titles.b`

#### Scenario: A malformed record
- **WHEN** the run file holds a `titles` entry whose title is not a string, or that has no time, or whose key is no change id
- **THEN** the run file read drops that entry and keeps the whole ones

## ADDED Requirements

### Requirement: A call that returns before its wake-ups sends none
A call of the run's session that returns before it reaches its wake-ups, as the call of a stopping run
does, SHALL send no wake-up and no repeat; a wake-up due then SHALL be sent by the run session's next
call that reaches its wake-ups.

#### Scenario: A stopping run's call
- **WHEN** `a`'s last wake-up was recorded 30 minutes ago or more, its state is unchanged and its wait has ended, and the run is stopping while another item's session holds a live claim
- **THEN** the run session's call sends `a`'s session no wake-up and the run file's wake-up record of `a` is as it was

#### Scenario: The next call that reaches the wake-ups
- **WHEN** the same run is no longer stopping and the run's session runs its call again
- **THEN** `a`'s session gets the wake-up again and the run file records the time of this wake-up
