<!-- devkit-stage specs result=passed attempt=1 commit=97d69357852f75f8ab26c89a77bc3ce3bdc7edaa -->
## MODIFIED Requirements

### Requirement: A roadmap line whose change cannot be read is shown blocked
When the next step of an open roadmap line's change cannot be read here because of a usage error of
the change loop or of the stage checker, `/devkit status` and `status --board` SHALL exit 0 and print
every roadmap's board. The line SHALL sit in the blocked block and the stuck group with a reason that
names it and carries the error text, in the person's language. It SHALL keep its place, and no run
SHALL start anything on it. Any other error SHALL still stop the command.
A tick SHALL NOT claim an open line whose change has a folder in this clone and cannot be read so: it
SHALL leave the line with no claim and no new hold, go on to the next ready item, and print for each
line it left one entry of `lines` that names it and carries the error text, in the person's language.
The tick's session SHALL show each entry.

#### Scenario: The JSON board with a line it cannot read
- **WHEN** the default roadmap holds the open lines `a` and `x` and the ready line `r`, the named roadmap `alpha` holds its own lines, reading `x`'s next step fails with the change loop's usage error, and `status --board --lang en` runs
- **THEN** it exits 0 and prints the boards of `default` and `alpha`; `x` is in the stuck group of `default` with a reason that names `x` and holds the error text, and in no other group

#### Scenario: A change whose script cannot be read here
- **WHEN** `x`'s change names a script that has no flow and is not a devkit script, so reading its next step fails with the stage checker's usage error, and `status --board` runs
- **THEN** it exits 0 with every board, and `x` is in the stuck group with a reason that names `x` and holds that error text

#### Scenario: The text board in both languages
- **WHEN** `/devkit status` runs on that project with `--lang en` and with `--lang pt-BR`
- **THEN** each exits 0 and lists `x` in the blocked block ("Blocked", "Travadas") with that reason in that language, and the count line counts `x` among the open changes

#### Scenario: Every other line and board is as without that failure
- **WHEN** `status --board` runs on the same project once with `x` unreadable and once with `x` readable
- **THEN** the board of `alpha` is the same both times, and on the board of `default` only `x`'s group differs

#### Scenario: Any other failure still stops the command
- **WHEN** reading `x`'s next step fails with any other error
- **THEN** `status`, `status --board` and the `next` of a run that records no task exit 3 with that error, as before

#### Scenario: A run with such a line
- **WHEN** a run that records no task decides while `x` cannot be read and `b` is ready
- **THEN** the decision exits 0, hands `x` no stage and no start, says once that `x` stopped because the change cannot be read, and `x` keeps its place: with one place `b` is not started, with two places `b` is started

#### Scenario: A tick with such a line
- **WHEN** a tick fires on a conducted run that records its task, whose queue holds the open line `a` then `x`, with `x` unreadable
- **THEN** the tick claims `a`, and its reply and the run file are the same as when `x` can be read

#### Scenario: The stop lock of a run with such a line
- **WHEN** the session of a run that records no task ends its turn while `x` cannot be read and `b` has a stage ready
- **THEN** the stop is refused once, naming `b`'s ready stage

#### Scenario: A tick that reaches such a line first
- **WHEN** a tick fires on a conducted run that records its task, whose queue holds the open line `x` then `a`, with `x` unreadable
- **THEN** it exits 0 and claims `a`, the run file holds no claim and no hold for `x`, and `lines` holds one entry that names `x` and carries the error text, in the `--lang` language

#### Scenario: A tick with only such a line ready
- **WHEN** the queue of a conducted run that records its task holds only the open line `x`, unreadable, and a tick fires
- **THEN** it exits 0 with `claim: null` and that entry in `lines`, and the run file holds no claim for `x`

#### Scenario: Any other failure stops the tick
- **WHEN** reading `x`'s next step fails with any other error as a tick is about to claim it
- **THEN** the tick exits 3 with that error and records no claim

#### Scenario: A tick that leaves no line
- **WHEN** every line a tick reaches can be read
- **THEN** its JSON holds no `lines` key
