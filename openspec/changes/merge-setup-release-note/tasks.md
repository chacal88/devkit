<!-- devkit-stage tasks result=passed attempt=1 commit=740c1dc82c2ef2188e10e3ecd445b8c15d49815f -->
# Tasks

Change: `merge-setup-release-note` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [specs/change-delivery/spec.md](specs/change-delivery/spec.md),
[release.md](release.md)). Plan base: `740c1dc8` on branch `merge-setup-release-note` (`main` at `d38f61f0`).
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6, with the decisions D-1 to D-7).

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each task's
box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make
the approval stale, while any other edit of a plan file does. Notes on a task's result go to `evidence.md`
or `proof/`, never onto a task line.

## Working rules

- Work only in this change's own worktree, on branch `merge-setup-release-note`, with absolute paths. The
  implementer makes no design choice: every edit is fixed in H-1 to H-6; a case they do not settle stops
  the task and goes to the coordinator.
- Edited outside this change's folder: `plugins/openspec/hooks/deliver-check.mjs` (H-1 to H-4),
  `docs/openspec-flow.md` (H-5) and `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` (H-6). Not
  edited: every other test file, `plugins/openspec/hooks/deliver-check-fixtures.mjs`,
  `plugins/openspec/hooks/test-fixtures.mjs`, `plugins/openspec/hooks/merge-setup.mjs`,
  `plugins/openspec/hooks/release-merge.mjs`, `plugins/openspec/hooks/delivery-row.mjs`,
  `plugins/openspec/skills/ship-change/SKILL.md`, `scripts/test-map.json`,
  `plugins/openspec/hooks/test-suite.test.mjs`, `CLAUDE.md`, every ADR and every canonical spec. No test
  file and no script is added or moved, so the map needs no edit: `--own-files` selects by the map's
  existing keys `plugins/openspec/hooks/deliver-check.mjs`, `docs/openspec-flow.md` and the test file's own
  entry.
- No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md`
  carries the release (ADR 0034).
- Every test run goes through `node scripts/test-suite.mjs`, never bare `node --test`, never the whole
  suite, with `TMPDIR=/var/tmp/msrn` before the command (after `mkdir -p /var/tmp/msrn`) and
  `--concurrency=3` right after `scripts/test-suite.mjs`, as a background command of the tool, never with
  a shell `&`, and only once the coordinator has given the machine's slot (the conducting session asks
  `SLOT?` before it hands a task that runs tests, and before each of its own runs). The commands below are
  written without the prefix and the flag; the `evidence.md` row keeps the command as written here and
  names both in its result column.
- A file saved under `openspec/changes/merge-setup-release-note/proof/` keeps the extracted lines only:
  its first line `# <command> at <git rev-parse HEAD>`, then the failing tests' names, the `selected`
  lines, the `suite:` line or the real run's case lines, as the task says, and its last line
  `# exit <code>`; never the raw log, and every absolute path of the worktree written `<repo>`
  (`grep -rlF "$HOME" openspec/changes/merge-setup-release-note/proof/` prints nothing).
- Leave no scratch file in the tree; end every task with `git status --short`.

## The how

**H-1 One builder of `assign-release`** (`plugins/openspec/hooks/deliver-check.mjs`). Right after the
function `setupStep`, add a module-level function, with its comment:

```js
// The `assign-release` step of a change with a release note (release-at-merge D-8), built here for rows N5 and N6 and for the merge setup
// row (merge-setup-release-note): the pull request's number, the release base, the change's branch and the release step's command.
function assignStep(state, base, reason, extra = {}) {
  const step = (name, why, more = {}) => ({ step: name, reason: why, ...more });
  return step('assign-release', reason, {
    number: state.pr.number, base, branch: state.branch,
    command: ['node', fileURLToPath(new URL('./release-merge.mjs', import.meta.url)), '--assign', '--base', base, '--json'],
    ...extra,
  });
}
```

