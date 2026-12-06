<!-- devkit-stage tasks result=passed attempt=1 commit=6b433bf0094fc89d72ec2599697872ba2cc39838 -->
# Tasks

Change: `merge-setup-at-base` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/change-delivery/spec.md`, `release.md`). Plan base: `6b433bf`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5, with the decisions D-1 to D-5).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed below. Not edited: `CLAUDE.md`, `plugins/openspec/skills/ship-change/SKILL.md`,
`plugins/openspec/hooks/project-loop.mjs`, `plugins/openspec/hooks/train-loop.mjs`,
`plugins/openspec/hooks/guard.mjs`, `scripts/git-fake.mjs`, `scripts/test-map.json`,
`plugins/openspec/hooks/test-fixtures.mjs`, `plugins/openspec/hooks/deliver-check-fixtures.mjs`,
`docs/adr/coordination-cleanup.md`, and every existing test (each new test is added beside them; no test
file is added). No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR:
`release.md` carries the release (ADR 0034). Every new test's name starts `merge-setup-at-base T<n>` and
its comment line above it names its invariant, its layer and its suite, as the table below does.

Test runs on this Mac: before each run check `df -h /`; run no suite file while
`/var/tmp/devkit-suite/whole-suite.lock` exists, and check again after each run; prefix every command
that runs tests with `env TMPDIR=/var/tmp/devkit-suite` (for example `env TMPDIR=/var/tmp/devkit-suite
node scripts/test-suite.mjs --own-files --direct`); run it as a background command of the tool, never
with a shell `&`, with no other suite on the machine; run every test file through `node
scripts/test-suite.mjs`, never bare `node --test`. No whole-suite run. Save each gate's output, as
printed, under `openspec/changes/merge-setup-at-base/proof/`. Leave no scratch file in the tree, and end
every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `workflow-only-at-base-updates` | 1.1, 1.2, 2.1, 2.2, 2.4, 2.5, 2.8 |
| AC-2 | `other-fact-keeps-stop` | 1.1, 1.2, 2.1, 2.4 |
| AC-3 | `no-base-ref-keeps-stop` | 1.1, 1.2, 2.1, 2.4 |
| AC-4 | `no-pr-keeps-stop` | 2.1, 2.2, 2.4, 2.6 |
| AC-5 | `at-base-field` | 1.1, 1.2, 1.3, 1.4 |
| AC-6 | `both-phases` | 2.1, 2.2, 2.4, 2.8 |
| AC-7 | `consumer-files-alone` | 2.3, 2.4, 2.7, 2.8 |

## The how

**H-1 `mergeSetup`** (`plugins/openspec/hooks/merge-setup.mjs`). The private `committedAtHead(root,
path)` becomes `committedAt(root, rev, path)`, which runs `execGit(['cat-file', '-e',
`${rev}:${path}`], { cwd: root, stdio: 'ignore' })` and answers true or false as today; its one caller
passes `'HEAD'`. In `mergeSetup`, the workflow line keeps its text and its place in the table order, and
after `missing` is complete the answer gains `atBase: true` when, and only when, the workflow is absent at
`HEAD`, `missing` has that one entry, and `committedAt(root, `origin/${defaultBranch}`, WORKFLOW_PATH)`
is true. The key order of the answer is `ok`, `missing`, `defaultBranch`, `atBase`; with no `atBase` the
answer is exactly what it is today. The comment above the function names the field: `{ ok, missing[],
defaultBranch, atBase?, error? }`, `atBase` when the workflow at HEAD is the only missing fact and the
local `origin/<default branch>` holds it (merge-setup-at-base). No `git fetch`, no new import.

**H-2 The two rows** (`plugins/openspec/hooks/deliver-check.mjs`). One module-level helper serves both
sites (D-5):

- `setupStep(setup, update)`, beside `archiveNext`, answers a step object as the local `step` helpers do
  (`{ step, reason, ...extra }`). With `setup.atBase` and an `update` (`{ number }`), it answers
  `update-branch` with the reason `${WORKFLOW_PATH} is on origin/${setup.defaultBranch} and not on this
  branch; update PR #${number} from ${setup.defaultBranch}` and `{ number }`. Otherwise it answers
  `stop-merge-setup` with `{ missing: setup.missing }` and the reason `merge mode needs the repository
  prepared: ${setup.missing.join('; ')}`, followed, only with `setup.atBase`, by `; the branch must merge
  origin/${setup.defaultBranch}, which holds ${WORKFLOW_PATH}`. Without `atBase` the stop is byte for
  byte today's.
