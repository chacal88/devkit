<!-- devkit-stage specs result=passed attempt=1 commit=00482f8ce9c65560be890373f2dac9336e19d93d -->
# Spec Delta

## ADDED Requirements

### Requirement: A boarded change ends its CompozyOS run waiting for the train
In a train project, when the checker reports a change or its archive as boarded, its CompozyOS run
SHALL end without being done, with the checker's reply that the change is boarded and that
`/devkit train` departs the train, and SHALL ask the owner nothing. A change on an open train SHALL
still wait on GitHub.

#### Scenario: Boarded at the end of its review
- **WHEN** `alpha`'s review round approved at its head and the checker reports `alpha` boarded
- **THEN** the view of `alpha` is the `boarded` kind with the checker's `waiting-train` reply, the run ends without being done, and no CompozyOS request is opened

#### Scenario: Riding an open train
- **WHEN** `alpha` is listed in the record of the open pull request of `train/4` at its head
- **THEN** the view of `alpha` is the `github` kind, and the run waits on GitHub

### Requirement: A stage agent runs on the stage's model
Every view that hands a stage to an agent, and every grill view, SHALL carry the model the Claude
driver's action carries for that stage, without a `[1m]` suffix; every other view SHALL carry an
empty model. The seat SHALL pass a non-empty model on its Agent call; CompozyOS itself SHALL be given
no model.

#### Scenario: The design stage
- **WHEN** the view hands the design stage to `change-planner` and the project sets no model table
- **THEN** the view's model is `opus`, and the seat's Agent call to `devkit-core:change-planner` names `opus`

#### Scenario: A 1M variant
- **WHEN** the change's table sets the implementation stage to `sonnet[1m]`
- **THEN** the view that hands the implementation carries `sonnet`

#### Scenario: A view with no stage agent
- **WHEN** the view is a phase gate, a command, a wait on GitHub or a question to the owner
- **THEN** its model is empty

### Requirement: A failed stage seat is handed once more a model up
When the seat of a stage handed on Haiku or Sonnet returns `failure` and no earlier hand-off of the
same brief failed in a row with it, the next view of the same progress key SHALL hand the same stage
with the next family up (Haiku to Sonnet, Sonnet to Opus). A seat that returns `done` SHALL reset the
count. Each outcome SHALL be kept in the change's existing run record, and no other file SHALL be
written for it.

#### Scenario: A failure on Sonnet
- **WHEN** the seat of the readiness review, handed on `sonnet`, returns `failure` without `readiness.md`
- **THEN** the next view hands the readiness review again with the same progress key and the model `opus`, instead of asking the owner

#### Scenario: A success after a failure
- **WHEN** a stage's seat failed, its retry returned `done`, and a later hand-off of the same brief fails
- **THEN** the next view hands that stage once more a model up

#### Scenario: A stage file written as failed
- **WHEN** the seat returns `failure` after its agent wrote the stage file with `result=failed`
- **THEN** the next view is the stage's fix as the checker gives it, on the fix's own model, with no retry

### Requirement: A second failure or a failure on Opus ends the CompozyOS run blocked
When the seats of the same brief failed twice in a row, or the newest one failed on Opus, the next
view SHALL be the blocked kind with the reason that the stage could not finish its work
(`role-failed`), and the owner SHALL be asked to retry or stop.

#### Scenario: The retry fails too
- **WHEN** the readiness review failed on `sonnet` and its retry on `opus` failed
- **THEN** the view is blocked with the `role-failed` reply naming the readiness review, and no third hand-off is made

#### Scenario: A failure on Opus
- **WHEN** the design seat, handed on `opus`, returns `failure`
- **THEN** the next view is blocked with the `role-failed` reply, with no retry

### Requirement: A grill question goes to the triage seat before the owner
On a change whose flow lists the triage helper for the grill, the grill view SHALL name that helper,
and the run SHALL hand each drafted question to the `requirements-triage` seat before the owner. A
question the seat answers with a source SHALL NOT reach the owner; one it passes on, or answers with
no source, SHALL be asked of the owner. A change whose flow lists no triage SHALL keep its grill
with no triage.

#### Scenario: A question an ADR settles
- **WHEN** the grill drafts a question that an ADR of the project decides, on a change of flow 2
- **THEN** the triage seat answers it naming the ADR's path, no CompozyOS request asks it, and the next grill turn writes it under `### Answered by triage` with that source

#### Scenario: A question nothing written settles
- **WHEN** the triage seat answers `owner` for a drafted question
- **THEN** the question is asked of the owner as one CompozyOS request

#### Scenario: A change on flow 1
- **WHEN** the grill of a change whose `.openspec.yaml` records `x-devkit-flow: 1` drafts a question
- **THEN** the grill view names no helper, no triage seat runs, and the question is asked of the owner

#### Scenario: The triage seat cannot run
- **WHEN** the triage seat's session fails for a drafted question
- **THEN** the question is asked of the owner, and nothing is recorded as a triage answer

## MODIFIED Requirements

### Requirement: The grill's questions reach the owner in CompozyOS one at a time
On a change whose requirements stage is next, each turn SHALL record the previous answer in the
requirements file (the owner's as the owner's, a triage answer under its own heading with its
source), then ask the owner, as one CompozyOS human request in the person's language, the grill's
next question that the triage seat did not answer; the requirements stage SHALL pass only after the
owner answered every question passed on to the owner.

#### Scenario: Two questions
- **WHEN** the grill has two questions for the owner
- **THEN** the owner receives the first as a CompozyOS request, and the second only after answering the first, and the requirements file records both answers

#### Scenario: One question answered by the triage
- **WHEN** the grill drafts two questions, the triage seat answers the first with a source and passes the second on
- **THEN** the owner receives only the second as a CompozyOS request, and the requirements file records the first under `### Answered by triage` and the second as the owner's

### Requirement: A blocked change asks the owner to retry or stop
When the checker says the change is blocked, the run SHALL ask the owner, with the checker's reason,
whether to retry once the cause is fixed or to stop; a retry SHALL forget the last hand-off and the
stage outcomes the run recorded, so the stage can be handed again on its own model, and a stop SHALL
end the run.

#### Scenario: A stage that made no progress
- **WHEN** an agent returned and the checker reports no progress on that stage
- **THEN** the owner is asked with that reason, and answering retry hands the same stage again on the next turn

#### Scenario: A retry after two failures
- **WHEN** the run is blocked because a Sonnet stage's seat failed on `sonnet` and on `opus`, and the owner answers retry
- **THEN** the next turn hands the stage on `sonnet` again, as a first hand-off

#### Scenario: The owner stops
- **WHEN** the owner answers stop to the request of a blocked change
- **THEN** the run ends without being done, no other turn starts, and the change's files are left as they are