In `nextStep`, the five lines `const assign = (reason, extra = {}) => step('assign-release', reason, {` to
`});` (under the two comment lines of N5, which stay) become the one line
`const assign = (reason, extra = {}) => assignStep(state, rel.base, reason, extra);`. The object rows N5 and
N6 answer is the same, key for key and in the same order. The literal `step('assign-release'` stays in the
file once (in `assignStep`), so the scans of `change-loop-next.test.mjs` still find the step name.

**H-2 `setupStep`** (same file). The signature becomes `function setupStep(setup, update, assign = null)`.
Before its `update-branch` branch it gains:

```js
  if (setup.atBase && update && assign) {
    return assign(`${WORKFLOW_PATH} is on origin/${setup.defaultBranch} and not on this branch; assign the release of PR #${update.number}, which merges origin/${setup.defaultBranch}`);
  }
```

Everything else in it is unchanged. Its comment's last line, `// and the caller found a pull request it may
update (`update`: { number }); otherwise `stop-merge-setup`, naming the base merge with `atBase`.`, becomes
two lines: `// and the caller found a pull request it may update (`update`: { number }); `assign-release` in
its place when the change-phase caller passes` and `// `assign`, its builder, for a change with a release
note (merge-setup-release-note); otherwise `stop-merge-setup`, naming the base merge with `atBase`.`.

**H-3 The change-phase call** (`nextStep`, the row `if (merge && state.setup && !state.setup.ok) {` after
the plan-approval stops). Its two lines `const noted = ...` and `const open = ...` and its `return` become:

```js
    const note = state.release?.applies && state.release.noted ? state.release : null;
    const held = note !== null && (state.dirty.length > 0 || ['error', 'hand'].includes(note.state.kind) || note.state.citations.unlanded.length > 0);
    const open = !train && !held && state.pr?.state === 'OPEN' && it(5).status !== 'blocked' && !it(5).details.ahead && !(it(5).details.uncommitted ?? []).length;
    return setupStep(state.setup, open ? { number: state.pr.number } : null, note ? (reason) => assignStep(state, note.base, reason) : null);
```

A change with no note gets exactly what it gets today (`held` is false and no builder is passed). The
archive call of `setupStep` in `archiveNext` (row P2) is not edited.

**H-4 No other code.** No new import (the file already imports `fileURLToPath`), no new step name, field
or message key; `checksToWatch` (the `--watch` target) still waits only at `stop-merge-setup`;
`summaryOf`, the exit codes and the JSON `merge.setup` object are as today.

**H-5 The flow page** (`docs/openspec-flow.md`). Four replacements, each of a text that occurs once on the
page:

- The preflight table, row `| The workflow is committed |`: `and the step is `update-branch` where the
  rule below allows it` becomes `and the step is `update-branch` (`assign-release` for a change with a
  release note) where the rule below allows it`.
- The `- **Steps**` bullet: `the project runs no train and the change has no release note)` becomes `the
  project runs no train and the change has no release note; for a change with one, `assign-release` takes
  that place, as row N5 says)`. The bullet's opening, which `refused-commit.test.mjs` pins, is not touched.
- Row N5 of "The release note": its second cell `the item 5 rows, no train` becomes `the item 5 rows and
  the merge setup row, no train`; its third cell gains, before its closing ` |`, `; or, at the merge setup
  row, the workflow is the only missing setup fact and `origin/<default branch>` holds it, the PR is open
  at the local head, nothing is uncommitted (in the change folder or outside `openspec/`), item 5 is not
  blocked and none of N1, N3 and N4 blocks the release (otherwise `stop-merge-setup` stays)`; in its fourth
  cell `in place of `update-branch` and of the conflict stop;` becomes `in place of `update-branch`, of the
  conflict stop and, at the merge setup row, of `stop-merge-setup`;`. The two texts of the row that
  `deliver-check-cli.test.mjs` pins (`and `conflict: true` in place of the conflict stop` and `the
  delivery row hands a conflict outside the release lines to `resolve-base-conflict``) are kept.
- The step table, row `| `assign-release` |`: `It stands in place of `update-branch` and last before
  `enable-auto-merge`` becomes `It stands in place of `update-branch` (and of `stop-merge-setup` when only
  the base holds the reviews workflow, row N5) and last before `enable-auto-merge``.

Row P2a and the Troubleshooting row `blocked: merge setup (...)` stay as they are: both still hold.

**H-6 The tests** (`plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`).

- Remove the test `merge-setup-at-base T9 a change with a release note keeps the stop with the base-merge
  reason (AC-4, D-3)` and its comment line. Its invariant ("a change with a release note keeps the stop",
  layer `nextStep`, change phase, suite `deliver-check-merge-mode`) is the rule this change replaces; its
  control (`release: { applies: false }` gives `update-branch`) moves to T5. Its state, `release: {
  applies: true, noted: true, base: 'main' }`, has no `state` and would throw at H-3, as rows N1 to N4
  would.
- Add, right after the test `merge-setup-at-base T13 ...` and before the section
  `jira-entry-followups: ...`, a section line `// ---- merge-setup-release-note: a change with a release
  note assigns its release where the base alone holds the workflow`, then the shared values and T1 to T7
  below, each with its comment line `// Invariant: ... Layer: ... Suite: deliver-check-merge-mode.` as the
  table says. Shared values: `const UNASSIGNED = { kind: 'unassigned', paths: [], current: false, base:
  'main', citations: { cited: [], unlanded: [] }, adrs: [], reassign: [] };` and `const noted = (over = {})
  => ({ applies: true, noted: true, base: 'main', file: REL_FILE, state: { ...UNASSIGNED, ...over } });`.
  The import from `./deliver-check-fixtures.mjs` gains `noteReady`, `setPrHead`, `STEP_COMMAND` and
  `REL_FILE`; the `node:fs` import gains `readFileSync`. `WF_LINE`, `AT_BASE`, `MUST_MERGE`, `metState`,
  `withItem` and `prOf` are the file's own.