- The change phase (the row at `nextStep`'s `if (merge && state.setup && !state.setup.ok)`, after the
  plan-approval stops): it returns `setupStep(state.setup, update)`, where `update` is `{ number:
  state.pr.number }` when `!train`, the change has no release note (`!(state.release?.applies &&
  state.release.noted)`), `state.pr?.state === 'OPEN'`, `it(5).status !== 'blocked'`,
  `!it(5).details.ahead` and `!(it(5).details.uncommitted ?? []).length`; else `null`.
- The archive phase (row P2 of `archiveNext`, the same condition): it returns `setupStep(state.setup,
  update)`, where `update` is `{ number: a.pr.number }` when `!train` (`state.train`),
  `a.pr?.state === 'OPEN'`, `a.pr.headRel === 'same'`, `!a.dirty.length` and `a.pr.mergeable !==
  'CONFLICTING'`; else `null`. (`train` is read from `state.train` at this row, as the later rows of
  `archiveNext` read it.)
- The import of line 12 adds `WORKFLOW_PATH` to its `./merge-setup.mjs` names. Nothing else changes:
  `checksToWatch`, `describeNext`, the summaries, the exit codes and the JSON `merge.setup` object
  (`{ ok, missing }`) are as today.

**H-3 The decisions.**

- D-1: `atBase` is read only when the workflow is the one missing fact, so a repository missing a setting
  pays no extra `git` call and a stop for a setting never turns into a base merge (requirements, question
  1).
- D-2: a train project keeps the stop, with the base-merge reason. ADR 0022 decision 2 and the flow
  page's train section ("`ready`, `update-branch`, `enable-auto-merge` and `wait-merge` are never
  returned for a change of it"; row P3f "is never returned") forbid `update-branch` there, and reading
  the base's workflow as proof is out of scope (requirements, Out of scope).
- D-3: a change with a release note keeps the stop, with the base-merge reason. The requirement "With no
  train the release is assigned by one step before the merge" answers `assign-release` in place of
  `update-branch` for a branch behind its base; this row sits before the release rows N1 to N4, which
  judge whether the note can be assigned, so it gives neither step. An archive has no such rule (its
  P3f is a plain `update-branch`), so the archive row does not read the note.
- D-4: `update-branch` is given only on a pull request the local head holds: the step ends with `git
  pull --ff-only` (the `ship-change` row), which fails on a local head ahead of the PR head. The guards
  are those of the rows that give `update-branch` today: row 15a of the change phase (`!ahead`, no
  uncommitted file in the change folder, item 5 not blocked) and the P3b to P3d order of the archive
  phase (no conflict, head the same, nothing uncommitted).
- D-5: one helper, `setupStep`, builds both the stop and the update at both sites, so the base-merge
  reason exists once.

**H-4 The flow page** (`docs/openspec-flow.md`; no test reads these lines, see the table below).

- `## The delivery contract`, the preflight table, its row `| The workflow is committed |`: the third cell
  becomes `absent at `HEAD` (a file only in the working tree does not count); when it is the only missing
  fact and the local `origin/<default branch>` holds it (`git cat-file -e`, no fetch), the answer also
  carries `atBase: true` and the step is `update-branch` where the rule below allows it`.
- The `**Steps**` bullet: `stop-merge-setup` (`missing` lists what the preflight found)` becomes
  `` `stop-merge-setup` (`missing` lists what the preflight found; when only the base holds the workflow,
  the reason adds `the branch must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml`) ``,
  and `` `update-branch` (item 5 is open only because the PR is behind its base) `` becomes ``
  `update-branch` (item 5 is open only because the PR is behind its base; or, in place of
  `stop-merge-setup`, the workflow is the only missing setup fact and `origin/<default branch>` holds it,
  the PR is open at the local head with nothing uncommitted and no conflict, the project runs no train and
  the change has no release note) ``.
- `### After the merge: the archive steps`, the row table: after the `| P2 |` row add `| P2a | in place of
  P2: `merge`, no train, the workflow the only missing setup fact and on `origin/<base>`, archive PR open
  at the local head, nothing uncommitted, no conflict | `update-branch` | `number` |`.
- `## Troubleshooting`, the row `| `blocked: merge setup (...)` |`: the second cell gains, before its
  closing `|`, `; when the default branch holds the workflow and this branch does not, the reason says the
  branch must merge `origin/<base>`` and the third cell gains `; or merge `origin/<base>` into the
  branch`.

