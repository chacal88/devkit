<!-- devkit-stage specs result=passed attempt=1 commit=e5d78f9f9469721da7b6faa6e181addd0cb093b9 -->
# Spec Delta

## ADDED Requirements

### Requirement: The simulated train head is switched on by one setting
`openspec/config.yaml` SHALL accept `devkit.delivery.train_head`, one command string, read only
while the delivery train is on. A missing or empty value, or any value in a project without a train,
SHALL leave every behaviour as it was before this change. With the train on, a value that opens a
quote it never closes, or a value holding a `|`, which no cell of the evidence table can hold, SHALL
be a configuration error naming the setting and its value, except in CI (the CI requirement).

#### Scenario: A train and no simulated-head key
- **WHEN** the block holds `model: trunk-auto` and `train: "npm test"` and no `train_head`
- **THEN** the delivery checker's steps, JSON and exit codes and the loop's actions are the ones they gave before this change, for every change

#### Scenario: The key without a train
- **WHEN** the block holds `model: trunk` and `train_head: "npm test"` and no `train`
- **THEN** nothing is refused and no change is asked for a simulated-head run

#### Scenario: An unclosed quote with the train on
- **WHEN** the block holds `model: trunk`, `train: "npm test"` and `train_head: "npm test`
- **THEN** the delivery checker refuses to run, naming `devkit.delivery.train_head` and its value

#### Scenario: A command holding a pipe with the train on
- **WHEN** the block holds `model: trunk`, `train: "npm test"` and `train_head: "npm test | tee out.txt"`
- **THEN** the delivery checker refuses to run, naming `devkit.delivery.train_head` and its value

### Requirement: A change that adds an ADR needs a simulated-head row before its pull request
In a project with the train and the key, a change of a devkit script whose branch adds a decision
record, numbered or not, SHALL reach no pull request, and SHALL not board, until the Gates table
of its `evidence.md` (the next requirement) holds a current `pass` row whose first cell starts `train head` and that
names the declared command. That row SHALL not stand for any gate row of the change's own head.

#### Scenario: The row is missing
- **WHEN** such a change has every task ticked, current evidence with every gate row and every criterion row, approved current reviews, and no `train head` row
- **THEN** the next step is `verify`, carrying the command of the step and the declared command, and never `review`, `open-pr` or `boarded`

#### Scenario: The row passes
- **WHEN** the same change's current evidence holds, in its Gates table, `| train head | \`node scripts/test-suite.mjs --own-files\` | pass: ... |` and the declared command is that one
- **THEN** item 1 is met and the change goes on to its review and its pull request as before this change

#### Scenario: The simulated head's row does not prove the change's own head
- **WHEN** the declared command is also a gate command of `tasks.md` and the evidence holds only the `train head` row for it
- **THEN** item 1 still lacks the gate row of the change's own head

#### Scenario: A change that adds no record
- **WHEN** a change in the same project adds no file directly under `docs/adr/` or `docs/decisions/`
- **THEN** no `train head` row is asked and its steps are the ones they were before this change

### Requirement: The simulated-head row is read only from a Gates table
The `train head` row SHALL be read only from a table of a section headed `Gates`, at any heading
level; a row inside a fenced block, read as the delivery checker reads the fences of `tasks.md`, or
in another section's table SHALL not be read as that row.

#### Scenario: A passing row quoted outside the Gates table
- **WHEN** the evidence's only `train head` row is a passing one inside a fenced block of the Gates section, or in the table of another section, in current or stale evidence
- **THEN** item 1 is not met by it and the next step is `verify`, carrying the simulated-head step