- T6's repository: `const t = noteReady();`, then `git(t.root, 'rm', '-q',
  '.github/workflows/devkit-reviews.yml')`, `commitAll(t.root, 'drop the workflow')` and `setPrHead(t)`
  (`noteShip` sets `origin/main` to a `main` that holds the workflow). Its hand variant does the same,
  then reads `REL_FILE` in `t.root`, sets its `version` to `'1.0.7'`, writes it back as
  `${JSON.stringify(json, null, 2)}\n`, commits it (`commitAll(t.root, 'hand')`) and calls `setPrHead(t)`
  again.

| T | Layer | AC | Invariant (what the test asserts) | At the base |
|---|---|---|---|---|
| T1 | `nextStep`, change phase | AC-1 | `metState({ setup: AT_BASE, release: noted() })`: `[n.step, n.number, n.base, n.branch]` deep-equals `['assign-release', 12, 'main', 'ship/feat']`, `n.command` deep-equals `STEP_COMMAND`, `'conflict' in n` is false and the reason matches `/origin\/main/` and `/PR #12/`; the same four fields with phase 1 still open (`phases: [{ n: 1, open: ['1.1'], gate: null }]`, before any work) and with `noted({ kind: 'assigned' })` (a release assigned on an earlier base) | red: `stop-merge-setup` |
| T2 | `nextStep`, change phase | AC-2 | with `release: noted()` and `setup: AT_BASE`, each of: no PR (`withItem(5, 'open', { none: true }, { pr: null })`), a `CLOSED` PR, a local head ahead (`{ ahead: true }`), an uncommitted file in the change folder (`{ uncommitted: ['openspec/changes/feat/x.md'] }`), an uncommitted file outside `openspec/` (`dirty: ['src/a.ts']`) and a conflict (`withItem(5, 'blocked', { conflict: true })`) gives `stop-merge-setup`, `missing` deep-equal to `[WF_LINE]` and a reason ending `; ${MUST_MERGE}`; the assertion message names the case | green (today every noted change stops); proven by M1, M4 |
| T3 | `nextStep`, change phase | AC-2 | `metState({ setup: AT_BASE, release: noted(), train: { left: null, onTrain: null } })`: `stop-merge-setup` with the base-merge reason, never `assign-release` | green; proven by the `!train` guard, unchanged |
| T4 | `nextStep`, change phase | AC-2 | with `setup: AT_BASE`, each of `noted({ kind: 'error', error: 'cannot compute the release: origin/main is missing; git fetch origin main' })`, `noted({ kind: 'hand', paths: [REL_FILE] })` and `noted({ citations: { cited: ['other'], unlanded: ['other'] } })` gives `stop-merge-setup` (not `blocked`, not `assign-release`) with the base-merge reason; the message names the case | green; proven by M1, M2, M3 |
| T5 | `nextStep`, change phase | AC-3 | with `setup: AT_BASE`, `release: { applies: false }` and `release: { applies: true, noted: false, base: 'main', noRelease: null }` each give `['update-branch', 12]` (T9's control and the old rule's no-note side) | green; proven by M6 |
| T6 | `collectState` and the CLI, change phase | AC-1, AC-2 | T6's repository: `collectState(...).setup.atBase` is true and `.release.state.kind` is `'unassigned'`; `nextStep` gives `assign-release` 12 with `command` deep-equal to `STEP_COMMAND`; the CLI's JSON `next.step` is `assign-release` and `merge.setup` deep-equals `{ ok: false, missing: [WF_LINE] }`; `noMergeCall(t)` is empty. The hand variant: `stop-merge-setup` with a reason ending `MUST_MERGE`, and `runCli(t, ['feat']).code` is 2 | red: `stop-merge-setup` |
| T7 | `nextStep`, change phase | AC-1 | `metState({ setup: { ...AT_BASE, atBase: undefined }, release: noted() })` (the base does not hold the workflow, or another fact is missing too; the pull request is open and every other guard allows the step): `stop-merge-setup`, `missing` deep-equal to `[WF_LINE]`, a reason that does not match `/must merge/` | green (today it stops); proven by M7 |

