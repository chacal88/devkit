<!-- devkit-stage specs result=passed attempt=1 commit=740c1dc82c2ef2188e10e3ecd445b8c15d49815f -->
# Spec Delta

## ADDED Requirements

### Requirement: A change with a release note assigns its release when only the base holds the reviews workflow
In `merge` mode with no delivery train, for a change with a release note whose one missing merge setup fact is the reviews workflow, held by the local `origin/<default branch>`, the delivery checker SHALL answer `assign-release` in place of `stop-merge-setup`, before any work, when the pull request is open at the local head, nothing is uncommitted, it has no conflict with its base and no release row blocks the release.

#### Scenario: The noted change's pull request
- **WHEN** a change with a release note, in `merge` mode with no train, has auto-merge, its merge method and the required `devkit-reviews` rule allowed, `.github/workflows/devkit-reviews.yml` absent at the branch's head and present on the local `origin/main`, its pull request #12 open at the local head, nothing uncommitted, no conflict and a release not yet assigned
- **THEN** the next step is `assign-release` with `number` 12, `base` `main`, the change's `branch` and the command `release-merge.mjs --assign --base main --json`, with no `conflict` field, and the JSON `merge.setup` object is `{ "ok": false, "missing": [...] }` with the workflow's line as before

#### Scenario: Tasks still open
- **WHEN** the change of the first scenario still has an unticked task in its first phase
- **THEN** the next step is the same `assign-release`, not `implement`

#### Scenario: A release assigned before the base moved
- **WHEN** the change of the first scenario holds a release assigned on an earlier base
- **THEN** the next step is the same `assign-release`

#### Scenario: A change with no release note
- **WHEN** the change of the first scenario has no release note, or its project names no `devkit.release_tag`
- **THEN** the next step is `update-branch` with `number` 12, as before

### Requirement: A change's held release keeps the merge setup stop
When a change with a release note in `merge` mode with no train has the reviews workflow as its one missing setup fact, held by the local `origin/<default branch>`, and an open pull request at the local head, but a file outside `openspec/` is uncommitted or a release row blocks its release, the next step SHALL stay `stop-merge-setup`, with `missing` unchanged and the reason ending `the branch must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml`.

#### Scenario: A release line edited by hand
- **WHEN** the change's branch changes a release line by hand
- **THEN** the next step is `stop-merge-setup` with that reason, neither `assign-release` nor `blocked`

#### Scenario: A cited ADR the base has not numbered
- **WHEN** the change cites `ADR [<slug>]` of a record the base has not numbered
- **THEN** the next step is `stop-merge-setup` with that reason

#### Scenario: A release that cannot be computed
- **WHEN** the note cannot be read or the release cannot be computed
- **THEN** the next step is `stop-merge-setup` with that reason

#### Scenario: An uncommitted file outside the change folder
- **WHEN** a file outside `openspec/` is uncommitted
- **THEN** the next step is `stop-merge-setup` with that reason

## MODIFIED Requirements

### Requirement: A reviews workflow committed only on the base updates the branch
In `merge` mode with no delivery train, when the reviews workflow missing at the branch's head is the only fact the merge setup misses and the local `origin/<default branch>` holds that file, the delivery checker SHALL answer `update-branch` with the open pull request's number in place of `stop-merge-setup`, in the archive phase and for a change with no release note, when that pull request's head is the local head, nothing in it is uncommitted and it has no conflict with its base.

#### Scenario: The change's pull request
- **WHEN** a change with no release note in `merge` mode has auto-merge, its merge method and the required `devkit-reviews` rule allowed, `.github/workflows/devkit-reviews.yml` is absent at the branch's head and present on the local `origin/main`, and its pull request #12 is open at the local head
- **THEN** the next step is `update-branch` with `number` 12, and the JSON `merge.setup` object is `{ "ok": false, "missing": [...] }` with the workflow's line as before

#### Scenario: The archive's pull request
- **WHEN** the same repository is in the archive phase on `chore/archive-<id>`, the workflow is absent at that branch's head and present on the local `origin/main`, and the archive pull request #13 is open at the local head
- **THEN** the next step is `update-branch` with `number` 13

#### Scenario: Checks pending at the same state
- **WHEN** the change's pull request in the first scenario has a check pending and `deliver-check.mjs <id> --watch` runs
- **THEN** the next step is `update-branch` and no watch is started

### Requirement: The merge setup stop names the base merge when the base alone holds the workflow
When the workflow missing at the head is the only missing fact and the local `origin/<default branch>` holds it, but no pull request is open, the project runs a train, the local head is ahead of the pull request's head, the pull request's folder or tree has uncommitted files, or it conflicts with its base, the next step SHALL stay `stop-merge-setup`, with `missing` unchanged and a reason that says the branch must merge `origin/<base>`.

#### Scenario: No pull request yet
- **WHEN** a change has the workflow only on the local `origin/main` and no pull request
- **THEN** the next step is `stop-merge-setup`, `missing` names the workflow as before, and the reason ends with `the branch must merge origin/main, which holds .github/workflows/devkit-reviews.yml`

#### Scenario: A train project
- **WHEN** the project sets `devkit.delivery.train`, and a change or an archive has the workflow only on the local `origin/main` and an open pull request
- **THEN** the next step is `stop-merge-setup` with the same reason, never `update-branch`

#### Scenario: A change with a release note
- **WHEN** a change with a release note in a project with no train has the workflow only on the local `origin/main`, and it has no open pull request, its local head is ahead of its pull request's head, its change folder has an uncommitted file, or its pull request conflicts with its base
- **THEN** the next step is `stop-merge-setup` with the same reason, neither `update-branch` nor `assign-release`

#### Scenario: A local head the pull request does not hold
- **WHEN** the pull request is open but the local head is ahead of its head, its change folder (or, for an archive, its tree) has uncommitted files, or GitHub reports it in conflict with its base
- **THEN** the next step is `stop-merge-setup` with the same reason
