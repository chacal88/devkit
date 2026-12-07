<!-- devkit-stage specs result=passed attempt=1 commit=241371d8e44db81832f99ec1da9d75b1373763c4 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A failing row is set aside once the branch merged its base
The verifier SHALL record on every `train head` row the base commit the run was joined onto and the
branch head it joined. A row that records a failed run or a conflict SHALL stop being acted on, and
SHALL count as missing, once the branch holds that base commit and the recorded branch head did not:
the branch has merged the base since the run, and the step SHALL run again. Such a row SHALL also
count as missing when the branch head differs from the recorded branch head only in paths under
`openspec/`, the change's own `evidence.md` and `proof/` files apart. A row whose recorded commits
cannot be read SHALL be acted on as written.

#### Scenario: The base merge resolves a conflict and leaves the evidence current
- **WHEN** the current evidence holds a `conflict` row recorded on base commit `B`, and the branch then merges a base that contains `B`, changing none of the change's own lines
- **THEN** the delivery checker's next step is `verify`, carrying the simulated-head step, and not `fix-train-head`; the loop hands that `verify` once its check of the plan after a merge of the base is green

#### Scenario: A new run on the same base
- **WHEN** the step runs again after that merge and the join still conflicts on base commit `B`
- **THEN** the new `conflict` row, whose recorded branch head contains `B`, is acted on: the next step is `fix-train-head`

#### Scenario: A row whose recorded commits cannot be read
- **WHEN** the current evidence holds a `conflict` or `fail:` row whose last cell holds no `(base <sha>, branch <sha>)`, or names a commit the repository does not hold
- **THEN** the row is acted on as written: the next step is `fix-train-head`

#### Scenario: A fix confined to openspec/
- **WHEN** the current evidence holds a `fail:` row recorded on branch head `F`, and the branch then commits a change to a file under `openspec/` that is not the change's `evidence.md` or a file of its `proof/` folder, and to no other path
- **THEN** the row counts as missing: the delivery checker's next step is `verify`, carrying the simulated-head step, and not `fix-train-head`

#### Scenario: A fix that reaches past openspec/
- **WHEN** the branch head differs from the recorded branch head `F` in a file under `openspec/` and in a file outside it
- **THEN** the row is not set aside for that diff: the delivery checker reads it as written, and the evidence goes stale by the product commit as before

#### Scenario: Only the run's own evidence since the run
- **WHEN** the branch head is the recorded branch head `F`, or differs from it only in the change's `evidence.md` and files of its `proof/` folder
- **THEN** the row is acted on as written: the next step is `fix-train-head`