### Requirement: CI asks for no simulated-head row and keeps it apart
The CI check `devkit-reviews` SHALL ask for no `train head` row. For a change the delivery checker
asks the row of (the train on for its devkit script, the key declaring a value the checker accepts,
the branch adding a record; the settings read from the checkout's `openspec/config.yaml`), a
`train head` row SHALL stand for no gate row in CI either. A value the delivery checker refuses
SHALL not fail the check in CI: CI judges the change as without the key.

#### Scenario: The simulated head's row alone in CI
- **WHEN** CI judges such a change whose evidence's only row for its gate command is a passing `train head` row
- **THEN** item 1 names the gate command as without a passing row and the check fails

#### Scenario: The gate row and no simulated-head row in CI
- **WHEN** CI judges such a change whose evidence holds the passing gate row and no `train head` row
- **THEN** item 1 is met by its gate rows and no `train head` row is asked

#### Scenario: A refused value in CI
- **WHEN** CI judges a change whose branch adds a record, with the train on and `train_head: "npm test`
- **THEN** the check reports no configuration error and judges every row as it did before this change

#### Scenario: Settings declared only on the branch
- **WHEN** CI judges a change whose branch adds a record and whose own commit declares the train and the key, the default branch declaring neither, and whose evidence's only row for its gate command is a passing `train head` row
- **THEN** item 1 names the gate command as without a passing row and the check fails

#### Scenario: No key, no train or no added record in CI
- **WHEN** CI judges a change with any of the three missing
- **THEN** it judges every row as it did before this change

### Requirement: The simulated head is the train's join of the change
The step SHALL run the declared command in a worktree at `origin/<base>` with the branch's committed
head joined as the train joins it, through the one helper the train's build uses, so the record the
branch carries unnumbered is numbered there and its citations rewritten as the train would.

#### Scenario: A test that pins the placeholder
- **WHEN** a change with a release note adds `docs/adr/foo.md`, and its declared command runs a test file, `pin.test.mjs`, that fails unless `docs/adr/foo.md` exists and passes at the branch's own head (the join rewrites citations in every tracked file but test files and fixtures)
- **THEN** the step fails with exit 1, and its report names `docs/adr/foo.md` numbered on the simulated head

#### Scenario: Not needed
- **WHEN** the step runs in a project without a train, or without the key, or for a change that is not on a devkit script, or for a change that adds no record
- **THEN** it exits 0 answering `not-needed` with the reason, and creates no worktree

#### Scenario: The step cannot run
- **WHEN** the step finds the declared `train_head` value refused with the train on (a quote it never closes, or a `|`), uncommitted changes outside `openspec/`, no change or more than one for the checkout, cannot fetch `origin/<base>`, cannot add its worktree, or the join fails with an error that names no conflicting path
- **THEN** it exits 3 with the error, runs no command, and leaves no worktree

#### Scenario: A join that refuses the change's release files
- **WHEN** the join exits 2 with an error, such as an unreadable release note or a manifest edited beyond its version
- **THEN** the step answers an error with exit 3 and the join's text, not a conflict, so no merge of the base is asked for

#### Scenario: The train builds the same head
- **WHEN** the train departs with that change boarded
- **THEN** it joins the change through the same helper, and its departure, record and pull request are the ones they were before this change

### Requirement: The step leaves no worktree behind
Whether the declared command passes or fails, the join conflicts, or the step is interrupted by a
signal, the step SHALL remove the worktree it created and its folder. A worktree a killed step left
SHALL be removed by the next run of the step; a worktree of a running step or of anything else SHALL
be kept.

#### Scenario: Pass, fail and conflict
- **WHEN** the step ends with exit 0, 1 or 2
- **THEN** `git worktree list` shows no worktree it created and its folder does not exist

#### Scenario: Interrupted
- **WHEN** the step receives `SIGTERM` while the declared command runs
- **THEN** the command's processes stop, the worktree and its folder are gone, and the step exits 143

#### Scenario: Interrupted during the join
- **WHEN** the step receives `SIGTERM` while it joins the branch
- **THEN** the declared command never starts, the worktree and its folder are gone, and the step exits 143

#### Scenario: A killed run's leftover
- **WHEN** a step's process was killed with no chance to clean up and another run of the step starts
- **THEN** the new run removes that worktree and names it, and keeps a worktree whose step is still running

### Requirement: A red run or a join conflict holds the delivery
A `train head` row that records a failed run or a join conflict, in current evidence, SHALL open no
pull request: the next step SHALL hand the change to the implementer, naming the failing command for
a red run, and naming the conflicting paths and the merge of the base into the branch for a conflict.

#### Scenario: A red run
- **WHEN** the current evidence holds a `train head` row whose last cell starts `fail:`, and no criterion row records a defect
- **THEN** the next step is `fix-train-head` with `why: red` and the declared command, handed to `devkit-core:tdd-implementer`

#### Scenario: A conflict
- **WHEN** the current evidence holds a `train head` row whose last cell starts `conflict:` and names `` `src/a.mjs` ``, and no criterion row records a defect
- **THEN** the next step is `fix-train-head` with `why: conflict` and the path `src/a.mjs`, and its brief asks to merge the base into the branch

#### Scenario: The step ends with no result to record
- **WHEN** the step the `verify` hand-off names exits 3, is interrupted, or answers `not-needed`
- **THEN** the verifier writes no `train head` row and reports `defect-found` with the step's error or reason, and the next step stays `verify`, never `fix-train-head`, `review` or `open-pr`

### Requirement: A failing row is set aside once the branch merged its base
The verifier SHALL record on every `train head` row the base commit the run was joined onto and the
branch head it joined. A row that records a failed run or a conflict SHALL stop being acted on, and
SHALL count as missing, once the branch holds that base commit and the recorded branch head did not:
the branch has merged the base since the run, and the step SHALL run again. A row whose recorded
commits cannot be read SHALL be acted on as written.

#### Scenario: The base merge resolves a conflict and leaves the evidence current
- **WHEN** the current evidence holds a `conflict` row recorded on base commit `B`, and the branch then merges a base that contains `B`, changing none of the change's own lines
- **THEN** the delivery checker's next step is `verify`, carrying the simulated-head step, and not `fix-train-head`; the loop hands that `verify` once its check of the plan after a merge of the base is green

#### Scenario: A new run on the same base
- **WHEN** the step runs again after that merge and the join still conflicts on base commit `B`
- **THEN** the new `conflict` row, whose recorded branch head contains `B`, is acted on: the next step is `fix-train-head`

#### Scenario: A row whose recorded commits cannot be read
- **WHEN** the current evidence holds a `conflict` or `fail:` row whose last cell holds no `(base <sha>, branch <sha>)`, or names a commit the repository does not hold
- **THEN** the row is acted on as written: the next step is `fix-train-head`

### Requirement: The simulated-head row goes stale with the evidence
The `train head` row SHALL be judged current or stale exactly as the rest of `evidence.md` is. The
base moving with no merge into the branch SHALL ask for no new run. Setting a failing row aside once
the branch merged its base is not staleness: a `pass` row stays current while the evidence does.

#### Scenario: The base moves alone
- **WHEN** the current evidence holds a passing `train head` row, and `origin/main` gets new commits the branch merges none of
- **THEN** the `train head` row stays current and no `verify` is asked

#### Scenario: A new product commit
- **WHEN** the branch gets a commit outside `openspec/` after the evidence was recorded
- **THEN** the evidence is stale and the next step is `verify`, carrying the simulated-head step again
