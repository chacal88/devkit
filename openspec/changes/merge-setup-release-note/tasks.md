<!-- devkit-stage tasks result=passed attempt=1 commit=740c1dc82c2ef2188e10e3ecd445b8c15d49815f -->
# Tasks

Change: `merge-setup-release-note` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [specs/change-delivery/spec.md](specs/change-delivery/spec.md),
[release.md](release.md)). Plan base: `740c1dc8` on branch `merge-setup-release-note` (`main` at `d38f61f0`).
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-10, with the decisions D-1 to D-11; H-7 to H-10 and D-8 to
D-11 are the revision of review round 1, which supersedes the parts of H-2, H-3, H-6, D-1 and D-3 it names).

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each task's
box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make
the approval stale, while any other edit of a plan file does. Notes on a task's result go to `evidence.md`
or `proof/`, never onto a task line.

## Working rules

- Work only in this change's own worktree, on branch `merge-setup-release-note`, with absolute paths. The
  implementer makes no design choice: every edit is fixed in H-1 to H-6; a case they do not settle stops
  the task and goes to the coordinator.
- Edited outside this change's folder: `plugins/openspec/hooks/deliver-check.mjs` (H-1 to H-4, H-7, H-8),
  `docs/openspec-flow.md` (H-5, H-9) and `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` (H-6, H-10). Not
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
  base and commits only release lines"). (Superseded by D-9 and D-10: the step is given at the place of row N5,
  after the work, as row N5 gives it for a branch behind its base, not at the setup row before any work; row N6
  assigns again before the merge if the base moves.)
- D-2: the release guards are rows N1, N3 and N4 (`error`, `hand`, a cited ADR not landed, the last only
  with no train, which `open` already requires): `assign-release` is never given where the release step
  refuses to run (requirements, third assumption). They are read as rows N1 to N4 read them
  (`note.state.kind` with no fallback): the collector always sets `state` for a noted change
  (`releaseDelivery`).
- D-3: a file uncommitted outside `openspec/` (`state.dirty`) keeps the stop for a noted change: the
  release step's preflight exits 3 on a tracked edit outside `openspec/` (`docs/openspec-flow.md`, the
  `--assign --base <base>` bullet). This reads the requirement's "nothing is uncommitted" for the step
  that needs it; the guards of `update-branch` for a change with no note are not touched (AC-3). (Superseded by D-9: such a
  file now gets `commit`.)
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

## The revision of review round 1

Round 1 (`review.md`, at `fd358cef`) left two important findings open: the adr-reviewer's (the setup row gave
`assign-release` before the phases, the verification and the reviews, earlier than ADR 0034 decision 1 places it) and the
test-coverage-reviewer's F1 (no test runs the step's command on a branch really behind a base that holds the workflow), with
the nits F2 (a change with no note and a file uncommitted outside `openspec/`) and F3 (a noted base other than `main`). The
coordinator decided the design below. H-7 to H-10 supersede H-2 and H-3, the T1, T2 and T6 rows of the first table, M1 to M7,
the R-1 expectations, D-1's sentence "Giving it at the setup row, before any work, ..." and D-3; H-1, H-4, D-2 and D-4 to D-7
hold. The edits are made on the code of `fd358cef` (the branch merged `origin/main` at `25ce37bf`).

**H-7 `setupStep` back to its form on `main`** (`plugins/openspec/hooks/deliver-check.mjs`). The three comment lines above it
become the two lines `main` has: `// The merge setup row of both phases (merge-setup-at-base): `update-branch` when the workflow
is the one missing fact, the base holds it` and `// and the caller found a pull request it may update (`update`: { number });
otherwise `stop-merge-setup`, naming the base merge with `atBase`.`; the signature becomes `function setupStep(setup, update) {`;
the three lines `if (setup.atBase && update && assign) {`, its `return assign(...)` and its `}` are removed. The function is then
the one on `main`, line for line. `assignStep` stays; its comment's words `built here for rows N5 and N6 and for the merge setup
row (merge-setup-release-note)` become `built here for rows N5 and N6 (merge-setup-release-note)`.

**H-8 The change-phase setup row and the place of row N5** (`nextStep`, same file). The four lines of the row, from
`if (merge && state.setup && !state.setup.ok) {` to its closing `}`, become:

```js
  // merge-setup-release-note: a change with a release note whose one missing setup fact is the workflow, held by the base alone, goes on to
  // its work, and the place of row N5 below assigns its release, which merges that base; every other change, and each state no work step
  // changes, gets this row as before.
  const setupNote = merge && state.setup && !state.setup.ok && state.release?.applies && state.release.noted ? state.release : null;
  const byRelease = setupNote !== null && !train && Boolean(state.setup.atBase) && state.pr?.state === 'OPEN' && it(5).status !== 'blocked'
    && !['error', 'hand'].includes(setupNote.state.kind) && !setupNote.state.citations.unlanded.length;
  if (merge && state.setup && !state.setup.ok && !byRelease) {
    const noted = Boolean(state.release?.applies && state.release.noted);
    const open = !train && !noted && state.pr?.state === 'OPEN' && it(5).status !== 'blocked' && !it(5).details.ahead && !(it(5).details.uncommitted ?? []).length;
    return setupStep(state.setup, open ? { number: state.pr.number } : null);
  }
