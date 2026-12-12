<!-- devkit-stage specs result=passed attempt=2 commit=8e37d42c612ee0e5a87a08f0e51a3e63a32da69d -->
## MODIFIED Requirements

### Requirement: A change begun under the previous script is recognised
When the change's schema has no stage declaration, or the earliest stage file the change has, in
the order its declaration lists, carries no stage header and the change records no flow version
(`x-devkit-flow` in its `.openspec.yaml`), the checker SHALL say in plain text that the change began
under the previous script and that today's flow finishes it, list no stage, and exit 0. A header on a
later stage file SHALL NOT change that reading.

When that earliest stage file carries no header and the change records a flow version, the checker
SHALL NOT report the previous script: it SHALL end blocked with `marker-missing`, naming the file and
that its first line, the stage marker, is to be restored, and the loop SHALL end blocked with the same
reason and dispatch no agent. No stage walk runs on such a change: the report SHALL list no stage and
offer no next stage, and the readout prints no stage line.

The command that moves a change to the installed flow SHALL NOT record a flow version on a change of
the previous script.

#### Scenario: A folder in the previous form
- **WHEN** the checker runs on a change with no `x-devkit-flow` whose `requirements.md` and `proposal.md` have no stage header
- **THEN** it reports the previous script, lists no stage, offers no next stage and exits 0

#### Scenario: A later file gains a header
- **WHEN** a change with no `x-devkit-flow` whose `proposal.md`, `design.md` and `tasks.md` carry no stage header gains an `evidence.md`, a `readiness.md` or a review file with one
- **THEN** the checker still reports the previous script

#### Scenario: A change opened on the current script
- **WHEN** the change's `requirements.md` carries a stage header and its `proposal.md` has none
- **THEN** the checker reads the current script and reports the proposal's missing header, as before this change

#### Scenario: A stage file that lost its marker
- **WHEN** a change with `x-devkit-flow: 3` has a `requirements.md` whose first line is not a stage header
- **THEN** the checker ends blocked with `marker-missing`, names `openspec/changes/<id>/requirements.md`, lists no stage and offers no next stage, and the loop ends blocked with that reason

#### Scenario: The marker is restored
- **WHEN** the header line is put back as the file's first line
- **THEN** the checker reads the current stages again and the loop goes on

#### Scenario: Moving the flow of a previous-script change
- **WHEN** `flow <id>` runs on a change of the previous script with no `x-devkit-flow`
- **THEN** it refuses, says the change began under the previous script, and `.openspec.yaml` is unchanged
