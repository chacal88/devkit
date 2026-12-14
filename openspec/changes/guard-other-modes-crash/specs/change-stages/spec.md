<!-- devkit-stage specs result=passed attempt=1 commit=0712f742614410be23ea95100314a1acdedcd430 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The product-code gate looks at the sibling worktrees
When the checkout a write targets holds no active change, the product-code gate SHALL look at the
other worktrees of the repository and refuse a write to product code, a test file included, while a
sibling's single `devkit-lite` change on flow 3 has no approved `approval.md`, unless the checkout is on the archive branch of its own
archived change ("A checkout on its own archive branch is not held by a sibling's change"); the reason SHALL name the
missing plan approval, the sibling and the path it judged. Planning paths and the ADR author's decision
records SHALL stay open, and a write SHALL stay open when no sibling asks for an approval.

#### Scenario: A sibling's change before its plan approval
- **WHEN** a checkout holds no active change and is not on the `chore/archive-<id>` branch of an `<id>` in its archive, a sibling worktree holds a `devkit-lite` change on flow 3 with no `approval.md` or one not APPROVED, and the main session, an agent or a shell command writes product code or a test file in the first checkout
- **THEN** the write is refused, and the reason names the missing plan approval, the sibling worktree and the path it judged (`Judged: src/a.ts.` for an edit or a shell write of `src/a.ts`, `Judged: the files this patch writes.` for a patch it cannot read)

#### Scenario: A sibling's change after its plan approval
- **WHEN** the sibling's `approval.md` says `- Status: APPROVED` and the same write is made
- **THEN** the write is allowed

#### Scenario: Nothing in a sibling asks for an approval
- **WHEN** the repository has no other worktree, or the sibling has no change, a `devkit` change, a change on flow 1 or 2, or several changes
- **THEN** the write is allowed, as before

#### Scenario: Planning paths stay open
- **WHEN** the sibling's change has no approval and the write targets a path under `openspec/` or `.claude/`, or a decision record written by the ADR author
- **THEN** the write is allowed

## ADDED Requirements

### Requirement: A checkout on its own archive branch is not held by a sibling's change
The product-code gate SHALL NOT refuse a write for a sibling worktree's change when the checkout's own
git branch is `chore/archive-<id>` and its `openspec/changes/archive/` holds a folder `<date>-<id>`.
The branch SHALL be read from git, whatever `DEVKIT_BRANCH` names. Every other checkout with no active change SHALL be judged by the sibling worktrees as before.

#### Scenario: The checkout of an archive branch
- **WHEN** the sibling's change has no approval, the checkout is on `chore/archive-old` and its `openspec/changes/archive/` holds `2026-12-01-old`, and an edit or a shell command writes `src/a.ts` there
- **THEN** the write is allowed

#### Scenario: An archive branch whose archive lacks the change, and another branch
- **WHEN** the checkout is on `chore/archive-old` with no `old` in its archive, or on `other` or `wip/chore/archive-old` with `2026-12-01-old` archived, and the same write is made
- **THEN** the write is refused as before

#### Scenario: DEVKIT_BRANCH does not name the branch
- **WHEN** the checkout is on `other` with `2026-12-01-old` archived and `DEVKIT_BRANCH` is `chore/archive-old`, and the gate judges a write of `src/a.ts`
- **THEN** the write is refused as before

### Requirement: A crash of the edit hook blocks the write where devkit is adopted or adoption cannot be told
When the hook on file edits fails on an error it did not catch, it SHALL exit 2, which blocks the
write, when the session's project opted in to devkit or asking that fails, and exit 1 when the
session's project clearly did not opt in. Its stderr SHALL be one line, `devkit guard: <error
message>`, with no stack trace. `DEVKIT_BYPASS=1` SHALL still let the write through, and a refusal or
an allowed write keeps its own exit and message.

#### Scenario: A crash in an opted-in project
- **WHEN** the session's folder is in a project whose `openspec/config.yaml` selects `devkit` or `devkit-lite`, and the payload's `file_path` is the number 5
- **THEN** the hook exits 2 and its stderr is the one line `devkit guard: ` followed by the error's message

#### Scenario: Adoption that cannot be told
- **WHEN** the payload's `cwd` is the number 5, or the session's project has an `openspec/config.yaml` that is a folder, and judging the write throws
- **THEN** the hook exits 2 with one `devkit guard:` line

#### Scenario: A project that did not opt in
- **WHEN** the session's folder has no project root, or a project with no `openspec/config.yaml` or one whose `schema:` is `spec-driven`, and judging the write throws
- **THEN** the hook exits 1 with one `devkit guard:` line

#### Scenario: A payload that is not an object
- **WHEN** the payload is the JSON `null`
- **THEN** the hook exits 2 when it runs in the folder of an opted-in project, and 1 in a folder with no project root

#### Scenario: The bypass and the normal paths
- **WHEN** the hook runs with `DEVKIT_BYPASS=1` on a crashing payload, or judges a write it allows, or one it refuses
- **THEN** it exits 0 and prints nothing for the bypass and the allowed write, and exits 2 with the refusal's own message for the refused one