```

The three lines inside the `if` are the three lines `main` has there, character for character. Then, right after the line
`if (it(5).status === 'blocked' && !trainGoOn) return step('blocked', it(5).reason, { item: 5, ...(five.conflict ? { conflict: true } : {}) });`
and before `const behind = ...`, add:

```js
  // merge-setup-release-note: the release step merges the base that alone holds the missing workflow (`byRelease`), once the pull request is at
  // the local head and the change folder is committed; a head ahead or such a file gets `push` below, a file outside openspec/ got `commit` above.
  // This place comes before every row that waits for checks or merges; row N6 still assigns again before the merge when the base moves.
  if (byRelease && !five.ahead && !five.uncommitted.length) return assign(`${WORKFLOW_PATH} is on origin/${state.setup.defaultBranch} and not on this branch; assign the release of PR #${state.pr.number}, which merges origin/${state.setup.defaultBranch}`);
```

`assign` is N5's own builder (`assignStep(state, rel.base, reason, extra)`, H-1), so the step carries the release `base`; `rel`
is `setupNote` there (`byRelease` holds only when `state.release` applies and is noted, and there is no train, so `noted` is
true). No other line of `nextStep` changes; the archive call of `setupStep` (row P2) is not edited; no new import, step name,
field or message key.

**H-9 The flow page** (`docs/openspec-flow.md`), three replacements on the text H-5 wrote, each of a text that occurs once:

- The `- **Steps**` bullet: `for a change with one, `assign-release` takes that place, as row N5 says)` becomes `for a change
  with one, the work goes on and `assign-release` takes that place, as row N5 says)`.
- Row N5, third cell: `; or, at the merge setup row, the workflow is the only missing setup fact and `origin/<default branch>`
  holds it, the PR is open at the local head, nothing is uncommitted (in the change folder or outside `openspec/`), item 5 is not
  blocked and none of N1, N3 and N4 blocks the release (otherwise `stop-merge-setup` stays)` becomes `; or the workflow is the
  only missing setup fact and `origin/<default branch>` holds it, the merge setup row let the change go on (the PR is open, item
  5 is not blocked and none of N1, N3 and N4 blocks the release; otherwise `stop-merge-setup` stays there) and the PR is at the
  local head with nothing uncommitted in the change folder (a head ahead or such a file gets `push` first, a file outside
  `openspec/` gets `commit` earlier); this place comes before every row that waits for checks or merges`.
- Row N5, fourth cell: `of the conflict stop and, at the merge setup row, of `stop-merge-setup`;` becomes `of the conflict stop
  and of `stop-merge-setup`;`.

The preflight table's workflow row and the step table's `assign-release` row keep H-5's words: both still hold. The two texts of
row N5 that `deliver-check-cli.test.mjs` pins are kept.

**H-10 The tests** (`plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`; no other test file). The import from
`./deliver-check-fixtures.mjs` drops `noteReady` and gains `noteShip`, `tick`, `reviewAt` and `fullEvidence` (all exported
there today); no other module is imported, so `scripts/test-map.json` needs no edit (its `files` entries list a test under each
module it imports, and the file imports no new module). The function `noteAtBaseRepo` and its comment line are removed (its
repository, a branch that holds `origin/main` and removed the workflow itself, is the state of the risk row "A branch that holds
`origin/<base>` ..."). Added after `noted`, each with its comment line:

```js
// noteShip's repository with origin/main ahead of the branch and holding the workflow the branch lacks: the workflow leaves main, the
// branch merges main, the workflow comes back on main and origin/main moves there. The pull request is open at the branch's head.
function behindRepo() {
  const t = noteShip();
  git(t.root, 'switch', '-q', 'main');
  git(t.root, 'rm', '-q', '.github/workflows/devkit-reviews.yml');
  commitAll(t.root, 'drop the workflow on main');
  git(t.root, 'switch', '-q', 'ship/feat');
  git(t.root, 'merge', '-q', '--no-edit', 'main');
  git(t.root, 'switch', '-q', 'main');
  put(t.root, { '.github/workflows/devkit-reviews.yml': 'name: devkit-reviews\n' });
  commitAll(t.root, 'the workflow again on main');
  git(t.root, 'update-ref', 'refs/remotes/origin/main', 'main');
  git(t.root, 'switch', '-q', 'ship/feat');
  setPrHead(t);
  t.gh.set('pr-checks', { stdout: [check('build', 'pass')] });
  t.gh.set('api-graphql', { stdout: conversation({}) });
  return t;
}
// Takes the steps of driveToReady and `push` (what is uncommitted is committed, then the pull request moves to the local head) until `last`;
// any other step, a stop or `blocked` fails the test. Returns the steps taken, the last answer and its state.
function walkTo(t, last) {
  const taken = [];
  for (let i = 0; i < 30; i++) {
    const state = collectState(t.root, 'feat', { env: t.env });
    const n = nextStep(state);
    taken.push(n.step);
    if (n.step === last) return { taken, n, state };
    assert.ok(!n.step.startsWith('stop-') && n.step !== 'blocked', `${n.step}: ${n.reason}`);
    switch (n.step) {
      case 'implement': put(t.root, { [`src/phase${n.phase}.ts`]: `export const p = ${n.phase};\n` }); tick(t.root, ...state.phases.find((p) => p.n === n.phase).open); break;
      case 'gate': tick(t.root, n.task); break;
      case 'commit': commitAll(t.root, 'code'); break;
      case 'review': reviewAt(t.root, n.reviewers); break;
      case 'verify': fullEvidence(t.root, t.env); break;
      case 'push': if (git(t.root, 'status', '--porcelain')) commitAll(t.root, 'ship'); setPrHead(t); break;
      default: assert.fail(`unexpected step ${n.step} after ${taken.join(', ')}: ${n.reason}`);
    }
  }
  return assert.fail(`no ${last} in ${taken.join(', ')}`);
}
```

The tests, after this revision (the names are the full test names after `merge-setup-release-note `; T3, T4 and T7 are not
edited):

| T | Name | Edit | Layer | AC | Invariant (what the test asserts) | At `fd358cef` |
|---|---|---|---|---|---|---|
| T1 | `T1 the workflow only on the base gives a noted change assign-release at the place of row N5, before any wait or merge (AC-1)` | renamed; the phase-open case moves to T8; two cases added | `nextStep`, change phase | AC-1 | `metState({ setup: AT_BASE, release: noted() })`: `[n.step, n.number, n.base, n.branch]` deep-equals `['assign-release', 12, 'main', 'ship/feat']`, `n.command` deep-equals `STEP_COMMAND`, `'conflict' in n` is false, the reason matches `/origin\/main/` and `/PR #12/`; the same step and a reason matching `/origin\/main/` for each of `noted({ kind: 'assigned' })`, a check pending (`withItem(6, 'open', { pending: [check('e2e', 'pending')] }, over)`) and a release current (`noted({ kind: 'assigned', current: true })`); the message names the case | green |
| T2 | `T2 no open PR or a conflict keeps the stop for a noted change (AC-2)` | renamed; the cases `a local head ahead`, `uncommitted in the change folder` and `uncommitted outside openspec/` move to T8 | `nextStep`, change phase | AC-2 | each of no PR, a `CLOSED` PR and a conflict (`withItem(5, 'blocked', { conflict: true }, over)`) gives `stop-merge-setup`, `missing` deep-equal to `[WF_LINE]` and a reason ending `; ${MUST_MERGE}` | green |
| T5 | `T5 a change with no release note still gets update-branch (AC-3)` | one case added | `nextStep`, change phase | AC-3 | the two cases of H-6, and `metState({ setup: AT_BASE, release: { applies: false }, dirty: ['src/a.ts'] })` (a file uncommitted outside `openspec/`, F2) gives `['update-branch', 12]` | green |
| T6 | `T6 through the collector and the CLI on a branch behind its base: assign-release, and the stop for a line edited by hand (AC-1, AC-2)` | rewritten on `behindRepo` | `collectState` and the CLI, change phase | AC-1, AC-2 | `walkTo(behindRepo(), 'assign-release')`: its state's `setup.atBase` is true and `release.state.kind` is `'unassigned'`; the answer is `assign-release` 12 with `command` deep-equal to `STEP_COMMAND`; the CLI's JSON (`runCli(t, ['feat', '--json'])`) `next.step` is `assign-release` and `merge.setup` deep-equals `{ ok: false, missing: [WF_LINE] }`; `noMergeCall(t)` is empty. The hand variant: a second `behindRepo()` walked to `assign-release`, then `REL_FILE`'s `version` set to `'1.0.7'` and written back as `${JSON.stringify(json, null, 2)}\n`, `commitAll(u.root, 'hand')`, `setPrHead(u)`: `stop-merge-setup` with a reason ending `MUST_MERGE`, and `runCli(u, ['feat']).code` is 2 | green |
| T8 | `T8 a head ahead or an uncommitted file no longer stops a noted change at the setup row: the work, commit and push rows come first (AC-1, AC-2)` | added | `nextStep`, change phase | AC-1, AC-2 | with `over = { setup: AT_BASE, release: noted() }`: phase 1 open (`withItem(1, 'open', {}, { ...over, phases: [{ n: 1, open: ['1.1'], gate: null }] })`) gives `implement`; a local head ahead (`withItem(5, 'open', { ahead: true }, over)`) gives `push`; a file uncommitted in the change folder (`withItem(5, 'open', { uncommitted: ['openspec/changes/feat/x.md'] }, over)`) gives `push`; a file uncommitted outside `openspec/` (`metState({ ...over, dirty: ['src/a.ts'] })`) gives `commit`; the message names the case | red: `stop-merge-setup` or `assign-release` |
| T9 | `T9 a noted change on a base other than main gets that base in the step (AC-1)` | added | `nextStep`, change phase | AC-1 | `metState({ setup: { ...AT_BASE, defaultBranch: 'master' }, release: { ...noted(), base: 'master' } })`: `[n.step, n.base]` deep-equals `['assign-release', 'master']`, `n.command` deep-equals `[...STEP_COMMAND.slice(0, 4), 'master', '--json']`, the reason matches `/origin\/master/` (F3) | green |
| T10 | `T10 the walk on a branch behind its base: commit and push, then assign-release, whose command brings the workflow, and the walk ends at enable-auto-merge (AC-1)` | added | `collectState`, `nextStep` and `release-merge.mjs --assign`, change phase | AC-1 | `const t = behindRepo()`; `git(t.root, 'merge-base', 'origin/main', 'HEAD')` differs from `git(t.root, 'rev-parse', 'origin/main')` (really behind); `const first = walkTo(t, 'assign-release')`: `first.taken` includes `commit` and `push`, its last element is the only `assign-release`, and `first.n.reason` matches `/origin\/main/`; `const r = spawnNodeSync(process.execPath, first.n.command.slice(1), { cwd: t.root, encoding: 'utf8', env: t.env })` has `r.status` 0 (message `r.stdout + r.stderr`); `git(t.root, 'ls-tree', '--name-only', 'HEAD', '.github/workflows/devkit-reviews.yml')` is `.github/workflows/devkit-reviews.yml`; `git(t.root, 'merge-base', 'origin/main', 'HEAD')` equals `git(t.root, 'rev-parse', 'origin/main')`; then `setPrHead(t)` (the step's own `git push`): `collectState(...).setup.ok` is true, the next step is neither `assign-release` nor `stop-merge-setup`, and `walkTo(t, 'enable-auto-merge')` ends (`walkTo` fails on any `assign-release` or stop before it) | red: `first.taken` is `['assign-release']` |

T3, T4 and T7 keep H-6's rows. A test that lists cases names the case in each assertion's message. Each edited or added test
has its comment line `// Invariant: <its invariant, one sentence>. Layer: <its layer>. Suite: deliver-check-merge-mode.`, as
H-6 says; `behindRepo` and `walkTo` keep the comment lines above.

**Each variant of each acceptance criterion** (this table replaces the first one).

| AC | Variant | Covered by |
|---|---|---|
| AC-1 | the step and its four fields | T1; T6; R-2 case 1 |
| AC-1 | a base other than `main` | T9 |
| AC-1 | after the work rows (a phase open gives `implement`) | T8 |
| AC-1 | after `commit` and `push` | T8; T10 (`first.taken`); R-2 cases 1 and 5 |
| AC-1 | never a later step while the workflow is missing: a check pending (not `wait-checks`), a release current (not `enable-auto-merge`), a release assigned on an earlier base | T1, which asserts each of the three |
| AC-1 | the base does not hold the workflow (no `atBase`): the stop | T7 |
| AC-1 | through the collector and the CLI | T6; R-2 case 1 |
| AC-1 | the step's command on a branch really behind: exit 0, the workflow at `HEAD`, `origin/main` an ancestor of `HEAD`, the next step neither `assign-release` nor `stop-merge-setup`, and the walk on to `enable-auto-merge` | T10; R-2 case 1; T10 on real git (task 2.5) |
| AC-2 | no open pull request | T2 (no PR, `CLOSED`); R-2 case 3 |
| AC-2 | a delivery train | T3 |
| AC-2 | a conflict | T2 |
| AC-2 | a release state the release rows block: `error` (N1) | T4 |
| AC-2 | the same: `hand` (N3) | T4; T6's hand variant; R-2 case 2 |
| AC-2 | the same: a cited ADR not landed (N4) | T4 |
| AC-2 | a local head ahead no longer stops: `push` | T8; R-2 case 5 |
| AC-2 | a file uncommitted in the change folder no longer stops: `push` | T8 |
| AC-2 | a file uncommitted outside `openspec/` no longer stops: `commit` | T8 |
| AC-3 | no release note: `update-branch` | T5; R-2 case 4 |
| AC-3 | no release note and a file uncommitted outside `openspec/`: `update-branch` | T5 |
| AC-3 | the archive phase as before | `merge-setup-at-base T14`, `T15`, `T16` (`deliver-check-archive-phase.test.mjs`) and `T17` (`delivery-train-archives.test.mjs`), unedited, in the 2.7 gate; task 2.2's check that `setupStep` and its archive call are `main`'s |

**Guard to test to mutation** (task 2.4; each a scratch edit of `deliver-check.mjs` on the H-7 and H-8 code, run with
`node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`,
then restored; the proof lines are the failing tests' names, the `suite:` line and the exit line). "The `byRelease` line" is the
`const byRelease = ...` statement (its two lines). A `\|` in the table is a `|` of the code (the table's escape).

| M | Condition | In | Replace | With | Red |
|---|---|---|---|---|---|
| MA | a release note | the `byRelease` line | `setupNote !== null && ` | (nothing) | T5 (a `TypeError` on the no-note state) |
| MB | no train | the `byRelease` line | `!train && ` | (nothing) | T3 |
| MC | only the base holds the workflow | the `byRelease` line | `Boolean(state.setup.atBase) && ` | (nothing) | T7 |
| MD | an open pull request | the `byRelease` line | `state.pr?.state === 'OPEN' && ` | (nothing) | T2 |
| ME | no conflict (item 5 not blocked) | the `byRelease` line | ` && it(5).status !== 'blocked'` | (nothing) | T2 |
| MF | release state not `hand` | the `byRelease` line | `!['error', 'hand'].includes(setupNote.state.kind)` | `setupNote.state.kind !== 'error'` | T4, T6 |
| MG | release state not `error` | the `byRelease` line | `!['error', 'hand'].includes(setupNote.state.kind)` | `setupNote.state.kind !== 'hand'` | T4 |
| MH | no cited ADR unlanded | the `byRelease` line | ` && !setupNote.state.citations.unlanded.length` | (nothing) | T4 |
| MI | the setup row lets `byRelease` pass | the setup row's `if` | `if (merge && state.setup && !state.setup.ok && !byRelease) {` | `if (merge && state.setup && !state.setup.ok) {` | T1, T6, T8, T9, T10 |
| MJ | the head not ahead (moved here) | the line at N5's place | `if (byRelease && !five.ahead && ` | `if (byRelease && ` | T8 |
| MK | nothing uncommitted in the change folder (moved here) | the line at N5's place | `!five.uncommitted.length) return assign(` | `true) return assign(` | T8 |
| ML | the line at N5's place answers at all | the line at N5's place | `if (byRelease && !five.ahead` | `if (false && byRelease && !five.ahead` | T1, T10 |
| MM | the line answers only for `byRelease` | the line at N5's place | `if (byRelease && !five.ahead && ` | `if (!five.ahead && ` | T10 |
| MN | the step's base is the release base | `const assign = ...` (N5's builder) | `assignStep(state, rel.base, reason, extra)` | `assignStep(state, 'main', reason, extra)` | T9 |
| MO | the no-note row ignores a file outside `openspec/` (kept) | the setup row's `const open` | `const open = !train && !noted && ` | `const open = !train && !noted && !state.dirty.length && ` | T5 |

The file `deliver-check-merge-mode.test.mjs` has no test that MJ or MK cannot reach: `state.dirty` is not in the line at N5's
place, since the commit row (`if (state.dirty.length) return commitStep(...)`) answers before it for every state that has such
a file (a term for it would be dead code, which no mutation could turn red).

**Kept behaviour** (bound 1: the no-note path, the train path and every other setup stop answer as on `main`). The three lines
inside the setup row's `if` and the whole of `setupStep` are `main`'s; the `if` is reached by every state but `byRelease`, which
needs a note, no train and `atBase`. These existing tests pin it, unedited, and run in the 2.6 run (the file) and the 2.7 gate:

| Path | Tests (file) |
|---|---|
| no note, the workflow only on the base: `update-branch`, and the stop for no PR, a `CLOSED` PR, a head ahead, an uncommitted file, a conflict | `merge-setup-at-base T6`, `T7`, `T10`, `T11`, `T13` (`deliver-check-merge-mode.test.mjs`); `merge-setup-release-note T5` |
| a train project | `merge-setup-at-base T8` (no note), `merge-setup-release-note T3` (a note), `merge-setup-at-base T17` (`delivery-train-archives.test.mjs`, an archive) |
| every other setup stop (no `atBase`) | `nextStep row 3a: merge setup missing stops after the approval stops and before any work (AC-6)`, `merge setup stops: each missing piece goes through collectState and the CLI to stop-merge-setup, exit 2, and gh pr merge is never called (AC-6)`, `merge setup stops: merge_method rebase with rebase merges off goes through the collector to stop-merge-setup, naming the method (AC-6, AC-8)`, `merge setup stops: an unreadable repository fails closed as a stop, not as a pass (AC-6)` (`deliver-check-merge-mode.test.mjs`); `merge-setup-release-note T7` |
| the archive phase | `merge-setup-at-base T14`, `T15`, `T16` (`deliver-check-archive-phase.test.mjs`), `T17` (`delivery-train-archives.test.mjs`) |
| rows N5 and N6 through `assignStep` | the tests that name `assign-release` in the twelve files of the table "Existing tests that pin what this change touches" |

**The real run R-2** (task 2.6; replaces R-1's expectations). A scratch script outside the repository,
`/var/tmp/msrn/real-run-2.mjs`, deleted after the run, imports from `<repo>/plugins/openspec/hooks/test-fixtures.mjs`,
`<repo>/plugins/openspec/hooks/deliver-check-fixtures.mjs` and `<repo>/plugins/openspec/hooks/deliver-check.mjs` what H-10's
`behindRepo` and `walkTo` use, with their lines copied (real git: it never calls `fakeGitFile`; the fake `gh` is the
fixtures'). Each case prints `== <case>` and its lines. Case 1 (AC-1): `behindRepo()`, `walkTo(t, 'assign-release')`; prints
`steps=<taken joined by a comma>`, then runs the step's command as T10 does and prints `exit=<code>`,
`workflow-at-head=<yes|no>`, `base-ancestor=<yes|no>`, then `setPrHead(t)` and `next=<JSON of next>` of
`runCli(t, ['feat', '--json'])` and `merge.setup=<JSON>`. Case 2 (AC-2): T6's hand variant; `exit=`, `next=`. Case 3 (AC-2):
`behindRepo()` with `t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "ship/feat"\n' })`; `exit=`,
`next=`. Case 4 (AC-3): R-1's case 4 repository (no note); `exit=`, `next=`. Case 5 (AC-2): `behindRepo()` walked to
`assign-release`, then `put` of `openspec/changes/feat/note.md` and `commitAll(t.root, 'a note')`: `next=` (expected `push`),
then `setPrHead(t)` and `next=` again (expected `assign-release`). Expected: 1 the steps include `commit` and `push` and end
with the one `assign-release`, `exit=0`, `workflow-at-head=yes`, `base-ancestor=yes`, `next` neither `assign-release` nor
`stop-merge-setup`, `merge.setup` `{"ok":true,"missing":[]}`; 2 and 3 `stop-merge-setup`, exit 2, the reason ending
`MUST_MERGE`; 4 `update-branch` 12; 5 `push`, then `assign-release` 12.

**Decisions of the revision.**

- D-8: the edit is in `nextStep`, not in `setupStep`. The roadmap line's "by changing `setupStep`" names a means, not a
  requirement: `setupStep` answers at the merge setup row, which comes before the work, commit and push rows, so it cannot
  give a step that must follow them, and it also serves the archive phase. `setupStep` goes back to `main`'s two-argument
  form (H-7); `assignStep` stays, as rows N5 and N6 use it.
- D-9: the setup row lets a noted change go on only where a work step can bring it to the release step; it still stops on
  the states no work step creates or clears: no open pull request (the setup row comes before `open-pr`), a train (ADR 0022
  decision 2), a conflict (D-4), a release state of `error` or `hand` and a cited ADR not on the base (D-2). A head ahead and
  an uncommitted file are what `commit` and `push` clear, so their guard moves to the line at N5's place (H-8). This supersedes
  D-3: a file outside `openspec/` now gets `commit` (the release step's preflight would refuse it, and the commit row answers
  before the line at N5's place).
- D-10: ADR 0034 decision 1 reads "With no train, one delivery step, `assign-release`, writes them on the change's own branch
  as the last step before `enable-auto-merge`, and runs again after every merge of the base that moved the release." Row N5,
  on `main` before this change, already gives `assign-release` earlier than that last place, for a branch behind its base or
  in conflict with it; row N6 gives it again before `enable-auto-merge` whenever the release is not current. This change adds
  one more case to N5's place, after the work, the verification and the reviews (no longer before any work), and N6 still
  assigns last. ADR 0034 is not edited, and no ADR is added.
- D-11: no state whose setup is not `ok` reaches a row after N5's place (`edit-pr-body`, `fix-checks`, `wait-checks`,
  `on-train`, `ready`, `enable-auto-merge`, `wait-merge`): with `byRelease`, item 5 is neither blocked nor without a pull
  request, so at N5's place the line answers `assign-release`, or item 5 is open (a head ahead or an uncommitted file) and the
  `push` row answers; without `byRelease` the setup row has answered.

**Estimate of the revision.** Optimistic 2 h, likely 3 h, pessimistic 5 h (most of it the 2.7 gate under the coordinator's
slot and the base merge, when the coordinator calls for it).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-10 tests and the red run | 1 | Testing | low |
| H-7, H-8 the code, the mutations MA to MO | 1 | Core, Testing | low |
| H-9 the flow page | 0.25 | Documentation | low |
| R-2, the real-git run, the gates | 0.75 | Testing, Integration | medium |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| `walkTo` meets a step it does not take (the fake `gh` lacks a key the walk needs) | LOW × MEDIUM | it fails naming the step and the steps before it; the implementer stops and reports it to the coordinator (no design choice) |
| The fake git reads `behindRepo`'s merges differently from git | LOW × MEDIUM | task 2.5 runs T1 to T10 on real git, R-2 runs on real git, and `evidence.md` says whether the fake suffices |
| A branch that holds `origin/<base>` and removed the workflow itself gets `assign-release` with nothing to merge: the step assigns the release once, then answers "nothing to do", and the same `assign-release` comes again | LOW × LOW | the loop's no-progress rule ends it, as it ends the `update-branch` that changes nothing for a change with no note in that state on `main`; the coordinator's bounds keep the guards listed in D-9, so no guard is added for it (first named as the third risk row above) |

## 1. The setup row assigns the release, and the flow page says so

- [x] 1.1 Make the H-6 edits in `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` (remove T9, add T1 to T7 with their shared values and imports), and nothing else. Run them before any code edit: `node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` (under the working rules). Check: it exits 1 and the failing tests are exactly T1 and T6 (T2 to T5 and T7 are green at the base, as the table says); `grep -c "merge-setup-at-base T9" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` prints 0; the names and the `suite:` line saved as `proof/red.txt` (AC-1, AC-2, AC-3).
- [x] 1.2 Make the H-1 and H-2 edits in `plugins/openspec/hooks/deliver-check.mjs`. Check: `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0; `grep -c "step('assign-release'" plugins/openspec/hooks/deliver-check.mjs` prints 1; `grep -c "function assignStep(state, base, reason, extra = {})" plugins/openspec/hooks/deliver-check.mjs` prints 1 (AC-1).
- [x] 1.3 Make the H-3 edit in the same file. Check: `node scripts/test-suite.mjs --test-name-pattern="^merge-setup-(release-note|at-base) T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` exits 0; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs | grep -c "^[-+]import"` prints 0; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs | grep -c "^[-+].*a.pr.headRel"` prints 0 (the archive call is not edited) (AC-1, AC-2, AC-3).
- [x] 1.4 Make the four H-5 replacements in `docs/openspec-flow.md`, then run the search of "Existing tests that pin what this change touches" again over the edited tree. Check: `grep -c "for a change with a release note) where the rule below allows it" docs/openspec-flow.md` prints 1; `grep -c "takes that place, as row N5 says)" docs/openspec-flow.md` prints 1; `grep -c "^| N5 | the item 5 rows and the merge setup row, no train |" docs/openspec-flow.md` prints 1; `grep -c "when only the base holds the reviews workflow, row N5) and last before" docs/openspec-flow.md` prints 1; `python3 scripts/check.py` prints `all checks passed`; the search's hits saved as `proof/pinned-search.txt`, each hit a row of the table above or added below it there (AC-1, AC-3).
- [x] 1.5 The mutations M1 to M7 of the table above, each by hand in `plugins/openspec/hooks/deliver-check.mjs`, run with `node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`, then restored. Check: each run exits 1 and its failing tests include those of its row; after the last restore `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0 and `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` is the H-1 to H-3 edit alone; each run's names and `suite:` line saved in `proof/mutations.txt` under its `M<n>` (AC-1, AC-2, AC-3).
- [x] 1.6 Conductor: the new and the predecessor's tests on real git, under the slot: `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --test-name-pattern="^merge-setup-(release-note|at-base) T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`. Check: it exits 0; its `suite:` line saved as `proof/real-git.txt` (AC-1, AC-2, AC-3).
- [x] 1.7 Conductor: the real run R-1, as "The real run R-1" says, before the first review round. Check: the four cases print what R-1 expects; their `== <case>`, `exit=`, `next=` and `merge.setup=` lines saved as `proof/real-run.txt`, with the worktree's path written `<repo>`; `/var/tmp/msrn/real-run.mjs` deleted and `git status --short` prints only the change's own files (AC-1, AC-2, AC-3).
- [x] 1.8 Conductor: the own tests of the change's files, under the slot: `node scripts/test-suite.mjs --own-files --direct` (a check, not a gate: this short script's one selective gate is 1.12). Check: it exits 0; its `selected` lines and its `suite:` line saved as `proof/direct.txt` (AC-1, AC-2, AC-3).
- [x] 1.9 Conductor: `openspec validate merge-setup-release-note --type change --strict` at the worktree's root. Check: it prints `Change 'merge-setup-release-note' is valid` and exits 0.
- [x] 1.10 Conductor: right before the gates, `git fetch origin main` and merge `origin/main` when it moved since the plan base (the sibling `train-citation-scan-added-lines` also edits `deliver-check.mjs`), correcting `proposal.md` and `tasks.md` in the same commit when the merge supersedes a claim they make (a moved line, a renamed field); then, under the slot, `node scripts/test-suite.mjs --test-name-pattern="^merge-setup-(release-note|at-base) T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0; the run exits 0; `openspec validate merge-setup-release-note --type change --strict` exits 0 after the merge.
- [x] 1.11 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0, after 1.10; its output line saved as `proof/check-py.txt`; its own `pass` row in `evidence.md`.
- [x] 1.12 Gate: `node scripts/test-suite.mjs --own-files` green, under the slot as the working rules say, after 1.10: the evidence gate, the change's one selective gate. Its `selected` lines and its `suite:` line saved as `proof/own-files.txt`; its own `pass` row in `evidence.md` (AC-1, AC-2, AC-3).

## 2. Review round 1: the setup row lets a noted change go on, and the place of row N5 assigns its release

The working rules above hold. The base is merged only when the coordinator says so (then as task 1.10 says, and T1 to T10 by
name after it); every test run waits for the coordinator's slot.

- [x] 2.1 Make the H-10 edits in `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` (the import, `noteAtBaseRepo` removed, `behindRepo` and `walkTo` added, T1, T2, T5 and T6 edited, T8 to T10 added), and nothing else. Run them before any code edit: `node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` (a red run, not a gate). Check: it exits 1 and the failing tests are exactly T8 and T10 (T1 to T7 and T9 are green on the code of `fd358cef`, as H-10's table says); `grep -c "noteAtBaseRepo" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` prints 0; `grep -c "^test('merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` prints 10; the names, the `suite:` line and the exit line saved as `proof/red-2.txt` (AC-1, AC-2, AC-3).
- [x] 2.2 Make the H-7 and H-8 edits in `plugins/openspec/hooks/deliver-check.mjs`. Check: `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs | grep -c "^[-+].*setupStep"` prints 0 (`setupStep`, its comment and both its calls are `main`'s); `grep -c "function setupStep(setup, update) {" plugins/openspec/hooks/deliver-check.mjs` prints 1; `grep -c "if (byRelease && !five.ahead && !five.uncommitted.length) return assign(" plugins/openspec/hooks/deliver-check.mjs` prints 1; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs | grep -c "^[-+]import"` prints 0; then the touched test file alone, under the slot: `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` exits 0, its `suite:` and exit lines saved as `proof/file-2.txt` (AC-1, AC-2, AC-3).
- [x] 2.3 Make the three H-9 replacements in `docs/openspec-flow.md`, then run the search of "Existing tests that pin what this change touches" again over the edited tree, with the terms `before any work`, `byRelease`, `setupNote`, `noteAtBaseRepo`, `walkTo` and `behindRepo` added. Check: `grep -c "the work goes on and \`assign-release\` takes that place, as row N5 says)" docs/openspec-flow.md` prints 1; `grep -c "the merge setup row let the change go on" docs/openspec-flow.md` prints 1; `grep -c "at the merge setup row, of \`stop-merge-setup\`" docs/openspec-flow.md` prints 0; `grep -c "and \`conflict: true\` in place of the conflict stop" docs/openspec-flow.md` prints 1; `python3 scripts/check.py` prints `all checks passed`; the search's new hits saved as `proof/pinned-search-2.txt`, each hit a row of that table or of H-10's "Kept behaviour" table, or added below them there; a hit of `before any work` is one of the kept tests `nextStep row 3a: ...` and `merge-setup-at-base T6 ...` (both without a release note) or a line of this change's folder that names the first delivery (AC-1, AC-3).
- [x] 2.4 The mutations MA to MO of H-10's table, each by hand in `plugins/openspec/hooks/deliver-check.mjs`, run with `node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` under the slot, then restored. Check: each run exits 1 and its failing tests include those of its row; after the last restore `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0 and `sha256sum plugins/openspec/hooks/deliver-check.mjs` prints the sum taken before MA; `proof/mutations-2.txt` holds that sum on its second line, then each run's failing names, `suite:` line and exit line under its `M<x>` (AC-1, AC-2, AC-3).
- [x] 2.5 Conductor: the new tests on real git, once, by name, under the slot: `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --test-name-pattern="^merge-setup-release-note T" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`. Check: it exits 0; its `suite:` and exit lines saved as `proof/real-git-2.txt`; the `evidence.md` row of this run says whether the fake git suffices for T6 and T10 (both green on both: it does) (AC-1, AC-2, AC-3).
- [x] 2.6 Conductor: the real run R-2, as "The real run R-2" says, before review round 2. Check: the five cases print what R-2 expects; their lines saved as `proof/real-run-2.txt`, with the worktree's path written `<repo>`; `/var/tmp/msrn/real-run-2.mjs` deleted and `git status --short` prints only the change's own files (AC-1, AC-2, AC-3).
- [x] 2.7 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0, after 2.6; its output line saved as `proof/check-2.txt`; its own `pass` row in `evidence.md`.
- [x] 2.8 Gate: `node scripts/test-suite.mjs --own-files` green, under the coordinator's slot as the working rules say, after 2.7 (and after a base merge only when the coordinator called for one): the evidence gate of the revision. Its `selected` lines, its `suite:` line and its exit line saved as `proof/own-files-2.txt`; its own `pass` row in `evidence.md`; `openspec validate merge-setup-release-note --type change --strict` exits 0 at the same commit (AC-1, AC-2, AC-3).

## Workflow follow-up

- The verifier records each gate as its own `pass` row in `evidence.md`, the selective one with its
  `selected` and `suite:` lines (`CLAUDE.md`), the real-git run of 1.6 and the real run of 1.7 as rows of
  their own, before review round 1.
- A merge of `main` after the gates that brings a change to `deliver-check.mjs` or to the flow page's
  edited rows stales the evidence: 2.7 and 2.8 run again, and T1 to T10 by name before them.
- The verifier records 2.5 and 2.6 as rows of their own, and says in 2.5's row whether the fake git suffices.
- The `ship-change` stop row reports `next.missing`, not the reason (the predecessor's follow-up); this
  change does not touch it.
