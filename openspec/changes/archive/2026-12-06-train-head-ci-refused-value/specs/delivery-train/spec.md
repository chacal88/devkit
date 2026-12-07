<!-- devkit-stage specs result=passed attempt=1 commit=a9db51d8011664ad01d96c5d79d495f04c04a2df -->
# Spec Delta

## MODIFIED Requirements

### Requirement: CI asks for no simulated-head row and keeps it apart
The CI check `devkit-reviews` SHALL ask for no `train head` row. For a change the delivery checker
asks the row of (the train on for its devkit script, the key declaring a value the checker accepts,
the branch adding a record; the settings read from the checkout's `openspec/config.yaml`), a
`train head` row SHALL stand for no gate row in CI either. With the train on for a devkit script, a
value the delivery checker refuses SHALL fail the check in CI, item 1 naming the setting and the value.

#### Scenario: The simulated head's row alone in CI
- **WHEN** CI judges such a change whose evidence's only row for its gate command is a passing `train head` row
- **THEN** item 1 names the gate command as without a passing row and the check fails

#### Scenario: The gate row and no simulated-head row in CI
- **WHEN** CI judges such a change whose evidence holds the passing gate row and no `train head` row
- **THEN** item 1 is met by its gate rows and no `train head` row is asked

#### Scenario: A refused value in CI
- **WHEN** CI judges a change on a devkit script, with the train on and `train_head: "npm test`, its branch adding a record or not, and every other row of item 1 met
- **THEN** the check fails, and item 1 is open with a reason that names `devkit.delivery.train_head` and the value `npm test`, in the words the delivery checker refuses it with

#### Scenario: A value holding a pipe in CI
- **WHEN** CI judges a change on a devkit script, with the train on and `train_head: "npm test | tee out.txt"`, its branch adding a record or not
- **THEN** the check fails, and item 1's reason names `devkit.delivery.train_head` and the value `npm test | tee out.txt`

#### Scenario: A refused value with no train in CI
- **WHEN** CI judges a change in a project that declares no train and `train_head: "npm test`
- **THEN** it judges every row as it did before this change, and no reason names `devkit.delivery.train_head`

#### Scenario: Settings declared only on the branch
- **WHEN** CI judges a change whose branch adds a record and whose own commit declares the train and the key, the default branch declaring neither, and whose evidence's only row for its gate command is a passing `train head` row
- **THEN** item 1 names the gate command as without a passing row and the check fails

#### Scenario: No key, no train or no added record in CI
- **WHEN** CI judges a change with any of the three missing, the key, when declared, holding a value the delivery checker accepts
- **THEN** it judges every row as it did before this change
