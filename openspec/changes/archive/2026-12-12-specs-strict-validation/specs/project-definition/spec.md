<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: The project command opens a slice in a worktree of its own
`/devkit project <slice>`, in a project set up for devkit with the `claude` driver, SHALL create a
git worktree and a branch named after the slice from the default branch and an OpenSpec change of
that name on the `devkit-project` schema, reply with the slice and what comes next, and start the
first stage's conversation in the same session.

#### Scenario: A new slice
- **WHEN** `/devkit project billing` is typed and no change, slice, branch or worktree is named `billing`
- **THEN** a worktree on branch `billing` holds `openspec/changes/billing/` whose `.openspec.yaml` names `devkit-project`, the reply names the slice and the business stage, and the session asks the business phase's first question

#### Scenario: A name that cannot be used
- **WHEN** the name is not 2 to 48 lowercase letters and digits in words joined by single dashes, or a change, a branch or a worktree already has that name, here or as a branch on `origin` that holds no folder of that name
- **THEN** the reply says why in one plain sentence and nothing is created

#### Scenario: A slice folder already on the default branch
- **WHEN** `docs/design/billing/` exists on the default branch
- **THEN** the reply says the slice's folder already exists and to choose another name, and nothing is created

#### Scenario: A name already delivered
- **WHEN** `/devkit project billing` is typed and the slice `billing` is already delivered on the default branch
- **THEN** the reply says the slice is already delivered and to choose another name, and nothing is created

#### Scenario: The design pack is not enabled
- **WHEN** the project's `.claude/settings.json` (and `.claude/settings.local.json`) does not enable `devkit-design@devkit`
- **THEN** the reply names the pack and the setup step that enables it, and nothing is created

#### Scenario: A project not set up for devkit
- **WHEN** the project's schema is not `devkit` or `devkit-lite`, a setting is unknown, or the driver is `script`
- **THEN** the reply is the one `/devkit change` gives in that project, and nothing is created

#### Scenario: The CompozyOS driver
- **WHEN** `devkit.driver` is `compozy` and `/devkit project billing` is typed
- **THEN** the reply says in one plain sentence that `/devkit project` does not run on CompozyOS yet, and nothing is created or run

### Requirement: The project command claims the slice on the remote before it replies
In a repository with an `origin` remote, `/devkit project <slice>` SHALL claim the slice there
before it replies, as opening a change does: it commits the slice's folder naming the machine that
opened it and pushes the new branch by a push that only creates it.

#### Scenario: The claim is on the remote
- **WHEN** `/devkit project billing` opens the slice in a repository with an `origin` remote
- **THEN** `origin` has the branch `billing`, its last commit is `chore(openspec): open billing` and holds `openspec/changes/billing/.openspec.yaml` naming this machine's hostname up to its first dot and no number of places, the local branch `billing` is that same commit, and the worktree stays

#### Scenario: The machine's name comes before the recorded versions
- **WHEN** a slice is opened in a repository with an `origin` remote
- **THEN** in its `.openspec.yaml` the line naming the machine comes before the lines recording the pack and flow versions, which stay the last lines of the file

#### Scenario: A slice open on another machine
- **WHEN** `/devkit project billing` is typed while `origin` holds the branch `billing` with `billing`'s folder, whose metadata names `avel`
- **THEN** the open exits 3 with a reply that names `billing` and `avel` and says to continue it there or choose another name, writes no stage record, and leaves no worktree, folder or local branch `billing`

#### Scenario: A slice branch from before the claim
- **WHEN** `/devkit project billing` is typed while `origin` holds the branch `billing` with `billing`'s folder and no machine's name in it
- **THEN** the open exits 3, the reply names `billing` and says it is open on another machine, and nothing is created

#### Scenario: Two machines open one slice at once
- **WHEN** two clones of one repository open the slice `billing` at the same time against one `origin`
- **THEN** exactly one of them exits 0 and `origin`'s branch `billing` is its claim; the other exits 3 with the reply of a slice open on another machine and has no worktree, folder or local branch `billing`

#### Scenario: A push that fails for another reason
- **WHEN** the push of the claim fails for a reason other than the branch already existing on `origin`, for example a remote that refuses the new branch
- **THEN** the open exits 3 with the reply of a request it could not read, as a change's open does, `origin` has no branch `billing`, and the worktree, its folder and the local branch are removed as for any opening that fails half-way

#### Scenario: No remote
- **WHEN** a slice is opened in a repository with no `origin` remote
- **THEN** no commit is made, nothing is pushed, the slice's `.openspec.yaml` names no machine, and the slice is created as before

## REMOVED Requirements

### Requirement: The project command opens a slice
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The project command opens a slice in a worktree of its own", "The project command claims the slice on the remote before it replies"; every scenario of this requirement is under exactly one of them, unchanged.
