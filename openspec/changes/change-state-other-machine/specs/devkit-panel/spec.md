<!-- devkit-stage specs result=passed attempt=1 commit=57d1def4f6a68abfe6cf6dbea63ccec45470d397 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A line under In progress shows the change's stages and who acts
Each line under In progress SHALL carry its stage's title, its phase when the state gives one, who
acts, "N of M stages" and one dot per stage of the state's `stages`: done before the current stage, now
at it, not started after it. A change in `waiting-for-owner` or `blocked` SHALL read "you act"; any
other state "Claude acts". A change open only on another machine SHALL read "open on <machine>", then
the above from its board row's state when it carries one, with no press.

#### Scenario: A change at its third stage
- **WHEN** the state gives `stages` of 15 entries and `stage` the third
- **THEN** the line reads "2 of 15 stages" with 2 done dots, 1 now dot and 12 not-started dots

#### Scenario: A change with no stage list
- **WHEN** the state gives a change no `stage` and no `stages`
- **THEN** its line has no dots and no stage count

#### Scenario: Who acts
- **WHEN** one change is `waiting-for-owner`, one `blocked`, one `running` and one `waiting-on-github`
- **THEN** the first two read "you act", the others "Claude acts", and the roadmap panel's Now box counts two changes waiting for the owner

#### Scenario: A stuck line and a line never read
- **WHEN** the `default` board has one in-progress change whose state was never read and one stuck line with the reason "a step of the archive failed", and a named board has one in-progress change `waiting-for-owner`
- **THEN** the Now box counts two changes waiting for the owner, the never-read line counts for nobody and reads no who-acts text, and the box names the stuck line of `default` with the board's reason, since boards come in drawn order and, inside one, in-progress lines before stuck lines

#### Scenario: Another machine
- **WHEN** the board lists a change open only on the machine `avell`, its row carrying no state
- **THEN** its line reads "open on avell" with no dots, no stage count and no press

#### Scenario: Another machine with its state
- **WHEN** the board lists `s` open only on `avell`, its row carrying a state at the implementation, phase 2 of 6, `running`, the third of 15 stages
- **THEN** its line reads "2 of 15 stages", the line under it `aberta em avell · implementação, fase 2 de 6 · Claude age` (`open on avell · implementation, phase 2 of 6 · Claude acts`), and its dots, with no press; on a machine with no name the line under it starts `aberta em outra máquina · `

#### Scenario: Another machine waiting for the owner
- **WHEN** the board holds `a` of this clone `running` and `s` open only on `avell` whose row's state is `waiting-for-owner`
- **THEN** `s`'s line reads "you act" in the accent colour, and the Now box, the counts line, the line of who owes the next action and the band count no change waiting for the owner

### Requirement: A line under In progress and the Now box show how long the change has been in its state
A line under In progress whose state was read, of this clone or carried by its row from another
machine, and the change panel's Now box, SHALL show how long ago the state's `since` was by the pane's
own clock: `agora` (`now`) under one minute, then whole minutes, hours or days (`12 min`, `5 h`, `2 d`),
in the pack's language. A `since` that is `null` or cannot be read SHALL draw no time.

#### Scenario: The cards of the approved mock
- **WHEN** at the pane's clock the board holds `coordination-panels` running whose `since` is 30 seconds old, `compozy-driver-gaps` running at 12 minutes and `helper-conductor` waiting for the owner at 5 hours
- **THEN** their lines end with ` · agora`, ` · 12 min` and ` · 5 h`, the first two in the body ink and the third in the accent colour

#### Scenario: No time known
- **WHEN** a line's state gives `since` `null`, the line is open on another machine and its row carries no state, or its state was never read
- **THEN** the line draws no time and reads as it did before this requirement

#### Scenario: A line on another machine with its state
- **WHEN** a line open only on `avell` carries a state whose `since` is 12 minutes old
- **THEN** its line ends with ` · 12 min`, and the pane's own state read of that id, if any, is not used

#### Scenario: The Now box of the change panel
- **WHEN** the change panel shows a change running whose `since` is 12 minutes old, then one waiting for the owner at 5 hours, then one with `since` `null`
- **THEN** the Now box draws `12 min` left of the `Claude age` pill, then `5 h` left of the `você age` pill, then no time

#### Scenario: The units
- **WHEN** a `since` is 59 seconds, 60 seconds, 59 minutes, 60 minutes, 23 hours and 59 minutes, 24 hours, or 48 hours old, or a few milliseconds after the pane's clock
- **THEN** the time reads `agora`, `1 min`, `59 min`, `1 h`, `23 h`, `1 d`, `2 d`, and `agora`

#### Scenario: English
- **WHEN** the pack's `language` is `en`
- **THEN** the same times read `now`, `12 min`, `5 h` and `2 d`

### Requirement: A card of this clone names its machine and opens its change
Each line under In progress of a change on this clone SHALL carry one more row, after its stage marks:
this machine's name and an `Abrir` (`Open`) press that shows that change's panel in the pane, as the
press on the card's id does, and opens no session. A line open on another machine SHALL keep its
`aberta em <machine>` row and carry no Open press. The row SHALL change no other text of the card.

#### Scenario: A card with a machine name
- **WHEN** the pane draws a running card of this clone with stage marks and a `since` 12 minutes old, and this machine's name is `mesa-7`
- **THEN** the card reads its id, its stage count, its sub line ending `· Claude age · 12 min` and its marks as before, then a row `mesa-7` with the press `Abrir`

#### Scenario: A card never read
- **WHEN** a card of this clone has no state read
- **THEN** it still carries the machine row with its Open press, and no sub line, stage count or marks

#### Scenario: A card on another machine
- **WHEN** the board lists `s` open only on the machine `avell`, its row carrying no state
- **THEN** its card reads `aberta em avell` as before, with no machine row and no press, Open or other

#### Scenario: A card on another machine with its state
- **WHEN** the board lists `s` open only on `avell`, its row carrying a state
- **THEN** its sub line starts `aberta em avell · ` and goes on with the stage and who acts, and the card has no machine row and no press, Open or other

#### Scenario: The Open press
- **WHEN** the person presses `Abrir` on the card of `a`
- **THEN** the pane shows the change panel of `a`, and no session is opened, listed or sent to
