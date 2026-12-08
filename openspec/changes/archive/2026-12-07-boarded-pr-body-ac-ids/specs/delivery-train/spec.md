<!-- devkit-stage specs result=passed attempt=2 commit=98cc9fc4fd87fd96a899868c93ddd75c267d168f -->
# Spec Delta

## ADDED Requirements

### Requirement: A departure lists a pull request with an incomplete body as skipped
A departure SHALL not join a change pull request whose body lacks the change id, an acceptance criterion id or the `evidence.md` link, and SHALL list it in `skipped` with the reason `its next step is edit-pr-body: its body is missing <items>`, the items in the delivery check's order joined by `, `. `next` SHALL show the same entry. A draft SHALL keep its one entry `its pull request is a draft` whatever its body; any other step SHALL add no entry.

#### Scenario: A body missing an acceptance criterion id beside a ready change
- **WHEN** `alpha` is boarded and `beta` meets every boarding item but its pull request body lacks `AC-1`
- **THEN** the train joins `alpha` only, and the departure's `skipped` lists `beta`'s pull request with the reason `its next step is edit-pr-body: its body is missing AC-1`

#### Scenario: A body missing every item
- **WHEN** a change `delta` meets every boarding item and its pull request body is empty
- **THEN** its `skipped` entry has the reason `its next step is edit-pr-body: its body is missing delta, AC-1, openspec/changes/delta/evidence.md`

#### Scenario: Nothing boards because of a body
- **WHEN** the only open change pull request, `beta`'s, has a body that lacks `AC-1`
- **THEN** `next` ends `train-nothing` with `beta`'s entry in its `skipped`, and the departure ends `nothing` with the same `skipped`, no train number and no record

#### Scenario: Another step stays out of skipped
- **WHEN** a change pull request with a complete body has a failing check
- **THEN** it is not boarded and no `skipped` entry names it

#### Scenario: A draft with an incomplete body keeps the draft reason
- **WHEN** a change pull request is a draft and its body lacks `AC-1`
- **THEN** it is not boarded and `skipped` holds exactly one entry for it, with the reason `its pull request is a draft`