**Each variant of each acceptance criterion.**

| AC | Variant | Covered by |
|---|---|---|
| AC-1 | the step and its four fields | T1, T6; the real run R-1 case 1 |
| AC-1 | before any work | T1 (phase 1 open) |
| AC-1 | the base does not hold the workflow (no `atBase`): the stop | T7 |
| AC-1 | through the collector and the CLI | T6; R-1 case 1 |
| AC-2 | no open pull request | T2 (no PR, `CLOSED`); R-1 case 3 |
| AC-2 | a delivery train | T3 |
| AC-2 | a local head ahead | T2 |
| AC-2 | an uncommitted file | T2 (in the change folder, and outside `openspec/`) |
| AC-2 | a conflict | T2 |
| AC-2 | a release state the release rows block: `error` (N1) | T4 |
| AC-2 | the same: `hand` (N3) | T4; T6's hand variant; R-1 case 2 |
| AC-2 | the same: a cited ADR not landed (N4) | T4 |
| AC-3 | no release note: `update-branch` | T5; R-1 case 4 |
| AC-3 | the archive phase as before | the existing tests `merge-setup-at-base T14`, `T15`, `T16` (`deliver-check-archive-phase.test.mjs`) and `T17` (`delivery-train-archives.test.mjs`), unedited, in the evidence gate; task 1.3's check that the archive call is unchanged |

T2 and T4 each assert every case they list, naming it in the assertion's message, so one red case names
itself.

**Mutations** (task 1.5; each a scratch edit of `deliver-check.mjs`, run, then restored). The proof lines
are the failing tests' names and the `suite:` line. A `\|` in the table is a `|` of the code (the
table's escape).