**H-5 The tests.** Every new test is in an existing file and uses that file's fixtures; a helper a test
file needs is local to it. Shared values, local to each file that needs them: `WF_LINE =
'.github/workflows/devkit-reviews.yml is not committed; run the GitHub step of /devkit setup to configure
it'` and `AT_BASE = { ok: false, missing: [WF_LINE], defaultBranch: 'main', atBase: true }`. The base
state "the workflow only on the base" is made with git, never by hand: commit the workflow, `git
update-ref refs/remotes/origin/main <that commit>`, then `git rm -q .github/workflows/devkit-reviews.yml`
and commit on the branch. No fixture configures a remote named `origin`, so a fetch would fail: a test that
passes proves the read is local.

| T | File (suite) | Layer | AC | Invariant (what the test asserts) |
|---|---|---|---|---|
| T1 | `merge-setup.test.mjs` | `mergeSetup`, the preflight | AC-1, AC-5 | `prepared()` with the workflow only on `origin/main`: the answer deep-equals `{ ok: false, missing: [WF_LINE], defaultBranch: 'main', atBase: true }`, and the `gh` calls are the three of the all-met test, no more |
| T2 | `merge-setup.test.mjs` | `mergeSetup` | AC-2, AC-5 | auto-merge off with the workflow only on `origin/main`, and again with the workflow on neither: `missing` lists both facts in table order and `'atBase' in r` is false |
| T3 | `merge-setup.test.mjs` | `mergeSetup` | AC-2, AC-5 | with the workflow at `HEAD`, each of the three other facts missing alone (auto-merge off, the method off, no rule) gives no `atBase` |
| T4 | `merge-setup.test.mjs` | `mergeSetup` | AC-3, AC-5 | workflow absent at `HEAD` with no `refs/remotes/origin/main`, and with `origin/main` at a commit without the file: `missing` is `[WF_LINE]`, `ok` false, no `atBase` |
| T5 | `merge-setup.test.mjs` | `mergeSetup` | AC-5 | unreadable settings (`gh: connection reset`) with the workflow only on `origin/main`: the answer deep-equals today's failure `{ ok: false, missing: [error + POINTER], error }` |
| T6 | `deliver-check-merge-mode.test.mjs` | `nextStep`, change phase | AC-1, AC-6 | `metState({ setup: AT_BASE })` gives `['update-branch', 12]` and a reason naming `origin/main`; with phase 1 still open (`withItem(1, 'open', {}, { setup: AT_BASE, phases: [{ n: 1, open: ['1.1'], gate: null }] })`) too |
| T7 | `deliver-check-merge-mode.test.mjs` | `nextStep`, change phase | AC-2, AC-4 | `AT_BASE` with `pr: null` and item 5 `{ none: true }`, and with the PR `CLOSED`: `stop-merge-setup`, `missing` deep-equals `[WF_LINE]`, the reason ends with `the branch must merge origin/main, which holds .github/workflows/devkit-reviews.yml`; the same setup without `atBase` stops with no `must merge` in the reason |
| T8 | `deliver-check-merge-mode.test.mjs` | `nextStep`, change phase | AC-4 (D-2) | `metState({ setup: AT_BASE, train: { left: null, onTrain: null } })`: `stop-merge-setup` with the base-merge reason, never `update-branch` |
| T9 | `deliver-check-merge-mode.test.mjs` | `nextStep`, change phase | AC-4 (D-3) | `metState({ setup: AT_BASE, release: { applies: true, noted: true, base: 'main' } })`: `stop-merge-setup` with the base-merge reason; control `release: { applies: false }` gives `update-branch` |
| T10 | `deliver-check-merge-mode.test.mjs` | `nextStep`, change phase | AC-1 (D-4) | with `AT_BASE`: item 5 open `{ ahead: true }`, item 5 open `{ uncommitted: ['openspec/changes/feat/x.md'] }` and item 5 blocked `{ conflict: true }` each give `stop-merge-setup`; control item 5 open `{ behind: true }` gives `['update-branch', 12]` |
| T11 | `deliver-check-merge-mode.test.mjs` | the collector and the CLI, change phase | AC-1, AC-3, AC-4, AC-6 | `shipRepo({ ship: 'merge' })`, the workflow only on `origin/main` (`main` holds it), `pr-view` open at the head with `PR_BODY`, `pr-checks` `[check('build', 'pass')]`, `api-graphql` `conversation({})`: `collectState(...).setup.atBase` is true; `nextStep` is `['update-branch', 12]`; the CLI's JSON `next` is `update-branch` 12, `merge.setup` deep-equals `{ ok: false, missing: [WF_LINE] }`, the human output has `next: update-branch PR #12`, and no `gh pr merge` call (`noMergeCall`). Variants: no `origin/main` ref, and `origin/main` at the branch head without the file, give `stop-merge-setup` with no `must merge`; no PR (`pr-view` as `shipRepo` leaves it) gives `stop-merge-setup`, exit 2, and `next: stop-merge-setup: ` with the base-merge reason |
| T12 | `merge-setup.test.mjs` | the consumer download boundary | AC-1, AC-7 | `deliver-check.mjs`, `guard.mjs` and `merge-setup.mjs` copied alone into a `tmpFolder`, run as `deliver-check.mjs feat --json` on T11's state: no `ERR_MODULE_NOT_FOUND` or `Cannot find module` in stderr, and `next` is `update-branch` 12 |
| T13 | `deliver-check-merge-mode.test.mjs` | the CLI's `--watch`, change phase | AC-1 | T11's state with `pr-checks` pending (exit 8, `check('e2e', 'pending')`) and `--watch=1`: `next.step` is `update-branch` and no `gh pr checks ... --watch` call was made |
| T14 | `deliver-check-archive-phase.test.mjs` | the archive rows through the collector | AC-1, AC-6 | `onArchiveBranch()`, then the workflow removed and committed on `chore/archive-feat` (`origin/main` from `pm` holds it), `ARCHIVE_PRS` one open `archivePrJson({ headRefOid: head })`: `t.next()` is `['update-branch', 13]`, the JSON summary `merged: archive step update-branch`, `merges(t)` empty |
| T15 | `deliver-check-archive-phase.test.mjs` | the archive rows | AC-4, AC-6 | T14's state with no archive PR: `stop-merge-setup` with the base-merge reason, summary `blocked: merge setup`, exit 2 |
| T16 | `deliver-check-archive-phase.test.mjs` | the archive rows | AC-1 (D-4) | T14's state with the PR head at the commit before the removal (local ahead), with an uncommitted file, and with `mergeable: 'CONFLICTING'`: each gives `stop-merge-setup` with the base-merge reason |
| T17 | `delivery-train-archives.test.mjs` | the archive rows of a train project, pure | AC-4, AC-6 (D-2) | `{ ...archiveState(), setup: AT_BASE }` gives `stop-merge-setup` with the base-merge reason; control `{ ...archiveState(), train: null, setup: AT_BASE }` gives `['update-branch', 30]` |

