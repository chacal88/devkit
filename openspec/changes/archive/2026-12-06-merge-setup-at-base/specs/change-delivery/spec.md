<!-- devkit-stage specs result=passed attempt=1 commit=6b433bf0094fc89d72ec2599697872ba2cc39838 -->
# Spec Delta

## ADDED Requirements

### Requirement: A reviews workflow committed only on the base updates the branch
In `merge` mode with no delivery train, when the reviews workflow missing at the branch's head is the only fact the merge setup misses and the local `origin/<default branch>` holds that file, the delivery checker SHALL answer `update-branch` with the open pull request's number in place of `stop-merge-setup`, in the change phase and in the archive phase, when that pull request's head is the local head, nothing in it is uncommitted and it has no conflict with its base.

#### Scenario: The change's pull request
- **WHEN** a change in `merge` mode has auto-merge, its merge method and the required `devkit-reviews` rule allowed, `.github/workflows/devkit-reviews.yml` is absent at the branch's head and present on the local `origin/main`, and its pull request #12 is open at the local head
- **THEN** the next step is `update-branch` with `number` 12, and the JSON `merge.setup` object is `{ "ok": false, "missing": [...] }` with the workflow's line as before

#### Scenario: The archive's pull request
- **WHEN** the same repository is in the archive phase on `chore/archive-<id>`, the workflow is absent at that branch's head and present on the local `origin/main`, and the archive pull request #13 is open at the local head
- **THEN** the next step is `update-branch` with `number` 13

#### Scenario: Checks pending at the same state
- **WHEN** the change's pull request in the first scenario has a check pending and `deliver-check.mjs <id> --watch` runs
- **THEN** the next step is `update-branch` and no watch is started

### Requirement: The merge setup stop names the base merge when the base alone holds the workflow
When the workflow missing at the head is the only missing fact and the local `origin/<default branch>` holds it, but no pull request is open, the project runs a train, a change (not an archive) has a release note, the local head is ahead of the pull request's head, the pull request's folder or tree has uncommitted files, or it conflicts with its base, the next step SHALL stay `stop-merge-setup`, with `missing` unchanged and a reason that says the branch must merge `origin/<base>`.

#### Scenario: No pull request yet
- **WHEN** a change has the workflow only on the local `origin/main` and no pull request
- **THEN** the next step is `stop-merge-setup`, `missing` names the workflow as before, and the reason ends with `the branch must merge origin/main, which holds .github/workflows/devkit-reviews.yml`

#### Scenario: A train project
- **WHEN** the project sets `devkit.delivery.train`, and a change or an archive has the workflow only on the local `origin/main` and an open pull request
- **THEN** the next step is `stop-merge-setup` with the same reason, never `update-branch`

#### Scenario: A change with a release note
- **WHEN** a change with a release note in a project with no train has the workflow only on the local `origin/main` and an open pull request
- **THEN** the next step is `stop-merge-setup` with the same reason, neither `update-branch` nor `assign-release`

#### Scenario: A local head the pull request does not hold
- **WHEN** the pull request is open but the local head is ahead of its head, its change folder (or, for an archive, its tree) has uncommitted files, or GitHub reports it in conflict with its base
- **THEN** the next step is `stop-merge-setup` with the same reason

### Requirement: The base's workflow is read locally and only for the workflow fact
The merge setup SHALL read the base's workflow with a local `git cat-file -e origin/<default branch>:<workflow path>`, never fetching, and only when the workflow at the head is its one missing fact. Its answer SHALL carry `atBase: true` only when that read succeeds, and `ok`, `missing` and `defaultBranch` SHALL be what they are without the read.

#### Scenario: Another fact missing as well
- **WHEN** auto-merge is not allowed and the workflow is absent at the head, whether or not the local `origin/main` holds it
- **THEN** the answer lists both facts in `missing`, has no `atBase`, and the next step is `stop-merge-setup` without the base-merge reason

#### Scenario: Another fact missing alone
- **WHEN** the workflow is at the head and the merge method is not allowed
- **THEN** the answer has no `atBase` and the next step is `stop-merge-setup`

#### Scenario: No base ref, or no file on it
- **WHEN** the workflow is absent at the head and the repository has no local `origin/main`, or the local `origin/main` lacks the file
- **THEN** the answer has no `atBase`, and the next step is `stop-merge-setup` without the base-merge reason

#### Scenario: The settings cannot be read
- **WHEN** the repository settings cannot be read
- **THEN** the answer is the unreadable-settings failure as before, with no `atBase`

#### Scenario: The three downloaded files alone
- **WHEN** `deliver-check.mjs`, `guard.mjs` and `merge-setup.mjs` are copied alone into a folder and that `deliver-check.mjs` runs on the state of the first scenario of "A reviews workflow committed only on the base updates the branch"
- **THEN** it runs with no module-not-found error and answers `update-branch`