| M | In | Replace | With | Red |
|---|---|---|---|---|
| M1 | `nextStep`, H-3 | `const open = !train && !held && ` | `const open = !train && ` | T2, T4 |
| M2 | `nextStep`, H-3 | `['error', 'hand'].includes(note.state.kind)` | `note.state.kind === 'error'` | T4, T6 |
| M3 | `nextStep`, H-3 | ` \|\| note.state.citations.unlanded.length > 0` | (nothing) | T4 |
| M4 | `nextStep`, H-3 | `state.dirty.length > 0 \|\| ` | (nothing) | T2 |
| M5 | `nextStep`, H-3 | `note ? (reason) => assignStep(state, note.base, reason) : null` | `null` | T1, T6 |
| M6 | `nextStep`, H-3 | `note ? (reason) => assignStep(state, note.base, reason) : null` | `(reason) => assignStep(state, 'main', reason)` | T5 |
| M7 | `setupStep`, H-2 | `if (setup.atBase && update && assign) {` | `if (update && assign) {` | T7 |

**The real run R-1** (task 1.7). A scratch script outside the repository, `/var/tmp/msrn/real-run.mjs`,
deleted after the run, imports `shipRepo`, `git`, `commitAll`, `runCli` and `check` from
`<repo>/plugins/openspec/hooks/test-fixtures.mjs` and `noteReady`, `setPrHead`, `prJson`, `PR_BODY`,
`conversation`, `head` and `REL_FILE` from `<repo>/plugins/openspec/hooks/deliver-check-fixtures.mjs`
(real git: it never calls `fakeGitFile`; the fake `gh` is the fixtures'). For each case it prints `==
<case>`, `exit=<code>` and `next=<JSON of next>` of `runCli(t, ['feat', '--json'])`, and
`merge.setup=<JSON>`: case 1, T6's repository (AC-1); case 2, T6's hand variant (AC-2); case 3, T6's
repository with `t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "ship/feat"\n' })`
(no PR, AC-2); case 4, the repository of the test file's `atBaseRepo()`, built by the same lines in the script
(`shipRepo({ ship: 'merge' })`, `git(t.root, 'update-ref', 'refs/remotes/origin/main', 'HEAD')`, the
workflow removed with `git rm -q` and committed, `pr-view` open at the new head with `PR_BODY`, `pr-checks`
`[check('build', 'pass')]`, `api-graphql` `conversation({})`) (no note, AC-3). Expected:
1 `assign-release` 12; 2 and 3 `stop-merge-setup`, exit 2, the reason ending `MUST_MERGE`; 4
`update-branch` 12.

**Decisions.**

- D-1: a noted change's base merge is the release step's: rows N5 and N6 already answer `assign-release`
  in place of `update-branch` (the requirement "With no train the release is assigned by one step before
  the merge"; ADR 0034 decision 1: with no train `assign-release` is the one step that writes the
  release lines, and runs again after every merge of the base that moved it), and `release-merge.mjs
  --assign` merges `origin/<base>` before it writes them (the requirement "The release step merges the
  base and commits only release lines"). Giving it at the setup row, before any work, is what row N5 does
  for a branch behind its base; row N6 assigns again before the merge if the base moves.
- D-2: the release guards are rows N1, N3 and N4 (`error`, `hand`, a cited ADR not landed, the last only
  with no train, which `open` already requires): `assign-release` is never given where the release step
  refuses to run (requirements, third assumption). They are read as rows N1 to N4 read them
  (`note.state.kind` with no fallback): the collector always sets `state` for a noted change
  (`releaseDelivery`).
- D-3: a file uncommitted outside `openspec/` (`state.dirty`) keeps the stop for a noted change: the
  release step's preflight exits 3 on a tracked edit outside `openspec/` (`docs/openspec-flow.md`, the
  `--assign --base <base>` bullet). This reads the requirement's "nothing is uncommitted" for the step
  that needs it; the guards of `update-branch` for a change with no note are not touched (AC-3).
- D-4: a conflict keeps the stop (requirements, second assumption; Out of scope): `it(5).status !==
  'blocked'` stays in `open`, so the setup row never gives the `conflict: true` form of N5.
- D-5: one builder, `assignStep`, for N5, N6 and the setup row, with the literal `step('assign-release'`
  that `change-loop-next.test.mjs` collects; `setupStep` receives it as a function, so the archive call
  stays a two-argument call and `deliver-check.mjs` gains no import (ADR 0048: consumer CI downloads it
  with `guard.mjs` and `merge-setup.mjs` alone).
- D-6: the archive phase is unchanged (requirements, fourth assumption): an archive has no release note
  of its own to assign, and its row P2a stays `update-branch`.
- D-7: the reason names the workflow, the base and the pull request as the `update-branch` reason does:
  `<workflow> is on origin/<default> and not on this branch; assign the release of PR #<n>, which merges
  origin/<default>`. No test pins its words beyond `origin/main` and `PR #12`.

**Existing tests that pin what this change touches.** The plan searched every `*.test.mjs`,
`*.test.tsx`, `*-fixtures.mjs` and `scripts/*.py` by literal output (`stop-merge-setup`, `assign-release`,
`update-branch`, `must merge`, `release noted`, `merge mode needs the repository prepared`), by field name
(`atBase`, `AT_BASE`, `setup:`, `noted`, `STEP_COMMAND`) and by the flow page's edited texts (`where the
rule below allows it`, `the change has no release note)`, `| N5 |`, `It stands in place of`, `**Steps**`).
Task 1.4 runs the search again on the edited tree and adds any new hit to `proof/pinned-search.txt`.

| Existing test (file) | What it pins | Effect of this change |
|---|---|---|
| `merge-setup-at-base T9 ...` (`deliver-check-merge-mode.test.mjs`) | a noted change keeps the stop | removed (H-6); its control moves to T5 |
| `merge-setup-at-base T6`, `T7`, `T8`, `T10`, `T11`, `T13` (`deliver-check-merge-mode.test.mjs`) | `update-branch` and the stop for a change with no release note | their states hold no `release`: `note` is null and the answer is today's; pass |
| `nextStep row 3a: merge setup missing stops ...` and the `merge setup stops: ...` tests (`deliver-check-merge-mode.test.mjs`) | `stop-merge-setup` without `atBase` | no `atBase`: unchanged; pass |
| `merge-setup-at-base T14`, `T15`, `T16` (`deliver-check-archive-phase.test.mjs`), `T17` (`delivery-train-archives.test.mjs`) | the archive phase's `update-branch` and stop | the archive call is not edited; pass (AC-3) |
| the tests that name `assign-release` (rows N5 and N6): 1 in `change-loop-guard-modes.test.mjs`, 2 in `change-loop-release-note.test.mjs`, 2 in `deliver-check-archive-review-fix.test.mjs`, 1 in `deliver-check-archive-summary.test.mjs`, 3 in `deliver-check-cli.test.mjs`, 1 in `deliver-check-records.test.mjs`, 9 in `deliver-check-update-step.test.mjs`, 6 in `delivery-row-release.test.mjs`, 2 in `delivery-row.test.mjs`, 1 in `release-merge.test.mjs`, 2 in `release-note.test.mjs`, 2 in `release-tags.test.mjs` | the step's fields, key order and `STEP_COMMAND` | `assignStep` answers the same object in the same key order (H-1); their noted states have the workflow at `HEAD`, so the setup row is not reached; pass |
| `change-loop replies: no internal term in either language` and `change-loop decide: the B rows are exactly the steps the checkers can return` (`change-loop-next.test.mjs`) | the step names read from the literal `step('<name>'` calls | `step('assign-release'` and `step('update-branch'` stay; no new step; pass |
| `release-note AC-4 format: ...` (`deliver-check-cli.test.mjs`) | two texts of row N5 and the `assign-release` step row's `except an exit 2 ...` | kept word for word (H-5); pass |
| `refused-commit-auto-merge-on R-8 ...` (`refused-commit.test.mjs`) | the opening of the `**Steps**` bullet up to `ahead of every stop and of `push`);` | the edit is later in the bullet; pass |
| `release-note AC-9 boundary: ...` (`release-note.test.mjs`), the consumer-download tests of `merge-setup.test.mjs`, `push-after-refused-commit T10` and `T11` (`refused-commit.test.mjs`) | `deliver-check.mjs` imports only `node:` modules, `./guard.mjs` and `./merge-setup.mjs` | no new import; pass |
| `field-fixes 9 watch: ...` (`deliver-check-cli.test.mjs`) | the watch at `stop-merge-setup` | their setup misses the rule, never `atBase`; pass |
| the stop rows table (`delivery-row.test.mjs`), the `rowOf('stop-merge-setup')` cases (`change-loop-next.test.mjs`, `change-loop-remote-state-budget.test.mjs`, `roadmap-loop-conductor.test.mjs`) | synthetic `stop-merge-setup` rows | step names unchanged; pass |

**Estimate.** Optimistic 2 h, likely 3.5 h, pessimistic 6 h (most of it the evidence gate, the merge of
the base and its re-runs).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-6 tests and the red run | 1 | Testing | low |
| H-1 to H-4 the code, the mutations | 1 | Core, Testing | low |
| H-5 the flow page | 0.5 | Documentation | low |
| R-1, the real-git run, the merge of the base, the gates | 1 | Testing, Integration | medium |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| `train-citation-scan-added-lines` lands first and moves the lines around the citation state that H-3 reads (`citations.unlanded`) | MEDIUM × MEDIUM | task 1.10 merges `origin/main` right before the gates and runs T1 to T7 again by name; a renamed field edits `proposal.md` and `tasks.md` in the merge commit (`CLAUDE.md`) |
| An unset fake `gh` key makes T6 stop at another row first | LOW × LOW | T6 asserts `setup.atBase` and the release kind before the step; `noteReady` drives to ready as the release tests do |
| A branch that holds `origin/<base>` and removed the workflow itself has a current release: it gets `assign-release`, which merges nothing, as a change with no note gets an `update-branch` that changes nothing in that state today | LOW × LOW | the loop's no-progress rule ends it; the requirements keep the guards of `update-branch` (no guard is added for it) |
| The fake git reads the noted repository differently from git | LOW × MEDIUM | task 1.6 runs T1 to T7 on real git, and R-1 runs on real git |

Assumptions: `noteShip` sets `origin/main` to a `main` that holds the workflow (`shipRepo` in merge mode
commits it on `main`, `plugins/openspec/hooks/test-fixtures.mjs`; `noteShip` in
`plugins/openspec/hooks/deliver-check-fixtures.mjs`); `releaseDelivery` sets `state` for every noted change;
`STEP_COMMAND` is the command `assignStep` builds (`deliver-check-fixtures.mjs`, used by the N5 and N6
tests today). Dependencies: none open.

## 1. The setup row assigns the release, and the flow page says so

- [ ] 1.1 Make the H-6 edits in `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` (remove T9, add T1 to T7 with their shared values and imports), and nothing else. Run them before any code edit: `node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` (under the working rules). Check: it exits 1 and the failing tests are exactly T1 and T6 (T2 to T5 and T7 are green at the base, as the table says); `grep -c "merge-setup-at-base T9" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` prints 0; the names and the `suite:` line saved as `proof/red.txt` (AC-1, AC-2, AC-3).
- [ ] 1.2 Make the H-1 and H-2 edits in `plugins/openspec/hooks/deliver-check.mjs`. Check: `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0; `grep -c "step('assign-release'" plugins/openspec/hooks/deliver-check.mjs` prints 1; `grep -c "function assignStep(state, base, reason, extra = {})" plugins/openspec/hooks/deliver-check.mjs` prints 1 (AC-1).
- [ ] 1.3 Make the H-3 edit in the same file. Check: `node scripts/test-suite.mjs --test-name-pattern="^merge-setup-(release-note|at-base) T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` exits 0; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs | grep -c "^[-+]import"` prints 0; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs | grep -c "^[-+].*a.pr.headRel"` prints 0 (the archive call is not edited) (AC-1, AC-2, AC-3).
- [ ] 1.4 Make the four H-5 replacements in `docs/openspec-flow.md`, then run the search of "Existing tests that pin what this change touches" again over the edited tree. Check: `grep -c "for a change with a release note) where the rule below allows it" docs/openspec-flow.md` prints 1; `grep -c "takes that place, as row N5 says)" docs/openspec-flow.md` prints 1; `grep -c "^| N5 | the item 5 rows and the merge setup row, no train |" docs/openspec-flow.md` prints 1; `grep -c "when only the base holds the reviews workflow, row N5) and last before" docs/openspec-flow.md` prints 1; `python3 scripts/check.py` prints `all checks passed`; the search's hits saved as `proof/pinned-search.txt`, each hit a row of the table above or added below it there (AC-1, AC-3).
- [ ] 1.5 The mutations M1 to M7 of the table above, each by hand in `plugins/openspec/hooks/deliver-check.mjs`, run with `node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`, then restored. Check: each run exits 1 and its failing tests include those of its row; after the last restore `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0 and `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` is the H-1 to H-3 edit alone; each run's names and `suite:` line saved in `proof/mutations.txt` under its `M<n>` (AC-1, AC-2, AC-3).
- [ ] 1.6 Conductor: the new and the predecessor's tests on real git, under the slot: `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --test-name-pattern="^merge-setup-(release-note|at-base) T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`. Check: it exits 0; its `suite:` line saved as `proof/real-git.txt` (AC-1, AC-2, AC-3).
- [ ] 1.7 Conductor: the real run R-1, as "The real run R-1" says, before the first review round. Check: the four cases print what R-1 expects; their `== <case>`, `exit=`, `next=` and `merge.setup=` lines saved as `proof/real-run.txt`, with the worktree's path written `<repo>`; `/var/tmp/msrn/real-run.mjs` deleted and `git status --short` prints only the change's own files (AC-1, AC-2, AC-3).
- [ ] 1.8 Conductor: the own tests of the change's files, under the slot: `node scripts/test-suite.mjs --own-files --direct` (a check, not a gate: this short script's one selective gate is 1.12). Check: it exits 0; its `selected` lines and its `suite:` line saved as `proof/direct.txt` (AC-1, AC-2, AC-3).
- [ ] 1.9 Conductor: `openspec validate merge-setup-release-note --type change --strict` at the worktree's root. Check: it prints `Change 'merge-setup-release-note' is valid` and exits 0.
- [ ] 1.10 Conductor: right before the gates, `git fetch origin main` and merge `origin/main` when it moved since the plan base (the sibling `train-citation-scan-added-lines` also edits `deliver-check.mjs`), correcting `proposal.md` and `tasks.md` in the same commit when the merge supersedes a claim they make (a moved line, a renamed field); then, under the slot, `node scripts/test-suite.mjs --test-name-pattern="^merge-setup-(release-note|at-base) T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0; the run exits 0; `openspec validate merge-setup-release-note --type change --strict` exits 0 after the merge.
- [ ] 1.11 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0, after 1.10; its output line saved as `proof/check-py.txt`; its own `pass` row in `evidence.md`.
- [ ] 1.12 Gate: `node scripts/test-suite.mjs --own-files` green, under the slot as the working rules say, after 1.10: the evidence gate, the change's one selective gate. Its `selected` lines and its `suite:` line saved as `proof/own-files.txt`; its own `pass` row in `evidence.md` (AC-1, AC-2, AC-3).

## Workflow follow-up

- The verifier records each gate as its own `pass` row in `evidence.md`, the selective one with its
  `selected` and `suite:` lines (`CLAUDE.md`), the real-git run of 1.6 and the real run of 1.7 as rows of
  their own, before review round 1.
- A merge of `main` after the gates that brings a change to `deliver-check.mjs` or to the flow page's
  edited rows stales the evidence: 1.11 and 1.12 run again, and T1 to T7 by name before them.
- The `ship-change` stop row reports `next.missing`, not the reason (the predecessor's follow-up); this
  change does not touch it.