**Existing tests that pin what this change touches.** The plan searched every `*.test.mjs`, `*.test.tsx`,
`*-fixtures.mjs` and `scripts/*.py` by literal output (`stop-merge-setup`, `merge setup`, `merge mode needs
the repository prepared`, `is not committed`, `update-branch`, `merge-setup-missing`) and by field name
(`.setup`, `setup:`, `setup.ok`, `setup.missing`, `defaultBranch: 'main'`, `atBase`, `mergeSetup(`), and
the flow page's edited lines by their text (`open only because the PR is behind`, `| P2 |`, `The workflow
is committed`, `absent at \`HEAD\``, `blocked: merge setup (...)`). None is edited; the implementer runs
the same search again in task 2.6 and adds a row for any new hit.

| Existing test (file) | What it pins | Effect of this change |
|---|---|---|
| `mergeSetup: all four facts met is ok, with the default branch and the exact gh calls (AC-6)` (`merge-setup.test.mjs`) | the whole answer `{ ok: true, missing: [], defaultBranch: 'main' }` and the three `gh` calls | no `atBase` and no extra `gh` call when the workflow is at `HEAD`; passes |
| `mergeSetup: each fact missing alone ...`, `several facts missing ...`, `the merge method ...`, `classic ...`, `404 or 403 ...`, `any other gh error ...`, `gh missing from PATH ...` (`merge-setup.test.mjs`) | `ok`, `missing` (text, order), `error` | unchanged fields; `gitRepo` has no `origin/main`, so no `atBase`; pass |
| `workflow (the setup template): downloads the checker ...`, `... run from only the files the template downloads`, `release-note AC-9 boundary ...` (`merge-setup.test.mjs`) | the three downloaded files, and that they run alone | no new import (AC-7); pass |
| `plan and pr modes: ... no merge facts (design D6)` (`deliver-check-merge-mode.test.mjs`) | `state.setup` undefined outside merge mode, the report's keys | unchanged; passes |
| `merge mode through the collector: the settings are read and state carries setup ...` (`deliver-check-merge-mode.test.mjs`) | `s.setup` deep-equals `{ ok: true, missing: [], defaultBranch: 'main' }` | the workflow is at `HEAD`; passes |
| `metState` (`deliver-check-merge-mode.test.mjs`, used by rows 0b, 3a, 15a, 17a, 21, AC-2) | default `setup: { ok: true, ... }` | unchanged; pass |
| `nextStep row 0b: ... 'a stop: setup missing'` (`deliver-check-merge-mode.test.mjs`) | `setup: { ok: false, missing: ['m'] }` gives `disable-auto-merge` first | no `atBase`, and row 0b precedes; passes |
| `nextStep row 3a: merge setup missing stops after the approval stops and before any work (AC-6)` (`deliver-check-merge-mode.test.mjs`) | `[step, missing]` and `/\/devkit setup/` in the reason; the order after `stop-branch` and `stop-not-approved` | no `atBase`: the reason is byte for byte today's; passes |
| `nextStep row 15a: behind the base ...`, `merge mode: a PR behind its base is update-branch ...` (`deliver-check-merge-mode.test.mjs`) | `update-branch` 12 for a PR behind its base | row unchanged; pass |
| `merge setup stops: each missing piece goes through collectState and the CLI ... (AC-6)` (`deliver-check-merge-mode.test.mjs`), case `workflow not committed` | `stop-merge-setup`, exit 2, `blocked: merge setup`, `j.merge.setup.ok` false and its `missing` text | `shipRepo` sets no `origin/main` and no open PR, so no `atBase` and no update; passes |
| `merge setup stops: merge_method rebase ...`, `... an unreadable repository fails closed ...`, `merge mode keeps the human plan gate ...` (`deliver-check-merge-mode.test.mjs`) | `stop-merge-setup` for a setting; the approval stop first | no `atBase`; pass |
| `merge mode: 8/8 with auto-merge off ... and the merge object (AC-2, AC-8)` (`deliver-check-merge-mode.test.mjs`) | `j.merge` deep-equals `{ method, setup: { ok: true, missing: [] }, ... }` | the JSON adds no key; passes |
| `P2: merge mode with the repository not prepared stops at stop-merge-setup ...` (`deliver-check-archive-phase.test.mjs`) | `['blocked: merge setup', 'stop-merge-setup']`, exit 2 | auto-merge off, no `atBase`; passes |
| `P3f, P3g, P3h: merge mode — BEHIND updates the branch ...` (`deliver-check-archive-phase.test.mjs`) | `update-branch` 13 for an archive PR behind its base | row unchanged; passes |
| `field-fixes 9 watch: ...` (five tests, `deliver-check-cli.test.mjs`) | the watch at `stop-merge-setup` and its absence | their setup misses the rule (`rules: []`), never `atBase`; pass |
| `format: ship-change names every next.step ...`, `format: ship-change enables auto-merge ... row('stop-merge-setup') ... row('update-branch')` (`deliver-check-cli.test.mjs`) | the step names and the `ship-change` rows | no new step and no skill edit; pass |
| `stop-plan-approval: the row sits after stop-not-approved and before the merge setup stop` (`deliver-check-items.test.mjs`) | the approval stop before the setup row | order unchanged; passes |
| `archiveState` (`delivery-train-archives.test.mjs`) | `setup: { ok: true, missing: [] }` in the train archive rows | unchanged; pass |
| the stop rows table (`delivery-row.test.mjs`, line 36) | `stop-merge-setup` maps to `stop` and `blocked: S: R` | unchanged mapping; passes |
| `rowOf('stop-merge-setup')` cases (`change-loop-next.test.mjs` 516 to 534 and 1209; `change-loop-remote-state-budget.test.mjs` 922 and 984; `roadmap-loop-conductor.test.mjs` 1218 and 1250) | the loop's reading of a synthetic `stop-merge-setup` row and the `merge-setup` / `merge-setup-missing` message keys | synthetic rows, step names unchanged; pass |
| `merge-setup-missing` (`project-loop-next.test.mjs` 331 and 346; `project-loop-rounds.test.mjs` 347) | `project-loop.mjs` reads `mergeSetup`'s `ok` and `missing` | those fields unchanged; pass |
| trunk-auto merge setup (`delivery-train-next.test.mjs` 184 and 329) | `train-loop.mjs` reads `ok` and `missing` | unchanged; pass |
| `the merge setup is missing` (`plugins/panel/hooks/screens.test.tsx` 172 to 174 and 824 to 827; `plugins/panel/hooks/panel.test.tsx` 826 to 830) | a synthetic blocked reason in the panel | not produced by the checker; pass (outside the suite's folders) |
| `push-after-refused-commit T10` and `T11` (`refused-commit.test.mjs`); `coordination-cleanup AC-8` (`release-note.test.mjs`) | the three downloaded files run alone; `deliver-check.mjs` loads only `node:` modules, `./guard.mjs` and `./merge-setup.mjs` | no new import (AC-7); pass |
| `post-merge-validate 3` (`change-loop-post-merge.test.mjs`), `stage-models AC-10` (`stage-models-spend.test.mjs`), the troubleshooting row of `release-tags.test.mjs` | other rows of the flow page's Troubleshooting table | the edited row is not one of them; pass |

**Estimate.** Optimistic 3 h, likely 5 h, pessimistic 8 h (most of it the two selective gates and the
real-git runs).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1 `mergeSetup` and T1 to T5 | 1 | Core, Testing | low |
| H-2 the two rows and T6 to T11, T13 to T17 | 2 | Core, Testing | medium |
| T12, the AC-7 check | 0.5 | Testing | low |
| H-4 the flow page | 0.5 | Documentation | low |
| Gates, files alone, real git | 1 | Testing | medium |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| The fake git answers `cat-file -e origin/main:<path>` differently from git | LOW × MEDIUM | task 2.8 runs the four touched files on real git |
| `python3 scripts/check.py` fails on this branch after a merge of `main` that still holds the unnumbered `docs/adr/coordination-cleanup.md` (it passes on the branch at the plan base; the refusal reads only the base branch) | LOW × HIGH (no gate passes) | the conducting session asks the coordinator before the gate; this change never edits that file |
| A sibling change edits `deliver-check.mjs` at the same rows | LOW × MEDIUM | the merge of the base before the last evidence (`CLAUDE.md`), with T6 to T17 run by name after it |
| An unset fake `gh` key makes T11 stop at another row first | LOW × LOW | T11 sets `pr-view`, `pr-checks` and `api-graphql` as `driveToReady` does, and asserts `setup.atBase` before the step |

Assumptions: the fake git resolves `origin/main:<path>` in `cat-file -e` (`scripts/git-fake.mjs`,
`cmdCatFile` through `resolveObject`, which `git-fake.test.mjs` exercises with `main:a.txt`); `shipRepo` sets
no `origin/main` and no open PR, and `pm` sets `origin/main` to a `main` that holds the workflow
(`plugins/openspec/hooks/test-fixtures.mjs`); `onArchiveBranch` builds on `pm`
(`deliver-check-archive-fixtures.mjs`); `python3 scripts/check.py` passes on this branch at the plan base
(run while planning: `all checks passed`). Dependencies: none open.

## 1. `mergeSetup` reads the base's workflow

- [x] 1.1 Write T1 to T5 (H-5) in `plugins/openspec/hooks/merge-setup.test.mjs`, after the test `mergeSetup: gh missing from PATH fails closed`, importing `git` from `./test-fixtures.mjs` beside the names it imports. Run the file before H-1: T1 fails (no `atBase`) and T2 to T5 pass. Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/merge-setup.test.mjs` exits 1 naming T1 only; output in `proof/red-1.txt`.
- [x] 1.2 Make the H-1 edit in `plugins/openspec/hooks/merge-setup.mjs`. Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/merge-setup.test.mjs` green; `git diff origin/main -- plugins/openspec/hooks/merge-setup.mjs` adds no `import` line and no `fetch`.
- [x] 1.3 Mutation proof of the guard: by hand, drop the `missing` has-one-entry condition from H-1 and run the file (T2 fails), then restore it. Check: the red run's summary line in `proof/mutation-1.txt`; `git diff origin/main -- plugins/openspec/hooks/merge-setup.mjs` equals the H-1 edit.
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (run with the `env TMPDIR=/var/tmp/devkit-suite` prefix, as stated above); output in `proof/gate-1.txt`; covers AC-2, AC-3, AC-5.

## 2. The delivery checker updates the branch, and the documents say so

- [x] 2.1 Write T6 to T11 and T13 (H-5) in `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`, at the end of the section `merge mode: the stops and the summary through the real collector (auto-merge 2.5, 2.6)`, with `WF_LINE` and `AT_BASE` local to the file. Run the file before H-2: T6, T9's control, T10's control, T11 and T13 fail; T7, T8 and T9 fail on the base-merge reason. Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` exits 1 naming only new tests; output in `proof/red-2a.txt`.
- [x] 2.2 Write T14 to T16 in `plugins/openspec/hooks/deliver-check-archive-phase.test.mjs`, after the test `P2: merge mode with the repository not prepared stops at stop-merge-setup ...`, and T17 in `plugins/openspec/hooks/delivery-train-archives.test.mjs`, after its last `P3 A` test, each with its own `WF_LINE` and `AT_BASE`. Run both files before H-2: only the new tests fail. Check: both runs exit 1 naming only new tests; output in `proof/red-2b.txt`.
- [x] 2.3 Make the H-2 edit in `plugins/openspec/hooks/deliver-check.mjs`. Check: the three files of 2.1 and 2.2 green when each runs alone; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` adds no `import` line other than the `WORKFLOW_PATH` name in the existing `./merge-setup.mjs` import (AC-7).
- [x] 2.4 Write T12 in `plugins/openspec/hooks/merge-setup.test.mjs`, after the test `release-note AC-9 boundary: ...`, building T11's state with `shipRepo`, `prJson`, `PR_BODY`, `check` and `conversation` (import what the file lacks from `./test-fixtures.mjs` and `./deliver-check-fixtures.mjs`). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/merge-setup.test.mjs` green.
- [x] 2.5 Mutation proofs of the guards, each by hand, run, restored: drop `!train` from the change row (T8 fails), the note condition (T9 fails), `!it(5).details.ahead` (T10 fails), `a.pr.headRel === 'same'` (T16 fails), `!train` from the archive row (T17 fails), and the base-merge suffix (T7 fails). Check: each red run's summary line in `proof/mutation-2.txt`; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` equals the H-2 edit.
- [x] 2.6 Make the four H-4 edits in `docs/openspec-flow.md`, and run the search of "Existing tests that pin what this change touches" again over the edited tree, adding a row above for any hit not listed. Check: `python3 scripts/check.py` green; `grep -n "P2a" docs/openspec-flow.md` prints the new row; the search's output in `proof/pinned-search.txt`.
- [x] 2.7 Each touched test file alone. Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/merge-setup.test.mjs`, then the same for `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`, `plugins/openspec/hooks/deliver-check-archive-phase.test.mjs` and `plugins/openspec/hooks/delivery-train-archives.test.mjs`, each green; outputs in `proof/alone.txt`.
- [x] 2.8 The touched test files on real git. Check: `env TMPDIR=/var/tmp/devkit-suite DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/merge-setup.test.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs plugins/openspec/hooks/deliver-check-archive-phase.test.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs` green; output in `proof/real-git.txt`; covers AC-1, AC-6 and AC-7 on git itself.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (run with the `env TMPDIR=/var/tmp/devkit-suite` prefix, as stated above); output in `proof/gate-2.txt`; covers AC-1 to AC-7.

## Workflow follow-up

- The verifier records each selective gate part as its own `pass` row in `evidence.md`, with its
  `selected` and `suite:` lines (`CLAUDE.md`), and the real-git run of 2.8 as its own row, before review
  round 1.
- A merge of `main` after the plan (a sibling's landing) that moves a row this plan names
  edits `proposal.md` and `tasks.md` in the same commit; after it T6 to T17 run again by name
  (`--test-name-pattern="^merge-setup-at-base T"`).
- D-3 is a decision of this plan the coordinator may revisit: a change with a release note keeps the
  stop. Answering `assign-release` there is a follow-up, not this change.
- The `ship-change` stop row reports `next.missing`, not the reason, so a session that follows it shows
  the setup line without the base-merge words; changing that row is a follow-up.
