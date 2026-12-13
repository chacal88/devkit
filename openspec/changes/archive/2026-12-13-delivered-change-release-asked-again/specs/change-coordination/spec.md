<!-- devkit-stage specs result=passed attempt=1 commit=d6484a47d879edc10ab5d5527a2d72c989890546 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: Approved decisions are accepted before the implementation
When the plan approval is current and `decisions.md` lists a proposed ADR that `approval.md` does not note
as left proposed, and the change is not being archived, the next action SHALL be the session step
`accept-decisions`, with a delegate's and an owner's form of the command. Only the owner's approval or
quoted words SHALL set an ADR accepted; a delegation or a standing answer SHALL leave it proposed, noted
in `approval.md`. A proposed ADR SHALL hold no delivery step.

#### Scenario: The plan was just approved
- **WHEN** `approval.md` is current for `readiness.md` and `decisions.md` lists two ADRs with status proposed
- **THEN** the next action is the session step `accept-decisions`, whose owner's form, run, sets both to accepted with the approval's date and the change's id, and the next call offers the implementation

#### Scenario: The plan is under revision
- **WHEN** `decisions.md` lists an ADR with status proposed and `approval.md` is missing or for an earlier `readiness.md`
- **THEN** no action is `accept-decisions`, and either form, run by hand, exits 3 naming the missing approval and leaves the ADR proposed

#### Scenario: A record the command cannot set
- **WHEN** a listed ADR has no status line, or lies outside a folder named `adr`, `adrs` or `decisions`
- **THEN** the command exits 3 naming the file and changes no file

#### Scenario: A listed record the loop cannot read
- **WHEN** `approval.md` is current for `readiness.md` and `decisions.md` lists an ADR that has no status line, or that lies outside a folder named `adr`, `adrs` or `decisions`, and no ADR with status proposed
- **THEN** the next action is still the session step `accept-decisions`, its records name that ADR, and its command, run, exits 3 naming that file and changes no file

#### Scenario: Nothing left to accept
- **WHEN** every ADR `decisions.md` lists can be read and already says accepted, or `decisions.md` lists none
- **THEN** no action is `accept-decisions`

#### Scenario: The change is being archived
- **WHEN** the session is on the change's archive branch (`chore/archive-<id>`), `approval.md` is current for `readiness.md` and `decisions.md` lists an ADR with status proposed
- **THEN** no action is `accept-decisions`, and the loop goes on to the archive steps

#### Scenario: The owner typed the approval
- **WHEN** the session recorded the current approval from the owner's own message typed in that session, and runs the owner's form
- **THEN** each proposed ADR says accepted with "Accepted by: the owner" and the approval's date, and `approval.md` gains the line `- Approved by: the owner`

#### Scenario: A coordinator approved the plan
- **WHEN** the approval was relayed or given by a coordinator, and the session runs the delegate's form
- **THEN** no ADR changes, `approval.md` gains `- Approved by: a delegate` and one `- Left proposed:` line naming each ADR, the approval stays current, and the next call offers the implementation with no `accept-decisions` step

#### Scenario: A standing answer approved the plan
- **WHEN** a roadmap run's sweep recorded the approval from the standing answers, and the session runs the delegate's form
- **THEN** the result is the same as for a coordinator's approval

#### Scenario: A new approval asks again
- **WHEN** `approval.md` noted ADRs as left proposed and a new approval is recorded in its place
- **THEN** the next action is `accept-decisions` again for those ADRs

#### Scenario: A call the command refuses
- **WHEN** the command is run with no `--approved-by`, with another value, with `--words` and `--approved-by delegate`, or with empty words
- **THEN** it exits 3 and changes no file

#### Scenario: The delivery does not wait for the record
- **WHEN** an ADR stays proposed after a delegate's approval and the implementation is done
- **THEN** the delivery's next step is the one it would be with the ADR accepted

## ADDED Requirements

### Requirement: The forms of accept-decisions refuse or accept on the owner's words
`accept-decisions` has a delegate's and an owner's form. Without `--words`, each SHALL refuse, changing
nothing, while the approval is not current. With `--approved-by owner` and the owner's quoted words it SHALL
set each listed proposed ADR to accepted, by the owner, with the date and those words, approval current or
not, change active or archived, ADR numbered or not. Words over 200 characters SHALL be refused, changing
nothing.

#### Scenario: The owner accepts later with their words
- **WHEN** an ADR stayed proposed and the owner's own words accept it, after the change's delivery, after its archive, or after the release step numbered the ADR
- **THEN** the command run with `--approved-by owner --words "<the words>"` sets it accepted with "Accepted by: the owner", the date and the words, with no current approval needed

#### Scenario: The owner's words are too long
- **WHEN** `accept-decisions <id> --approved-by owner --words <text>` holds more than 200 characters once
  its whitespace is collapsed
- **THEN** it exits 3 naming both lengths, and no record and no `approval.md` changes
