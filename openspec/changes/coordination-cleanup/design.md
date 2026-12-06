<!-- devkit-stage design result=passed attempt=5 commit=e6493c377736bbabae7fc4936bfe0cd178b403bd -->
# Design

Change: `coordination-cleanup` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(why: [proposal.md](proposal.md); requirements: [requirements.md](requirements.md); record:
`docs/adr/coordination-cleanup.md`, ADR [coordination-cleanup]; tasks: [tasks.md](tasks.md)). Plan
base: the branch at `e6493c37` on `origin/main` `34c1fdf5` (train 49). Every line number below is read
at that base; the implementer finds each passage by its quoted text, not by its number.

## Context

See proposal.md, Why. The facts that shape the approach, each read at the base:

- `plugins/openspec/hooks/conduct-check.mjs` has one live importer: `change-loop.mjs:47`
  (`import { deliveryRow, listWorktrees } from './conduct-check.mjs';`), used at `:1609`, `:1712` (the
  delivery part of `decide`: `deliveryRow({ ref: \`origin/${baseBranch}\`, base: baseBranch }, { id,
  worktree: found.root }, { state, report: delivered })`, inside a `try` whose `catch` gives
  `{ error }`) and `:2049`. `listWorktrees` is `deliver-check.mjs:238`'s, re-exported. The train loop
  (`train-loop.mjs`) does not import it, and the CompozyOS kit only exposes it as a `devkit-kit`
  subcommand (ADR [coordination-cleanup], decision 3).
- `change-loop.mjs` never outputs a row's `actor`: `detailOf` (`:1109-1112`) drops `actor`, `agent`,
  `askable` and `blockedState`, and the loop reads `next.agent` for the hand-off.
- Test files import the live part directly: 11 suite files import `actorOf`, `deliveryStep`,
  `deliveryRow`, `conductState` or the whole module (D-5).
- `scripts/check.py#check_panel_parity` (`:211-248`) reads `CHANGE_ID_RE` and `NOT_IDS` from
  `conduct-check.mjs`; when the file is missing, the `NOT_IDS` comparison is skipped in silence and the
  `CHANGE_ID_RE` one reports "not found".
- The CompozyOS kit resolver lists `conduct-check` in its template and in the repository's copy, whose
  hash `.compozy/kit-manifest.json:32` records.
- The old pane's modules are imported only by each other and by `report.test.tsx`; `register.tsx`
  imports none of them (import graph read file by file, D-11).

## Goals / Non-Goals

**Goals:** one home for the delivery row with the same behaviour; nothing shipped or documented that
names a removed piece; every guard that stays proven by a test that fails when the guard breaks.

**Non-Goals:** trimming `deliver-check.mjs`, `guard.mjs` or `release-merge.mjs` exports the removed
file was the last caller of (`guard.mjs#listRoadmapsAt` is left with only its own test, see Open
Questions); renaming moved tests; any edit of `openspec/config.yaml`'s `ADRs:` line (the delivery
writes it, as `train-failure-record` did).

## Decisions

### D-1 The new module: `plugins/openspec/hooks/delivery-row.mjs`

Header comment: `// The delivery row of a change: deliver-check's next step with its actor, agent and final state, and the four overrides the change loop applies (design D9). Read-only: never writes, never fetches.`
(the words `never fetches` are read by the test of D-13 G-9). Content, copied from `conduct-check.mjs`
in this order, each block byte-identical but for D-3 and two comments: `:73` (it describes the host
branch D-3 removes) becomes `// The actor and agent of each deliver-check step.`, and `:512`'s
"deliver-check's report as a conduct row" becomes "deliver-check's report as a delivery row". The
step name `conductor-task` (`:66`) stays: it is a deliver-check step.

1. Imports: `execGit`, `spawnGit` from `./guard.mjs`; `ADR_DIRS`, `changeAdrs` from
   `./deliver-check.mjs`; `PIN_FILE`, `classifyConflict`, `assignBlockingAt`, `resolveRoadmapTicks`
   from `./release-merge.mjs`; `join`, `dirname` from `node:path`; `fileURLToPath` from `node:url`.
   This is exactly the set of names the copied blocks use and do not declare, resolved mechanically
   at the base (`proof/resolve.txt`, task 1.1: every top-level name of `conduct-check.mjs`, imports
   and declarations, searched as an identifier in the copied ranges `:30-36`, `:48-87`, `:90-118`,
   `:250`, `:313-319`, `:341-529`, comments and quoted strings left out; without `:250` the result
   also lists `step`).
2. `git`, `gitOk`, `resolves` (the three small git helpers the overrides call), then
   `const step = (name, reason, extra = {}) => ({ step: name, reason, ...extra });` (`:250`): every
   override builds its row with it (`adrClash` `:413`, `releaseConflict` `:429-451`, `assignConflict`
   `:468-483`, `trainRejoin` `:496-506`). A missing `step` would not show as a crash in `adrClash`,
   whose `catch` returns `null` on any error, so the `renumber-adr` override would vanish in silence;
   G-19 (D-13) is the test that catches any missing name.
3. `TDD`, `COMMIT`, `PLANNER`, `SUBAGENT`, `MAIN`, `ASKABLE`, `OWNER`, `GITHUB`, `STOP`, then
   `export function actorOf(step)` (conduct-check `:48-87`, D-3).
4. `OWNER_GATE`, `stateOf` (`:90-118`, D-3), exported as `export function stateOf`.
5. `export function deliveryStep(change, report)` (`:313-319`, D-3).
6. The section comment containing `the overrides (design D9)` (`:341`), then `RELEASE_MERGE`,
   `openPrOf`, `unpushedMerge`, `conflictedPaths`, `threeVersions`, `export { ADR_DIRS }`, `ADR_FILE`,
   `adrClash`, `releaseConflict`, `assignConflict`, `export function trainRejoin`, and
   `export function deliveryRow(ctx, row, d)` (`:516-529`), the last block of the file. The order
   matters: `change-loop-next.test.mjs:560` slices the file from `the overrides (design D9)` to
   `function deliveryRow(`.

Exports: `actorOf`, `stateOf`, `deliveryStep`, `deliveryRow`, `trainRejoin`, `ADR_DIRS`, plus any
export `conduct-check.mjs` gave one of these blocks. No CLI, no `main`, no `isMain`.

Not copied (the dead part, deleted with the file): `MAX_PARALLEL`, `FRESH_MS`, `tickedAt`,
`RUNNABLE`, `findWorktree`, `mainRoot`, `CRITERIA`, `proposeSchema`, `planArtifactsOf`, `planFacts`,
`planningStep`, `dependencyStep`, `CLEAN_KEYS`, `cleanOf` (the loop has its own,
`change-loop.mjs:1570`), `deliver`, `serializeArchives`, `blockedRow`, `unfinishedWork`,
`NEW_CHANGE_CMD`, `archivedOn`, `missingChange`, `evaluate`, `selectDispatch`, `summarizeRound`,
`cutId`, `sessionPrefixes`, `briefOf`, `backgroundOf`, `addSessions`, `pollSeconds`, `sleepSync`,
`signature`, `roundOf`, `compute`, `conclude`, `conductState`, `parseArgs`, `renderHuman`, `main`,
`isMain`, `mtime` and the `listWorktrees` re-export. None of them is used by a copied block (the
mechanical resolution above); the imports of the dead part (`readFileSync`, `existsSync`, `statSync`,
`realpathSync`, `createHash`, `changeSchemaAt`, `changeFlow`, `changeDeclaresOrInstalled`, `findRoot`,
`parseRoadmap`, `readValue`, `schemaFile`, `readTrainSetting`, `listRoadmapsAt`, `afterIdOf`,
`readRepoSettings`, `FlowUsageError`, and the other `deliver-check.mjs` names) are not carried.

Alternatives: into `deliver-check.mjs` (rejected by ADR [coordination-cleanup] decision 3: it is the
consumer CI boundary); keep `conduct-check.mjs` as a re-export shim (rejected, decision 2).

### D-2 `change-loop.mjs` imports

`:47` becomes `import { deliveryRow } from './delivery-row.mjs';` and `listWorktrees` joins the
existing import line from `./deliver-check.mjs` (the same function the re-export gave). The comments
naming `conduct-check` (`:4`, `:1121`, `:1270`, `:1350`, `:1568`) are reworded to name
`delivery-row.mjs` or "the retired conductor" as each sentence means; no code line changes.

### D-3 The host branch of `actorOf` goes

`actorOf(step, host)` gave `{ actor: 'session', agent: TDD }` for `implement` under `host === 'app'`,
the child-session row of ADR 0006, and `deliveryStep` passed `report.host`. The new `actorOf(step)`
takes no host and `deliveryStep` passes none; `stateOf` drops `case 'session':` from its runnable
cases. Every other map line (including the planning and `wait-dependencies` steps) moves unchanged, so
`conduct-check-rows.test.mjs:447`'s full step table passes unchanged. What the loop decides does not
change: under the app host the old row and the new one have the same `agent` (`TDD`) and the same
`state` (`ready to run: implement`), and the only differing field, `actor`, is dropped by
`change-loop.mjs#detailOf` before output. The test that pinned the host branch is split (D-6, row
S-22).

### D-4 The moved tests and their harness

Two new test files, each with the header of its source file adapted (`// Tests for delivery-row.mjs ...`):

- `plugins/openspec/hooks/delivery-row.test.mjs`: from `conduct-check-rows.test.mjs` the tests at
  `:447`, `:480` (split), `:514`, `:528` (split), `:560`, `:575`, `:587`, `:597`, `:608`, `:621`,
  `:667`, `:679`, `:693`, `:702`, `:716`, `:741`, `:754`; from `conduct-check-sessions.test.mjs`
  `:22` (split), `:348`, `:362`, `:369`, `:440`, `:452`, `:462`, `:472`, `:478`, `:491`, `:508`,
  `:512`. 29 moved tests, plus the two new ones of D-13 (G-1 and G-19): 31 tests.
- `plugins/openspec/hooks/delivery-row-release.test.mjs`: from `conduct-check-release.test.mjs`
  `:38`, `:47`, `:59`, `:69`, `:85`, `:103`, `:119`, `:134`, `:214`, `:224`, `:233`, `:241`, `:248`,
  `:260`, `:271`. 15 tests.

A moved test keeps its name, every assertion and every string literal; its import lines change. Only
comment lines are reworded: a comment line in a moved section or a copied helper that names
`conduct-check` names `delivery-row.mjs` instead (at the base: `conduct-check-release.test.mjs:212`,
`:222-223`, `conduct-check-rows.test.mjs:544-545`, `conduct-check-sessions.test.mjs:439`, and the
header comment of `conduct-check-fixtures.mjs:1`, rewritten for the new file). After the move,
`grep -n "conduct" plugins/openspec/hooks/delivery-row*.mjs` hits only lines that are not comments,
all kept unchanged:

- the kept test names holding `conduct:`, `conduct pin:`, `AC-4 conduct:` or `AC-10 conduct:`;
- the step name `conductor-task` (`conduct-check-release.test.mjs:224-228`);
- the assertion message `'the conductor wrote nothing'` (`conduct-check-sessions.test.mjs:518`);
- the fixture value `'phase 2 has tasks the conducting session does: 2.1, 2.3'`
  (`conduct-check-release.test.mjs:226`).

The file-local helpers the moved tests call move with them, byte-identical (derived at the base by
closing over the moved tests' names): from `conduct-check-rows.test.mjs` `CAP`, `TWO_PRS_CONFIG`,
`twoPrsConflict`, `listedBases`, `mergedChange`, `reviewedAt`, `mergedArchive`; from
`conduct-check-sessions.test.mjs` `PIN_DOC`, `pinConflictRepo`, `adrRepo`; from
`conduct-check-release.test.mjs` `mergeTreePaths`, `handMerge`. The three splits (the dropped assertions are listed in D-6):

- `:480` keeps the `deliveryStep` assertions and drops the `selectDispatch` one; name unchanged.
- `:528` keeps the row assertions on `b` and drops the dispatch assertion on the independent change;
  renamed `conduct: a conflict that also has README.md is resolve-base-conflict`.
- `S-22` (`conduct-check-sessions.test.mjs:22`) keeps the `cli`, no-host, `commit` and `cliRow`
  assertions and drops `actorOf('implement', 'app')` and the `app` row; renamed
  `conduct: implement is the subagent tdd-implementer, whatever the host`.

The harness: `plugins/openspec/hooks/delivery-row-fixtures.mjs` (new). It takes from
`conduct-check-fixtures.mjs` only the helpers the 44 moved tests import (the implementer lists them
from the moved files' import lines; at the base they include `byId`, `planStep`, `writeChange`, `at`,
`cf`, `T0`, `hashOf`, `REPORT`, `TDD`, `headOf`, `writeReviews`, `readyChange`, `openPr`,
`conflictRepo`, `ARCHIVE_PR`, `archiveGh`, `archiveRepo`, `ADR_BODY`, `NOTED_ROUND`, `runStep`,
`notedConflict`, `roadmapOf`, `oneChange`, `prJson`, `check`, `PR_BODY`, `NO_TALK`, `MERGED_PR`, and
what they and the moved local helpers call: `CONTENTS`, `PROPOSAL`, `TASKS`, `RETRO_NONE`, `planFiles`,
`HOOKS`, `CONTEXT0`, `STEP_ENV`, `OTHER_RELEASE`), byte-identical, never `cli` (it runs
`conduct-check.mjs#main`, and no moved test calls it), and exports its own `roundRepo(opts)`:

`roundRepo(opts)` calls `test-fixtures.mjs#roundRepo(opts)`, imported under another name
(`roundRepo as baseRoundRepo`) so that the copied helpers that build a round (`oneChange`,
`conflictRepo`, `archiveRepo`, `notedConflict` and the others) call the wrapper unchanged, and returns
that harness with one member set, `state()` (in phase 1 it replaces the old member), which returns `{ changes }`: one row per linked worktree whose branch is `<id>` or
`chore/archive-<id>` (the archive branch wins for one id, as `change-loop.mjs#locate` does) and whose
change folder `deliver-check.mjs#locateChange(worktree, id)` finds (the worktrees from
`deliver-check.mjs#listWorktrees(t.main)`, the main checkout left out); each row is built as
`conduct-check.mjs:639-640` builds it: `const { next, state: rowState, delivered } = deliveryRow(ctx, { id, worktree }, { state, report })`,
then `{ id, branch, worktree, schema: report.schema, next, state: rowState, deliver: delivered }`
(the moved tests read `c.deliver.next` and `c.schema`), with
`state = collectState(worktree, id, { env: cleanEnv, gh: t.ghFor(worktree) })`,
`report = buildReport(state, cleanEnv)`, `ctx = { ref: \`origin/${base}\`, base }` and `base` read as
`readRepoSettings(t.ghFor(t.main)).settings.default_branch`; a throw gives `{ id, branch, worktree,
error }`. This is the call sequence of `change-loop.mjs:1707-1712`. `cleanEnv` is
`test-fixtures.mjs`'s shared constant: it blanks the five keys `conduct-check.mjs#cleanOf` deleted, and
every reader of them in `deliver-check.mjs` and `guard.mjs` tests them for truth
(`deliver-check.mjs:340`, `:3412`, `:3809`, `:3828`, `:3910`; `guard.mjs:333`, `:336`), so a blank key
reads as a missing one. The harness's own imports: `listWorktrees`, `locateChange`, `collectState`, `buildReport` from
`./deliver-check.mjs`, `readRepoSettings` from `./merge-setup.mjs`, `deliveryRow` from
`./delivery-row.mjs`; the copied helpers keep the source's other import lines, without the one from
`./conduct-check.mjs`. The harness imports nothing from `change-loop.mjs`, so the map's hub rule for
`change-loop.mjs` is untouched (D-7). The fixtures make temporary folders only through
`test-fixtures.mjs` (`test-tmp.test.mjs` scans `*-fixtures.mjs`).

The two new test files, and the helpers moved into them that call `roundRepo` (`pinConflictRepo`,
`adrRepo`), import `roundRepo` from `./delivery-row-fixtures.mjs`, never from `./test-fixtures.mjs`:
only the wrapper gives `state()` once phase 2 drops the old member.

Rule: a moved test that fails with its assertions unchanged stops the phase; the implementer reports
the test, the failure and the row field it read, and the plan is revised before any assertion moves.

### D-5 Imports retargeted (no assertion changes)

| File | Today | After |
| --- | --- | --- |
| `change-loop-guard-modes.test.mjs:13` | `actorOf` from `./conduct-check.mjs` | from `./delivery-row.mjs` |
| `change-loop-next.test.mjs:15` | `actorOf` from `./conduct-check.mjs` | from `./delivery-row.mjs` |
| `change-loop-next.test.mjs:560` | `read('conduct-check.mjs')` | `read('delivery-row.mjs')`; the variable keeps its name |
| `change-loop-next.test.mjs:584` | name `... match conduct-check's actorOf` | name `... match delivery-row's actorOf` |
| `delivery-models-archive.test.mjs:16`, `delivery-models-rows.test.mjs:16` | `deliveryStep`, `actorOf` | from `./delivery-row.mjs` |
| `delivery-train-archives.test.mjs:16` | `deliveryRow`, `actorOf`, `conductState` | `deliveryRow`, `actorOf` from `./delivery-row.mjs`; `conductState` leaves with its test (D-6) |
| `delivery-train-boarding.test.mjs:14` | `deliveryRow` | from `./delivery-row.mjs` |
| `delivery-train-after.test.mjs:1699-1704` | `conductFile`, `conductRow(s, id)` spawn the CLI with `--change` | `conductFile` goes; `conductRow(s, id)` keeps its name and its process boundary: it runs, through `s.run` from the main checkout with the session's env, `['node', '--input-type=module', '-e', ROW_SCRIPT, id]` and returns `JSON.parse(stdout).changes.find((c) => c.id === id)`. `ROW_SCRIPT`, a constant of the test file, imports by absolute file URL `listWorktrees`, `locateChange`, `collectState`, `buildReport`, `makeGh` (`deliver-check.mjs`), `readRepoSettings` (`merge-setup.mjs`), `cleanOf` (`change-loop.mjs`) and `deliveryRow` (`delivery-row.mjs`), and prints `{ changes: [row] }` for the one id as D-4's `state()` builds it (env `cleanOf(process.env)`, gh `makeGh(worktree, env)`, base from `readRepoSettings(makeGh(cwd, env))`). The assertions at `:1879-1881` are unchanged |
| `release-note.test.mjs:14` | `import * as C from './conduct-check.mjs'` | `from './delivery-row.mjs'`; test `:301` renamed `release-note AC-5 adrs: ADR_DIRS and ADR_LINES live in deliver-check.mjs and delivery-row.mjs re-exports ADR_DIRS`, its assertion `C.ADR_DIRS === D.ADR_DIRS` unchanged |
| `release-tags.test.mjs:16` | `deliveryStep` | from `./delivery-row.mjs`; the message at `:625` becomes `tag-release joins the main-session steps of the delivery row` |
| `train-head-gate.test.mjs:11` | `actorOf` | from `./delivery-row.mjs` |
| `deliver-check-archive-summary.test.mjs:356` | name ending `(conduct-check reads them)` | ending `(the delivery row reads them)` |
| `change-loop-release-note.test.mjs:303-307` | `fresh-base-check 9` spawns `conduct-check.mjs` and reads the headers of `conduct-check.mjs` and `deliver-check.mjs` | the spawn goes; the header loop reads `['delivery-row.mjs', 'deliver-check.mjs']`; one assertion is added (D-13 G-9) |

`delivery-train-after.test.mjs` imports nothing new at module level; its spawned script reads
`delivery-row.mjs` and `change-loop.mjs`. It is already in `files['plugins/openspec/hooks/conduct-check.mjs']`
(so the swapped key of D-7 keeps it) and in `KEPT_HUB_READERS['plugins/openspec/hooks/change-loop.mjs']`.

### D-6 Deleted tests: each with the invariant it kept and why it is gone

The invariants of the conductor's round mode, worktree discovery, planning and dependency rows,
dispatch, sessions, `--change` CLI, watch and unfinished-work report were facts about
`conduct-check.mjs`'s own output. Since round 15 the change loop decides every step
(`flow-check` for planning, `roadmap-loop.mjs` for dependencies, `change-loop.mjs#locate` for
worktrees), and nothing live reads that output; each invariant that still exists is pinned where its
code lives (named per group).

| Source | Tests (line: name) | Invariant kept | Why it no longer exists / where it lives now |
| --- | --- | --- | --- |
| `conduct-check-rows` | 25 `harness: two worktrees read different pr-view fixtures through ghFor` | the round harness gives each worktree its own gh | the round harness goes; the new `state()` reuses `ghFor` unchanged and every moved conflict test exercises it |
| `conduct-check-rows` | 40 `parseRoadmap reads text and readRoadmap is the same parse of the file` | `guard.mjs#parseRoadmap` equals the file read | `parseRoadmap`'s production reader is `project-loop.mjs`, tested in `roadmap-loop.test.mjs` and `roadmap-board.test.mjs`; the conductor's use goes |
| `conduct-check-rows` | 51, 62, 71, 78, 87, 97 (the roadmap from origin/main, the current round, round 2 in one call, roadmapDone, `--round`, a missing `after:`) | which round the conductor conducts | round mode goes; the roadmap loop's rounds are pinned by `roadmap-loop.test.mjs` and `roadmap-named.test.mjs` |
| `conduct-check-rows` | 105 `plan files come from the stage declaration` | the conductor's plan-file list | planning rows go; `flow-check` reads the declaration (`flow-check.test.mjs`) |
| `conduct-check-rows` | 125, 137, 146, 156, 167, 174, 181, 191 (worktree reuse, archive worktree, local branch, `--track`, `-b`, `create`, prunable, creation path) | the conductor's worktree and create rows | those rows go; the loop locates a change with `change-loop.mjs#locate` (`change-loop-remote-state-locate.test.mjs`) and opens one with its `open` step (`change-loop-open.test.mjs`) |
| `conduct-check-rows` | 202, 214, 227, 242, 257, 273, 295, 305, 321, 330 (grill, plan, readiness, revise-plan, approve, schema, new-change, devkit-lite, ticked task, `planningStep` pure) | the conductor's planning rows | planning rows go; `flow-check` is the one oracle of the planning stages (`flow-check.test.mjs`, `change-loop-next.test.mjs`) |
| `conduct-check-rows` | 339, 357, 372, 378, 387, 410, 419, 434 (after A, rebase, audit ACCURATE/OUTDATED/UNVERIFIABLE, rebase in progress, `dependencyStep`) | the conductor's dependency rows and plan audit | dependency rows and `audit.md` go; `after:` is read by `roadmap-loop.mjs#classifyLines`, pinned in `roadmap-named.test.mjs` (`D-2 classifyLines` tests at `:861-866`, and `AC-8 a line after default/x waits while x is not archived and starts once it is` at `:908`, with its neighbours to `:928`) |
| `conduct-check-rows` | 489 `DEVKIT_BRANCH in the parent env does not change a worktree's selection` | the conductor's env cleaning | `conduct-check.mjs#cleanOf` goes; the loop's own `cleanOf` (`change-loop.mjs:1570`) has the same five keys and its tests |
| `conduct-check-rows` | 498 `a deliver-check error in one worktree blocks that change while another still gets its row` | one change's error stays its own | the round goes; the loop's `{ error }` row is pinned by `change-loop decide: B17 a delivery checker that throws ends blocked and exits 3` (`change-loop-next.test.mjs`) |
| `conduct-check-rows` | 778, 802 (archive serialization, override 3) | two archives of a round are serialized | `serializeArchives` is round mode; the train serializes archives in a train project (`delivery-train-archives.test.mjs`) |
| `conduct-check-rows` | 813, 826, 838, 874, 888 (dispatch, three at a time, main not capped, five AC-7 forms, A blocked) | the round's dispatch and end | dispatch goes with the round |
| `conduct-check-rows` | 903, 917 (`--watch`) | the conductor's watch | the CLI goes; `deliver-check --watch` keeps its own tests (`deliver-check-cli.test.mjs`) |
| `conduct-check-rows` | 926, 942, 952, 960, 982 (`--json`, human output, `--busy`/`--round`, exit 3, the checker never writes) | the conductor's CLI contract | the CLI goes; the "never writes, never fetches" header of the live part is read by G-9 |
| `conduct-check-rows` | assertion of 480: `selectDispatch` of the unknown-step row | an unknown step is not dispatched | dispatch goes |
| `conduct-check-rows` | assertion of 528: the independent change `c` is dispatched | one conflict does not stop the round | dispatch goes |
| `conduct-check-sessions` | assertions of 22: `actorOf('implement', 'app')` is `session`; the `app` row | the child-session row of ADR 0006 | removed (D-3); ADR 0006 gets its Note |
| `conduct-check-sessions` | 34, 47, 56, 67, 76, 95, 109, 118, 127 (app host rows, `sessionPrefixes`, session descriptor, version 2, session cap) | the child sessions' rows and names | the child sessions go (ADR 0006 Note, ADR 0044) |
| `conduct-check-sessions` | 140, 158, 171, 195, 216, 224, 234, 244, 253, 269 (`--change` CLI and existence) | the conductor's one-change CLI | the CLI goes; the loop's `--change` existence rules are pinned in `change-loop-remote-state-locate.test.mjs` and `change-loop-next.test.mjs` |
| `conduct-check-sessions` | 285, 293, 306, 322 (unfinished) | the conductor's unfinished-work report | it goes; the `/devkit` opening's unfinished list is `changes-under-way.mjs`'s (`changes-under-way.test.mjs`) |
| `conduct-check-sessions` | 394 `field-fixes 10 verdict: an audit with ACCURATE first ...` | the plan audit's first `Verdict:` line | `audit.md` had one reader, the conductor; the spec delta of `verdict-files` drops it, the other readers keep their tests |
| `conduct-check-sessions` | 403, 412, 420 (`stage-roles flow conduct-check: ...`) | the conductor's decisions-file planning row | planning rows go; `flow-check` reads the declaration (`flow-check.test.mjs`, stage-roles tests) |
| `conduct-check-release` | 170 `release-note AC-16 conduct: a note newer than readiness.md hands readiness` | a newer note sends the plan back to readiness | lives in `flow-check.test.mjs:1129` (`release-note AC-16 stages: a note newer than readiness.md makes it stale`) |
| `conduct-check-release` | 192 `release-note AC-12 conduct: a note changed after the approval answers approve with that reason` | a changed note asks the approval again | lives in `deliver-check-records.test.mjs:46` and `change-loop-release-note.test.mjs:53`; the spec delta of `change-delivery` drops the conductor |
| `delivery-train-archives` | `:335` `delivery-train AC-9: two archives at the archive step both go on in a train project, and one waits for the other without the key` (with its helpers `archiveRows` at `:333` and `atArchive` at `:313`, used by no other test) | round-mode archive serialization under a train | `serializeArchives` is round mode; the loop's archive rows stay pinned in the same file |
| `flow-check` | `:387` `flow-check AC-6: conduct-check gives the same planning step with headers` (with the `conductState` import at `:17`) | the conductor reads stage headers as flow-check does | planning rows go; flow-check is the one oracle |
| `roadmap-named` | `:1435`, `:1439`, `:1442`, `:1445` (AC-8 `dependencyStep`) and `:1455`, `:1460` (`stepOfB` through `t.state`), with `import * as CC` at `:22` | a named roadmap's `after:` waits in the conductor | dependency rows go; pinned in the same file, `roadmap-named.test.mjs` (`D-2 classifyLines` at `:861-866`; `AC-8 a line after default/x waits while x is not archived and starts once it is` at `:908`, with its neighbours to `:928`). The helpers `factsOf` (`:1434`), `planned` (`:1449`) and `stepOfB` (`:1454`) and the invariant comment at `:1433` leave with the six tests; `roundRepo` and `put` stay imported (other tests use them) |
| `version-pin` | `:288` `version-pin AC-2 conductor: a version-1 change after the upgrade is asked its readiness, not the added plan file`, `:337` `version-pin AC-3 conductor: a version-2 change is asked the added plan file`, `:344` `version-pin AC-3 conductor: a version-2 change is not asked readiness`, `:560` `version-pin AC-4 conductor: an unreadable recorded flow falls back to the installed schema` (with their helper `conductor()` at `:274-286`, whose `t.state()` at `:284` is the removed round harness, and the constants only it reads: `ROUNDS` `:270`, `PLAN_PROPOSAL` `:271`, `SCHEMA_LIST_FILES` with its comment `:272-273`; `roundRepo` and `put` stay imported, `:635`, `:671`, `:676` and `:394` use them) | `planArtifactsOf` reads the change's own flow version, and an unreadable pin falls back to the installed schema | planning rows go; `flow-check` reads the pinned flow: `version-pin AC-2 readout` (`:187`), `version-pin AC-3 readout: a version-2 change is asked the added stage, not the removed one` (`:296`), `version-pin AC-4 guard: an unreadable recorded flow falls back to the installed schema` (`:543`) in the same file |

Counts: 44 moved; 51 + 27 + 2 = 80 deleted from the three conduct files (the three splits counted as
moved), and 12 deleted in other files (1 + 1 + 6 + 4): 92 deleted tests.

### D-7 Fixtures, the map and the map's own tests

- `plugins/openspec/hooks/test-fixtures.mjs`: `:14` drops the `conductState` import; `roundRepo`
  (`:387-425`) drops its `state` member; the section comments at `:380` and `:927` stop naming
  `conduct-check` (`from conduct-check.test.mjs` becomes `the round harness of the delivery-row tests`).
- `scripts/test-map.json` (rules S1 to S8, M1 to M8 of CONTRIBUTING.md):
  - `files`: the key `plugins/openspec/hooks/conduct-check.mjs` is replaced by
    `plugins/openspec/hooks/delivery-row.mjs` with the same 37-file list minus the three conduct test
    files plus `delivery-row.test.mjs` and `delivery-row-release.test.mjs` (36 files); the key
    `plugins/openspec/hooks/conduct-check-fixtures.mjs` is replaced by
    `plugins/openspec/hooks/delivery-row-fixtures.mjs` with the two new test files; in every other key that lists a
    conduct test file (the two `plugin.json` keys of `core` and `openspec`, `compozy-driver.mjs`,
    `deliver-check-fixtures.mjs`, `deliver-check.mjs`, `fixtures/`, `guard.mjs`, `jira-task.mjs`,
    `machine-probe.mjs`, `merge-setup.mjs`, `project-loop.mjs`, `release-merge.mjs`,
    `roadmap-loop.mjs`, `run-file.mjs` under `plugins/openspec/hooks/`, `plugins/openspec/schemas/`
    and `scripts/gen-catalog.py`) the three are replaced by the two, kept sorted.
  - `direct`: `conduct-check.mjs` is replaced by `delivery-row.mjs` with
    `[delivery-row.test.mjs, delivery-row-release.test.mjs, train-head-gate.test.mjs]`.
  - `slow`: the three conduct files are replaced by the two new ones.
  - No key for `change-loop.mjs` changes (D-4: the harness does not import it).
- `plugins/openspec/hooks/test-suite.test.mjs` pins, edited with the map:
  `SPLIT_PARTS` loses `'conduct-check'` (`:41`); the `ran` list (`:180`) loses `'conduct-check'` and
  `assert.equal(ran.length, 29)` becomes `28`; the `dropped` list of `change-loop.mjs` (`:1186`)
  replaces `'conduct-check'` with `'delivery-row'` and `'delivery-row-release'`; the stem lists at
  `:1216` and `KEPT_HUB_READERS` for `deliver-check.mjs` (`:1277-1284`, an exact set) replace the three
  conduct stems with the two; `HUB_DROPPED` and `HUB_OWN` (`:1292`, `:1308`) rename the key to
  `delivery-row.mjs`, `HUB_OWN` = `['delivery-row', 'delivery-row-release']`; `DIRECT_ENTRIES`
  (`:2168`) renames the key with the three files above; the hub list at `:2203` names
  `delivery-row.mjs`. Before editing, the implementer runs
  `grep -n "conduct" plugins/openspec/hooks/test-suite.test.mjs` and edits every hit; the list above
  is what the base holds.
- Phase 1 adds the new files to the map beside the old ones (both sets listed) so the suite stays
  green while `conduct-check.mjs` still exists; phase 2 removes the old ones.

### D-8 `scripts/check.py#check_panel_parity`

Kept, with its four comparisons on live copies:

| Copy in `plugins/panel/hooks/grammar.ts` | Compared with | How |
| --- | --- | --- |
| `SECTION_RE` | `plugins/openspec/hooks/deliver-check.mjs` | unchanged: `expect_literal` |
| `TASK_RE` | `plugins/openspec/hooks/deliver-check.mjs` | unchanged: `expect_literal` |
| `CHANGE_ID_RE` | `plugins/openspec/hooks/guard.mjs` (`isChangeId`, `:2005`, the only copy of the literal in that file) | `expect_literal("CHANGE_ID_RE", "guard.mjs")` |
| `NOT_IDS` | `plugins/openspec/hooks/deliver-check.mjs#locateChange` (`:544`: `if (!/^[\w.-]+$/.test(id) \|\| id === '.' \|\| id === '..' \|\| id === 'archive') return null;`) | the line after the anchor `export function locateChange(root, id) {`; its names are the `id === '<x>'` operands; compared as sorted sets |

Why `deliver-check.mjs#locateChange` for `NOT_IDS`: it is the rule that turns an id into a change
folder, which is what the panel's `isChangeId` guards; it lives in the same pack and file as the other
two comparisons; and `deliver-check.mjs` stays whole (ADR [coordination-cleanup], decision 4). The
other live copy, `plugins/compozy/skills/screen-design/scripts/screens-check.mjs:210`, is a CLI
argument rule of another pack.

Problems, each named with `grammar.ts`'s path: no `NOT_IDS` list in `grammar.ts`; `deliver-check.mjs`
not found; no `locateChange` anchor; the names differ. A missing checker file is now a named problem
for `NOT_IDS` too (today it is skipped in silence). The docstring (`:212-213`) and the module docstring
line (`:6`) name the new sources. `grammar.ts`'s header comment and the comment above `CHANGE_ID_RE`
(`:9`) name `guard.mjs#isChangeId` and `deliver-check.mjs#locateChange`.

Tests: in `plugins/openspec/hooks/guard.test.mjs`'s `scripts/check.py` section, through its existing
`lint(files)` helper (`python3 scripts/check.py --root <tmp>`); `guard.test.mjs` is already in
`files['scripts/check.py']`, so the map needs no entry (G-10 to G-13, D-13).

### D-9 Consumer CI: the three files and their imports

- The consumer template downloads exactly three files:
  `plugins/openspec/skills/devkit/templates/devkit-reviews.yml:20-23` (`base=https://raw.githubusercontent.com/chacal88/devkit/{{ref}}/plugins/openspec/hooks`,
  then one `curl` each for `guard.mjs`, `deliver-check.mjs`, `merge-setup.mjs`) and runs
  `node "$RUNNER_TEMP/deliver-check.mjs" --ci` at `:24`; the flow page shows the same lines at
  `docs/openspec-flow.md:796-799`. The repository's own workflow runs the checkout's copy
  (`.github/workflows/devkit-reviews.yml:16`).
- Imports: `guard.mjs:55-60` imports node built-ins only, with three dynamic imports, `:1862`
  (`./roadmap-loop.mjs`) and `:1865` (`./change-loop.mjs`), both on the hook-lock path, and `:2206`
  (`./deliver-check.mjs`, the `ci` entry); `deliver-check.mjs` imports `./merge-setup.mjs` (`:12`) and
  `./guard.mjs` (`:18`) and has no dynamic import; `merge-setup.mjs:9` imports `./guard.mjs`. None names
  `conduct-check.mjs`; after this change none names `delivery-row.mjs` (the `change-loop.mjs` that
  `guard.mjs:1865` loads on a hook path imports it, and is never downloaded or reached by `--ci`).
- Existing tests that pin it, unchanged: `merge-setup.test.mjs:68-72` (the template's three `curl`
  targets), `release-note.test.mjs:818` (`deliver-check.mjs` names no relative module but `guard.mjs`
  and `merge-setup.mjs`), `deliver-check-archive-summary.test.mjs:527` and
  `delivery-train-after.test.mjs:1350` (`--ci` run from a folder holding only the three files). New:
  G-14 (D-13).

### D-10 The CompozyOS kit

`plugins/compozy/kit/templates/bin/devkit-kit`: the usage example `:8` goes; `:15` lists
`deliver-check`, `change-loop`, `roadmap-loop` and `compozy-driver`; the `case` at `:145` drops
`conduct-check`; the message at `:147` becomes
`devkit-kit: unknown subcommand '${subcmd}' (expected deliver-check, screens-check, change-loop, roadmap-loop, compozy-driver or review-round)`.
`.compozy/bin/devkit-kit` and the hash in `.compozy/kit-manifest.json` are re-rendered by
`node plugins/compozy/kit/scripts/install-kit.mjs .`, never edited by hand. On the base merged after
phase 2 (`origin/main` `4cdd24e1`) the manifest is stale on its own: the digests of
`agents/commit-and-pr/AGENT.md` and `agents/pr-verifier/AGENT.md` do not match those files (which equal
their templates), and `pack` reads `0.6.4` against the pack's `0.7.3`. The same re-render corrects all
three.
`plugins/compozy/kit/scripts/devkit-kit.test.mjs`: the stub comment `:37`, the stubs `:55` and `:75`
go; the test at `:114` runs `['deliver-check', 'arg1']`, its assertions unchanged; `SEVEN` (`:223`)
becomes `SIX` without `conduct-check`, and the test at `:311` is renamed
`compozy-resolver subcommands: the unknown-subcommand message lists all six`; one test is added (G-15).
`docs/compozy-kit.md:28` and `plugins/compozy/README.md:22` read "reading `flow-check` and, through its
delivery row, `deliver-check`".

### D-11 The panel pack

Deleted: `plugins/panel/hooks/{pane.tsx, commands.ts, conducted.ts, report.test.tsx, detail.ts,
steps.ts, report.ts, sessions.ts}` and `plugins/panel/hooks/fixtures/{change, deliver, deliver-open,
messages, sessions, tasks, worktrees}.ts`. Kept fixtures: `board`, `config`, `flow`, `phases`,
`proposal`, `state`.

Dead members removed from kept files (each with no importer among the kept files: `band.tsx`,
`change-panel.ts`, `document-screen.ts`, `help-panel.ts`, `lines.ts`, `look.ts`, `model.ts`,
`phases.ts`, `project.ts`, `reads.ts`, `register.tsx`, `roadmap-panel.ts`, `rows.tsx`,
`stage-detail.ts`, `text.ts`, the three kept tests and the kept fixtures):

- `grammar.ts`: `OWNER_RUN_RE` (`:17`) and its comment (`:15`); the comments of D-8.
- `look.ts`: `PANE_COLOR` (`:22`) and `paneColor` (`:25`); the header comment (`:1`) becomes
  `// The mock's palette (coordination-panels D-3): one home for the colours the panels draw. Pure.`
- `lines.ts` (comment only, no member removed): the header's two lines (`:1-2`) become
  `// The one-line helpers the panels use (coordination-panels D-3): a clipped text, the proposal's summary line, a run's error line and`
  and `// whether a line says GitHub limited the calls. Pure.` (they said "both panes" and named
  `detail.ts` and `report.ts`).
- `i18n.ts`: everything but `Lang`, `langOf` and the `PluginOptions` import they need. Removed: the
  exports `StepKey`, `STEP_KEYS`, `WordKey`, `WORD_KEYS`, `TagKey`, `UiText`, `STEP_IDS`,
  `ITEM_NAMES`, `uiText`, and the module-private `STEPS`, `ITEMS`, `STEP_NAMES`, `DOCS`, `WORDS`,
  `MONTHS_PT`, `MONTHS_EN`, `stepLabel`, `itemName`, `ACTORS_PT`, `ACTORS_EN`, `PILLS_PT`,
  `PILLS_EN`, `PT_BR`, `EN` (with the `conduct-check:` error lines at `:320`, `:449` and the `actorOf`
  labels at `:170`). The header (`:1-3`) becomes
  `// The language of the panels: the pack's \`language\` option read as pt-BR or en. The panels' texts live in text.ts. Pure.`
- `project.ts`: `Worktree`, `parseWorktrees`, `Candidate`, `candidates`, `dirNames`, `MIN_CHECKER`,
  `checkerVersionOk` (`:241-256`, with its comment naming `conduct-check --change`). `isChangeId`,
  `projectAbove`, `changeOfBranch`, `readProject`, `isDevkitProject` and `locateChecker` stay.
- `types/index.d.ts`: the old pane's section, lines `:5-186` (from the comment
  `// ---------------------------------------------------------------- the old pane's (pane.tsx, ...`
  to the blank line before `// ---------------------------------------------------------------- the new pane (coordination-panels D-5)`,
  which stays): `RoundReport`, `ChangeRow`, `DeliverDetails`, `DeliverItem`, `Phase`, `Task`,
  `TaskSection`, `TaskSections`, `DeliverReport`, `SessionRow`, `ChangeEntry`, `Conducted`,
  `DetailSubject`, `PanelView`; every `Panels*` type stays (`register.tsx` aliases
  `PanelsView as PanelView` itself). The comment at `:320` becomes
  `/** The panels' view (\`panels-1\`). */`.

Member check (task 4.1, before the deletion, and the search of D-12 after it): the distinctive names
are searched as whole words over the repository (D-12, search S-3); the generic ones (`Worktree`,
`Candidate`, `candidates`, `Phase`, `Task`, `PanelView`), which hit unrelated prose and strings, are
searched only as names imported by a panel module (search S-4). Message keys are not searched by
name: they were reachable only through `uiText(...)` and the `UiText` type, and with both removed no
key access can compile; S-3 proves no file names either, and the panel's `plugin test` compiles every
kept module. Run at the base with the removed files and definitions left out, S-3 hits nothing and S-4
hits only `register.tsx:16` (`PanelsView as PanelView`, the alias of a kept type, allowed).
The description of `devkit-panel`, in `plugins/panel/.claude-plugin/plugin.json`
and `.claude-plugin/marketplace.json` (same text):
`Read-only side panels in the Claude desktop app: every roadmap's board, the change this session runs with its stages, its stage detail and documents, and the commands that work, read from the devkit-openspec change state, the JSON board of every roadmap and the change's stage results. It starts no session and fills no prompt.`
`docs/catalog.md` is regenerated by `python3 scripts/gen-catalog.py`. No test pins the description.
`plugins/panel/README.md:38` ends `It runs no \`deliver-check\`.`

### D-12 Documents, ADR Notes and the search of AC-1 and AC-2

- `docs/coordination-design.md`: the Tense paragraph (`:19-22`) lists `ship-change`, `deliver-check`,
  the review Workflow script and the read-only panels (no `conduct-check`), keeping `stage-roles` within
  its first 2,400 characters (`change-loop-compozy.test.mjs:1045`) and `/devkit project`
  (`project-loop-documents.test.mjs:30`). The D-8 sentence (`:357-359`) becomes: "It replaced
  `conduct-check.mjs` and `deliver-check.mjs` as the next-step oracle: round 24 (`coordination-cleanup`)
  removed `conduct-check.mjs`, whose delivery row moved to `delivery-row.mjs`, and kept
  `deliver-check.mjs` whole as the delivery checker the change loop asks, the `--ci` check and the file
  consumer CI downloads (ADR [coordination-cleanup])." The ticket-lock row (`:391`) says
  `(removed with the session per change, ADR 0044)` in place of `(exists, ADR 0021)`. Section 10's
  Claude bullet (`:453-466`) says that a roadmap run is conducted by one scheduled task with no session
  per change since ADR 0044, that the session per change of ADR 0014 and the run's ticket of ADR 0021
  are removed. It keeps the bold sentence of `:464-465` ("**Waiting on GitHub. Decided by the owner on
  2026-11-20 (round 15 grill, question 1): wait with no time limit and go on alone.**"), which
  `change-loop-compozy.test.mjs:347` pins inside the slice `## 10. ` to `## 11. ` (found by the sweep
  below). It also keeps "each stage runs as a subagent in the background" with its line break as
  `roadmap-loop-followups.test.mjs:116` reads it and a link to ADR 0014
  (`roadmap-loop-followups.test.mjs:651`). Section 11's last sentence (`:502-506`) says round 24
  removed the old panel and `conduct-check.mjs`. The table under `## What stays shipped until its round`
  (heading kept: `change-loop-compozy.test.mjs:338`, `delivery-models-archive.test.mjs:465`,
  `roadmap-loop-followups.test.mjs:119` slice at it) reads: `conduct-check.mjs` "removed in round 24
  (`coordination-cleanup`); its delivery row is `delivery-row.mjs`", `deliver-check.mjs` "stays: the
  delivery checker, the `--ci` check and the consumer CI download; no longer the next-step oracle", the
  child-session rules and code "removed in round 24", `devkit-panel`'s old pane "removed in round 24;
  the pack is the read-only panels of round 23". The paragraph `**Opening every change at the start`
  is not touched (`roadmap-loop-upfront-board.test.mjs:462`).
- `docs/openspec-flow.md`: `:200` and `:234` stop naming `conduct-check`; the section
  `### \`conduct-check\` (kept until round 24)` (`:277-354`) becomes `### The delivery row
  (\`delivery-row.mjs\`)`: the CLI, one-change, round, worktree, planning and dependency paragraphs
  (`:279-327`), the archive serialization line (`:332`) and the result, dispatch, end, watch and
  session lines (`:349-354`) go, except one rule of `:279`, kept as described below; kept verbatim: the `**Delivery rows.**` paragraph (only "Once planning
  and dependencies pass" is reworded, `tag-release` kept: `release-tags.test.mjs:624-625`), the
  `- **Release-file conflict.**` bullet (`deliver-check-cli.test.mjs:743`), the override 4 bullet
  (`:333`, kept but for its words "the conductor first looks", which become "the delivery row first
  looks": after the removal "the conductor" would read as the roadmap conductor of ADR 0044; no test
  pins the sentence, `git grep -n "conductor first\|first looks for a merge" -- plugins scripts`
  finds nothing),
  `**Release-file conflicts: \`release-merge.mjs\`.**` with `git merge --no-ff --no-commit origin/<base>`
  and `git push origin <branch>` (`change-loop-compozy.test.mjs:327`), and the
  `- **\`--assign --base <base>\`` bullet (`deliver-check-cli.test.mjs`). No anchor links to the
  section (searched).
  The fetch rule of `:279` stays, as the section's first paragraph. `:279` says the removed checker
  "never fetches: the loops of `/devkit change` and `/devkit roadmap` fetch the base before they ask
  it, and a run by hand needs `git fetch origin --prune --quiet` first". That text is pinned by
  `change-loop-release-note.test.mjs:420`, in `fresh-base-check 11: the docs and the skills state the
  rule of the fetch` (`:415`). Invariant: the flow page states that the checkers never fetch and who
  fetches for them. Layer: the documents. Suite: `change-loop-release-note`.
  The sentence is not only about the removed command; it is just as true of `deliver-check`, which the
  delivery row reuses in-process:
  - `deliver-check.mjs:3` says it never fetches.
  - The loop of `/devkit change` fetches the base before it asks (`change-loop.mjs`'s `next`, `baseFetch`).
  - `/devkit roadmap` asks through the same `nextAction`, with `fetchBase: baseFetches()`
    (`roadmap-loop.mjs:1750-1764`, `:2530`).
  - A run of the `deliver-check` CLI by hand reads `origin/<base>` as it is.
  So the true variant is chosen: the rule stays in the page, worded for `deliver-check`, and the test
  is not edited. The paragraph reads:
  "`delivery-row.mjs` maps `deliver-check`'s next step to its actor, agent and final state and applies
  the four overrides below; the change loop reads it in-process. `deliver-check`, which the delivery row
  reuses in-process, is read-only: it never writes files, refs or GitHub objects, and never fetches: the
  loops of `/devkit change` and `/devkit roadmap` fetch the base before they ask it, and a run by hand
  needs `git fetch origin --prune --quiet` first."
  The test's four other pinned sentences (`:234`, `:240`, `:382`, `:565`) are outside the removed
  lines. `:234` is edited only where it names `conduct-check`, and its pinned sentence ("Before it asks
  the delivery checker, `next` fetches ...") stays whole.
- `plugins/openspec/README.md`: `:21` names `flow-check` alone; the row `:39` is replaced by
  `| [\`hooks/delivery-row.mjs\`](hooks/delivery-row.mjs) | the delivery row of the change loop: deliver-check's next step with its actor and state, and the release-conflict, ADR-clash, assign-release and train-rejoin overrides |`.
  `guard.test.mjs:1147-1156` (in `README and the pack README describe how one change runs, with no
  cron`) pins the new row (`hooks/delivery-row.mjs`, `deliver-check`, `overrides`) in place of the old
  `session`, `--change`, `unfinished` pins, and its filter at `:1147-1149` (table rows naming
  `conduct-check`, at least one, none with a cron) selects the rows naming `delivery-row` instead, so
  it still finds the new row.
- `CONTRIBUTING.md`: `:50` names the `--watch` tests of `deliver-check-cli` only; `:54`'s hub list names
  `delivery-row.mjs` for `conduct-check.mjs` (read by `guard.test.mjs` and `test-suite.test.mjs`: the
  implementer greps both for `conduct-check.mjs` before the edit).
- `plugins/panel/README.md:38`, `docs/compozy-kit.md:28`, `plugins/compozy/README.md:22`: D-10, D-11.
- Code comments: `deliver-check.mjs:25`, `:238`; `flow-check.mjs:364`, `:559`; `guard.mjs:658`
  (`the conductor's planning rows`), `:2007`; `release-merge.mjs:226`; `change-loop-fixtures.mjs:58`.
- ADR Notes, each the first paragraph under `## Context`, `Note (coordination-cleanup, <the day of the
  edit>): ...`, Status lines unchanged:
  - 0006: the child-session rows, session prefixes and dispatch of `conduct-check.mjs` are removed
    with the file in round 24 (ADR [coordination-cleanup]); the Decision is unchanged as a record.
  - 0009: the `devkit-kit conduct-check` subcommand is removed; the kit reaches the delivery checker
    through the change loop's delivery row (ADR [coordination-cleanup]).
  - 0010: decision 7's table is closed: `conduct-check.mjs` and the old pane are removed in round 24,
    the delivery row is `delivery-row.mjs`, and `deliver-check.mjs` stays (ADR [coordination-cleanup],
    decision 4). The Note must not contain `ADR 0001 let devkit coordinate`
    (`change-loop-compozy.test.mjs:356` slices at it).
  - 0024: decision 1's "through `conduct-check`, `deliver-check`" reads "through `delivery-row.mjs`,
    `deliver-check`" (ADR [coordination-cleanup]); and the header gains
    `- Amended by ADR [coordination-cleanup] (coordination-cleanup.md)` after the existing
    `- Amended by ADR 0043 ...` line.
  - 0042: the old pane's files, fixtures and dead members its Consequences left to round 24 are
    removed, and the pack's description says read-only panels (ADR [coordination-cleanup]).
- `docs/coordination-design.md:163-166` ("Stages are subagents"): the sentence "The owner likes a parent
  session with grouped child sessions; that stays as an optional way to watch the work in the Claude
  driver if a live test shows it holds (open until that test)." becomes "The owner liked a parent
  session with grouped child sessions; that view and its code were removed in round 24
  (`coordination-cleanup`, ADR [coordination-cleanup])." (no test reads it: searched for
  `grouped child sessions` and `open until that test`).
- The search of AC-1 and AC-2 (`proof/search.txt`). Every command below runs from the worktree root
  and searches the working tree, untracked files included (the implementer does not commit, so the new
  files are untracked), outside the paths of AC-1 and outside the whole `openspec/changes/` tree
  (change folders are records of what a change did, the ones in flight included, this one among them),
  the roadmaps' ticked history lines and the canonical specs (their deltas apply at the archive; the
  search after it is a Workflow follow-up). `X` below stands for the exclusion list, written out in
  full in each command:
  `-- . ':!openspec/changes/' ':!openspec/trains/' ':!CHANGELOG.md' ':!docs/adr/' ':!openspec/roadmap.md' ':!openspec/roadmaps/' ':!openspec/specs/'`
  - S-1 (AC-2, the conductor):
    `git grep -n -I --untracked -E -e 'conduct-check|conductState|selectDispatch|sessionPrefixes' X`.
    Allowed after phase 5: `plugins/openspec/hooks/change-loop-next.test.mjs` (the `refusedWords`
    line), `plugins/openspec/hooks/change-loop-compozy.test.mjs` (the two `doesNotMatch` lines),
    `plugins/openspec/hooks/release-note.test.mjs` (G-14's test, which names `./conduct-check.mjs` as
    a specifier that must be absent), `plugins/compozy/kit/scripts/devkit-kit.test.mjs` (G-15's test
    name and argument), `plugins/panel/hooks/panel.test.tsx` (the comment `:6` and the test name
    `:461`), `plugins/panel/hooks/fixtures/proposal.ts` (captured text) and
    `docs/coordination-design.md` (the four lines this decision dictates, each saying the module was
    removed: two of the section 8 sentence, the end of section 11 and the `conduct-check.mjs` table
    row). Run at the base: 51 files hit, each one deleted by this plan or edited by a named task (the
    file list), so after phase 5 only the seven allowed files can remain, each only on the lines named.
  - S-2 (AC-1, the removed panel files, matched on a path boundary so `stage-detail.ts` does not
    count):
    `git grep -n -I --untracked -E -e '(^|[^A-Za-z0-9_-])(pane\.tsx|commands\.ts|conducted\.ts|report\.test\.tsx|detail\.ts|steps\.ts|report\.ts|sessions\.ts|change\.ts|deliver\.ts|deliver-open\.ts|messages\.ts|tasks\.ts|worktrees\.ts)([^A-Za-z0-9_]|$)' X`.
    Allowed after phase 5: `plugins/panel/hooks/fixtures/proposal.ts` (captured text). Run at the
    base, its hits outside the deleted files are `look.ts:1`, `lines.ts:2` and `types/index.d.ts:5-7`,
    which D-11 rewrites or removes, and the allowed fixture.
  - S-3 (AC-1, the distinctive removed members and `i18n.ts` exports, whole word):
    `git grep -n -w -I --untracked -E -e 'OWNER_RUN_RE|paneColor|PANE_COLOR|parseWorktrees|checkerVersionOk|MIN_CHECKER|dirNames|RoundReport|ChangeRow|DeliverDetails|DeliverItem|TaskSection|TaskSections|DeliverReport|SessionRow|ChangeEntry|Conducted|DetailSubject|StepKey|STEP_KEYS|WordKey|WORD_KEYS|TagKey|UiText|STEP_IDS|ITEM_NAMES|uiText' X`.
    Allowed after phase 5: none. Run at the base, every hit is in a deleted file or in a definition
    D-11 removes (`grammar.ts`, `look.ts`, `project.ts`, `i18n.ts`, `types/index.d.ts`).
  - S-4 (AC-1, the generic removed member names, as panel imports):
    `git grep -n -I -E -e '^import .*[^A-Za-z0-9_](Worktree|Candidate|candidates|Phase|Task|PanelView)([^A-Za-z0-9_]|$)' -- plugins/panel`.
    Allowed after phase 5: `plugins/panel/hooks/register.tsx` (`PanelsView as PanelView`). Run at the
    base, the other hits are `pane.tsx:9`, `report.test.tsx:18`, `:23`, `report.ts:4`, `steps.ts:3`,
    all deleted.
  The proof holds each command, its full output and, for each hit, the allowed entry it matches. Any
  other hit fails the task.

### D-13 Guards and their tests, negatives included, with mutation proofs

Each mutation is applied to the working tree, the named test file run alone
(`node scripts/test-suite.mjs <file>`, or the panel's `plugin test`), the failure line saved, and the
mutation reverted (`git diff --stat` empty for the mutated file afterwards). All go to
`proof/mutations.md`: mutation, file run, the failing test's name, exit code.

| Id | Guard (stays or moves) | Test(s) | Mutation that must fail it |
| --- | --- | --- | --- |
| G-1 | `deliveryRow` returns the plain row with the report's facts for `disable-auto-merge` | new in `delivery-row.test.mjs`: `delivery-row: auto-merge still on is switched off before an ADR number the base took is renumbered` (auto-merge on plus an ADR number clash; control: the same repository with auto-merge off gives `renumber-adr`). The moved `release-merge-conflict 13` passes under this mutation: without an ADR clash no override applies to `disable-auto-merge` | delete the `disable-auto-merge` early return |
| G-2 | `rejoin-train` carries `base: ctx.base` | `T118` (moved) | drop `base: ctx.base` |
| G-3 | the ADR clash is checked first | `upfront AC-11 adr: a number the base gave another file is renumbered ...` (moved; negatives: `no clash gives no step`, `the same file on both gives no step`, `an unresolvable base gives no step`) | make `adrClash` return `undefined` |
| G-4 | a noted change takes `assignConflict`, an old-rule one `releaseConflict` | `release-note AC-4 conduct: a noted change in a release-only conflict gets assign-release ...`, `conduct: a change PR in conflict only in release files is resolve-release-conflict ... (AC-6)` (moved) | swap the two branches of the `noted ?` test |
| G-5 | `trainRejoin` applies last | `T117` (moved) | make `trainRejoin` return `undefined` |
| G-6 | `actorOf` gives `assign-release` to the main session | `release-note AC-4 conduct: actorOf gives assign-release to the main session` (moved), `change-loop-guard-modes.test.mjs:545` | move `assign-release` out of `MAIN` |
| G-7 | an unmapped step stops with `unknown step <name>` | `conduct: a deliver-check step with no actor mapping stops ...` (moved) | change the fallback's reason text |
| G-8 | `deliveryStep`'s `answer`, `ready` and `stop-plan-mode` corrections | `conduct: deliveryStep maps every deliver-check step ...` (moved) | delete the `answer` correction |
| G-9 | the delivery row never fetches (new assertion in `fresh-base-check 9`, `change-loop-release-note.test.mjs`): the header of `delivery-row.mjs` says `never fetches`, and its source does not match `/['"]fetch['"]/` (a quoted `fetch` argument to git) | same test | add `execGit(root, ['fetch', 'origin'])` to `resolves`. This proof runs the one test, never the whole file (under the mutation a later wait test of that file never ends): `node --test --test-name-pattern 'fresh-base-check 9:' plugins/openspec/hooks/change-loop-release-note.test.mjs`, control exit 0, mutated exit 1 |
| G-10 | parity `SECTION_RE` and `TASK_RE` with `deliver-check.mjs` | new `guard.test.mjs` tests named `check.py panel parity: ...`: positive (the repository's own `grammar.ts`, `deliver-check.mjs` and `guard.mjs` copied into the temp tree gives no parity problem); negative (a `grammar.ts` with a changed `SECTION_RE`); negative (a `grammar.ts` without `TASK_RE`) | in `check.py`, delete the `expect_literal("SECTION_RE", ...)` line: the changed-`SECTION_RE` test fails |
| G-11 | parity `CHANGE_ID_RE` with `guard.mjs` | new: positive; negative changed literal; negative `guard.mjs` missing (`not found`) | in `check.py`, point `CHANGE_ID_RE` at `deliver-check.mjs`: the positive test fails |
| G-12 | parity `NOT_IDS` with `deliver-check.mjs#locateChange` | new: positive; five negatives: extra name in `grammar.ts`; changed name in `locateChange`; missing anchor; missing `NOT_IDS`; missing `deliver-check.mjs` (named, no longer silent) | in `check.py`, return before the `NOT_IDS` comparison: the four negatives that only the `NOT_IDS` comparison reports fail (extra name, changed name, missing anchor, missing `NOT_IDS`); the fifth, missing `deliver-check.mjs`, still fails through `SECTION_RE`'s "not found" and is proven by its own mutation: delete the new "not found" branch of the `NOT_IDS` comparison and assert that the test, which checks for a problem line naming `NOT_IDS`, fails |
| G-13 | a tree with no `grammar.ts` gives no parity problem (unchanged early return) | new: negative tree without the panel | delete the early return: `grammar.read_text` raises `FileNotFoundError`, `scripts/check.py` exits non-zero with a traceback, and the test fails |
| G-14 | the three downloaded files name neither `conduct-check.mjs` nor `delivery-row.mjs` as a module (new test in `release-note.test.mjs`, beside `:818`: `coordination-cleanup AC-8: the three files consumer CI downloads import neither the deleted conductor nor the delivery row`; static and dynamic specifiers; `guard.mjs`'s dynamic set pinned as `./change-loop.mjs`, `./deliver-check.mjs`, `./roadmap-loop.mjs`) | same | add `const m = await import('./delivery-row.mjs');` inside an async function of `merge-setup.mjs`, run the test, revert |
| G-15 | `devkit-kit conduct-check` is an unknown subcommand (new test in `devkit-kit.test.mjs`: `compozy-resolver subcommands: conduct-check is unknown and exits 3`) | same; plus the renamed six-name test (it pins that the message names the six, and passes under this mutation) | add `conduct-check` back to the template's `case`: the G-15 test fails |
| G-16 | `change-loop.mjs` never names `conduct-check` in an answer (`change-loop-next.test.mjs:113` `refusedWords`) and the CompozyOS loop text never names it (`change-loop-compozy.test.mjs:221-222`) | existing, unchanged | not mutated: both pin absence and stay as they are |
| G-17 | the panel runs no checker and no tool (`panel.test.tsx:461`) | existing, unchanged | not mutated (unchanged guard) |
| G-18 | the D9 overrides section of the delivery row and the loop's step agents match `actorOf` (`change-loop-next.test.mjs:560`, `:584`) | existing, retargeted | delete the `the overrides (design D9)` comment: `:560` fails |
| G-19 | every name `delivery-row.mjs` calls is declared in it or imported (a missing helper is a `ReferenceError` that `adrClash`'s `catch` turns into "no step") | new in `delivery-row.test.mjs`: `delivery-row: every function the module calls is declared in it or imported`. It reads the module's source, drops comments, single- and double-quoted strings and the static text of template literals (keeping their `${...}` parts), collects every identifier in call position (`(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(`) and every identifier after `new `, removes the names the module declares (any `function`, `const`, `let`, `var` or `class` name, anywhere in the file) and its import specifiers, the keywords `if`, `for`, `while`, `switch`, `catch`, `return`, `typeof`, `function`, and `GLOBALS = ['Boolean', 'Number', 'Set', 'String']`, and asserts the rest is empty. (A prototype of this scan over the copied blocks at the base, with the import list of D-1, leaves exactly those four built-ins once template text is dropped, and `step` too when `:250` is left out.) Its negative, in the same test: the same scan over the source with the line `const step = ` removed reports `step`, and over the source with `changeAdrs` removed from the import line reports `changeAdrs` | delete `const step` from `delivery-row.mjs`: G-19 fails, and so does `upfront AC-11 adr: a number the base gave another file is renumbered ...` (the silent `null` of `adrClash`); delete `changeAdrs` from its import: G-19 fails |

### D-14 Real runs (in `evidence.md` before review round 1)

- R-1 `change-loop.mjs next`, base against branch, on scratch changes:
  `openspec/changes/coordination-cleanup/proof/scratch-project.sh <dir> <case> <checkout>` (written
  for this change in the manner of
  `openspec/changes/archive/2026-12-05-train-head-gate/proof/scratch-project.sh`, kept under `proof/`,
  `<dir>` under `/private/tmp`) builds a bare origin `<dir>/origin.git`, a main checkout `<dir>/p` and
  the change worktree `<dir>/scratch-<case>` on branch `scratch-<case>`, change id `scratch-<case>`.
  What every case's base commit holds: the schemas copied from `<checkout>/plugins/openspec/schemas/`,
  `openspec/config.yaml` reading `schema: devkit-lite` and `devkit:` / `delivery:` / `model: trunk`
  (without the delivery model, the `implement` case ends `waiting-by-hand` and never reaches the
  delivery row), `openspec/specs/pin/spec.md` (one requirement with one scenario),
  `openspec/changes/archive/.gitkeep` and `shared.txt`. The three cases:
  - `first`: the change folder holds only `.openspec.yaml` (`schema: devkit-lite`). Expected: exit 0,
    `"kind": "grill"`, `"stage": "requirements"`.
  - `implement`: the change folder also holds `requirements.md`, `proposal.md`,
    `specs/pin/spec.md` (an ADDED requirement with a scenario) and `tasks.md` with one open task
    `1.1`, each with a `result=passed attempt=1` stage header. Expected: exit 0, `"kind": "agent"`,
    `"step": "implement"`, `"agent": "devkit-core:tdd-implementer"` (the plain row through
    `deliveryRow`).
  - `adr-clash`: the `implement` files, plus `docs/adr/0001-start.md` on the base and
    `docs/adr/0002-branch.md` on the branch; after the branch is pushed, the base commits
    `docs/adr/0002-base.md` and the worktree fetches. The change has no `release.md`, so it is an
    old-rule change. Expected: exit 0, `"step": "renumber-adr"` (the `adrClash` override).
  How base and branch are made equal:
  - Run state. `change-loop.mjs next` writes its run record under the scratch project's git common
    directory (`<git common dir>/devkit-compozy/<id>.json`, `change-loop.mjs#runRecordPath`), and a
    second hand-off of a step is read against the first. So every run gets a fresh project: for each
    case, `scratch-project.sh <dir> <case> <checkout>` rebuilds `<dir>` from nothing (it removes it
    first), the base run follows, then the script again and the branch run. Both runs of a case use
    the same `<dir>` (`/private/tmp/cc-r1-<case>`), so every scratch path is the same text.
  - Commit SHAs. `scratch-project.sh` exports, before its first git command,
    `GIT_AUTHOR_NAME=scratch GIT_AUTHOR_EMAIL=scratch@example.invalid GIT_COMMITTER_NAME=scratch GIT_COMMITTER_EMAIL=scratch@example.invalid GIT_AUTHOR_DATE=2026-12-01T00:00:00Z GIT_COMMITTER_DATE=2026-12-01T00:00:00Z`,
    sets `commit.gpgsign false`, copies the schemas (unchanged by this change) and writes every file
    from fixed text, so two builds give the same SHAs; `next-diff.txt` records
    `git -C <dir>/scratch-<case> rev-parse HEAD origin/main` after each build, and they must be equal.
  - Where the base runs. The base checkout is `git worktree add --detach /private/tmp/cc-r1-base origin/main`
    from this repository (removed with `git worktree remove` after the runs); the branch checkout is
    this worktree. The script's third argument is the checkout of the run.
  - The command, for each run, from `<dir>/scratch-<case>`:
    `env -i HOME="$HOME" PATH="$PATH" TMPDIR=/private/tmp node <checkout>/plugins/openspec/hooks/change-loop.mjs next --change scratch-<case> --lang en`
    (`next` has no `--json` option: it prints `devkit-run: <id>`, a `devkit-end:` line when the action
    is an end, then the JSON action; `env -i` keeps the session's `DEVKIT_*`,
    `CLAUDE_CODE_SESSION_ID` and `CLAUDE_PLUGIN_OPTION_*` out of the run). Every run must exit 0;
    another exit code stops the phase, whatever the comparison says.
  - The one substitution allowed: the checkout root (`/private/tmp/cc-r1-base` or this worktree's
    path) is replaced by `<checkout>` in both outputs before the comparison (at the plan's base no
    output names it, so the substitution is expected to change nothing); the outputs must then be
    byte-equal, and each must hold its case's expected values above. Any other difference stops the
    phase.
  Saved as `proof/next-<case>-{base,branch}.txt` (the whole standard output: the `devkit-run:` line,
  any `devkit-end:` line and the JSON, with the exit code on a last line `exit: <n>`) and
  `proof/next-diff.txt`. Phase 1 runs it early (task 1.3); phase 5 runs it again on the final tree.
  Proven at planning time on `e6493c37` and on the base `34c1fdf5`: the three cases exit 0 with the
  expected values, base and branch byte-equal, two builds the same SHAs.
- R-2 the panel opens: Conductor, the headless run of coordination-panels' task 6.1 (bundled binary,
  `-p --input-format stream-json --output-format stream-json --verbose --plugin-dir <this worktree>/plugins/panel`),
  messages `/devkit-panel`, then `/devkit-panel status` until a read landed, then
  `/devkit-panel status change`; one `claude -p` probe first (an expired login blocks the run).
  `proof/live-panel.md`.
- R-3 `claude plugin validate .` with the bundled binary: `proof/validate.txt`.
- R-4 `python3 scripts/gen-catalog.py --check`: `proof/gen-catalog.txt`.
- R-5 `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and the manifest hash:
  `shasum -a 256 .compozy/bin/devkit-kit` equal to `.compozy/kit-manifest.json`'s `bin/devkit-kit`
  entry: `proof/kit.txt`.
- R-6 the parity mutation on the real tree: change `NOT_IDS` in `plugins/panel/hooks/grammar.ts` to add
  `'x'`, run `python3 scripts/check.py` (exit 1, the `NOT_IDS` line), revert, run again (exit 0):
  `proof/parity-mutation.txt`.

### D-15 Delivery

A pull request of its own with auto-merge, not boarded on a train: the panel description edit is a
manifest field beyond `version`, which the train's join may refuse for a head with a note
(CONTRIBUTING.md step 5). The release comes from `release.md` through the loop's `assign-release` on
the branch (ADR 0034); no task edits a version, `CHANGELOG.md`, a CI pin, the `ADRs:` line or an ADR
number. Because the branch adds a decision record, the loop hands the `train head` row (ADR 0046):
`node scripts/test-suite.mjs --own-files` on the simulated head, written by the verifier. If the loop
hands `board-train` or a guard refuses the pull request, the conducting session tells the coordinator
and works nothing around.

## File list (removed, moved, edited) with the tests that touch each

Removed (**20** files): `plugins/openspec/hooks/conduct-check.mjs` (tests: the three below and the
11 importers of D-5); `conduct-check-rows.test.mjs`, `conduct-check-sessions.test.mjs`,
`conduct-check-release.test.mjs` (themselves); `conduct-check-fixtures.mjs` (the three); the 8 old
panel modules and 7 old fixtures of D-11 (test: `report.test.tsx`, removed with them). The dead
members of five kept panel files are edits, listed below.

Moved into new files (**4** shipped files, plus the proof script under this change's `proof/`):
`delivery-row.mjs` (from `conduct-check.mjs`; tests: `delivery-row.test.mjs`,
`delivery-row-release.test.mjs`, `train-head-gate.test.mjs` and the D-5 importers),
`delivery-row.test.mjs` and `delivery-row-release.test.mjs` (the 44 moved tests),
`delivery-row-fixtures.mjs` (from `conduct-check-fixtures.mjs`; tests: the two new files).

Edited (**51** files: 5 hooks, 2 fixtures modules, 17 test files, 4 kit files, 6 panel code files, 3
description files, `scripts/check.py`, `scripts/test-map.json`, `CONTRIBUTING.md`, 3 documents, 3
READMEs, 5 ADRs), with the tests that read each:

| File | Tests that read or run it |
| --- | --- |
| `plugins/openspec/hooks/change-loop.mjs` | every test of its map key (`change-loop-*`, `delivery-*`, `roadmap-loop*`, ...) |
| `plugins/openspec/hooks/deliver-check.mjs`, `flow-check.mjs`, `guard.mjs`, `release-merge.mjs` (comments) | their map keys; `git-seam.test.mjs` (scanner) |
| `plugins/openspec/hooks/test-fixtures.mjs`, `change-loop-fixtures.mjs` (comments) | every importer; `test-tmp.test.mjs` |
| `change-loop-guard-modes`, `change-loop-next`, `change-loop-release-note`, `delivery-models-archive`, `delivery-models-rows`, `delivery-train-archives`, `delivery-train-boarding`, `delivery-train-after`, `release-note`, `release-tags`, `train-head-gate`, `deliver-check-archive-summary`, `flow-check`, `roadmap-named`, `version-pin`, `guard`, `test-suite` (`*.test.mjs` under `plugins/openspec/hooks/`) | themselves |
| `plugins/compozy/kit/templates/bin/devkit-kit`, `.compozy/bin/devkit-kit`, `.compozy/kit-manifest.json` | `devkit-kit.test.mjs`, `install-kit.test.mjs`, `adoption.test.mjs`, `loop-templates.test.mjs`, `gen-agents.test.mjs` (the template key) |
| `plugins/compozy/kit/scripts/devkit-kit.test.mjs` | itself |
| `plugins/panel/hooks/{grammar.ts, look.ts, lines.ts, i18n.ts, project.ts}`, `plugins/panel/types/index.d.ts` | `model.test.tsx`, `panel.test.tsx`, `screens.test.tsx` (`claude plugin test plugins/panel`); `scripts/check.py` parity for `grammar.ts` |
| `plugins/panel/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `docs/catalog.md` | `gen-catalog.py --check`; `guard.test.mjs` and `project-settings` tests read the marketplace (`files` keys) |
| `scripts/check.py` | `guard.test.mjs` (`lint`) and the 12 files of its key |
| `scripts/test-map.json` | `test-suite.test.mjs` |
| `CONTRIBUTING.md` | `guard.test.mjs`, `test-suite.test.mjs` |
| `docs/coordination-design.md` | the 8 readers of D-12 |
| `docs/openspec-flow.md` | every test file that names the page (sweep below): `review-round` (`plugins/core/skills/review-change/scripts/`), and under `plugins/openspec/hooks/` `change-loop-compozy`, `change-loop-declared-ends`, `change-loop-post-merge`, `change-loop-release-note`, `change-loop-remote-state-budget`, `change-loop-remote-state-locate`, `deliver-check-archive-review-fix`, `deliver-check-archive-summary`, `deliver-check-cli`, `deliver-check-items`, `deliver-check-records`, `delivery-models-archive`, `delivery-row`, `delivery-train-after`, `delivery-train-boarding`, `guard`, `project-loop-documents`, `release-merge`, `release-note`, `release-tags`, `roadmap-board`, `roadmap-loop-followups`, `stage-models-spend`, `status-line`, `test-suite`, `tick-gate`, `train-head-gate` |
| `docs/compozy-kit.md` | `change-loop-declared-ends.test.mjs:1116` |
| `plugins/openspec/README.md`, `plugins/compozy/README.md`, `plugins/panel/README.md` | `guard.test.mjs` (pack README rows) |
| `docs/adr/0006-*.md`, `0009-*.md`, `0010-*.md`, `0024-*.md`, `0042-*.md` | `guard.test.mjs:1201-1225`, `change-loop-compozy.test.mjs:355-366`, `roadmap-loop-upfront-board.test.mjs:453-456`, `change-loop-remote-state-*`, `delivery-models-archive:452`, `project-loop-documents:44`, `roadmap-loop-followups` |

The change's own plan and proof files are not counted; task 5.7 compares this list with
`git diff --stat origin/main` and `git status --short`.

## The existing tests each phase changes (mechanical list)

- Phase 1: moved out of `conduct-check-rows.test.mjs` (17), `conduct-check-sessions.test.mjs` (12),
  `conduct-check-release.test.mjs` (15), listed in D-4; edited import or name only:
  `change-loop-guard-modes.test.mjs:13`, `change-loop-next.test.mjs:15`, `:560`, `:584`,
  `delivery-models-archive.test.mjs:16`, `delivery-models-rows.test.mjs:16`,
  `delivery-train-archives.test.mjs:16` (two names), `delivery-train-boarding.test.mjs:14`,
  `delivery-train-after.test.mjs:1699-1704`, `release-note.test.mjs:14`, `:301`,
  `release-tags.test.mjs:16`, `train-head-gate.test.mjs:11`; edited: `change-loop-release-note.test.mjs`
  `fresh-base-check 9` (adds `delivery-row.mjs`, keeps `conduct-check.mjs` until phase 2);
  `test-suite.test.mjs` pins gain the two new stems.
- Phase 2: deleted: the rest of the three conduct files (80 tests), `delivery-train-archives.test.mjs:335`,
  `flow-check.test.mjs:387`, `roadmap-named.test.mjs:1435`, `:1439`, `:1442`, `:1445`, `:1455`,
  `:1460`, `version-pin.test.mjs:288`, `:337`, `:344`, `:560`; edited: `change-loop-release-note.test.mjs` `fresh-base-check 9`
  (the conduct spawn goes), `release-tags.test.mjs:625` (message), `deliver-check-archive-summary.test.mjs:356`
  (name), `guard.test.mjs:1147-1156` (README pins), `test-suite.test.mjs` (`:41`, `:180`, `:1186`, `:1216`,
  `:1277-1284`, `:1292`, `:1308`, `:2168`, `:2203`); added: G-10 to G-13 in `guard.test.mjs`, G-14 in
  `release-note.test.mjs`. (Phase 1 also adds the G-1 and G-19 tests in `delivery-row.test.mjs`.)
- Phase 3: `devkit-kit.test.mjs` `:37`, `:55`, `:75`, `:114-123` (argument), `:223`, `:311` (name);
  added G-15.
- Phase 4: deleted `report.test.tsx` (the whole file); `panel.test.tsx`, `model.test.tsx`,
  `screens.test.tsx` unchanged.
- Phase 5: none changed. The sweep below found two assertions on text that phase 5 removes or rewords:
  `change-loop-release-note.test.mjs:420` (the fetch rule of the flow page) and
  `change-loop-compozy.test.mjs:347` (section 10's "Waiting on GitHub" decision). D-12 keeps both
  texts, so both tests stay as they are. Every reader of the two pages runs alone after its edit (tasks
  5.1 and 5.2).

## Test readers of the phase 4 and 5 edits (mechanical sweep)

Run at `8e3ba7b0` from the worktree root, before any phase 4 or 5 edit. The scripts and their outputs
are under `proof/`:

- `python3 -I openspec/changes/coordination-cleanup/proof/sweep-phase-4-5.py > openspec/changes/coordination-cleanup/proof/sweep-phase-4-5.txt`.
  Its targets are every line range phases 4 and 5 delete:
  - the 15 panel files, whole;
  - `grammar.ts:9`, `:15-17`; `look.ts:1`, `:21-25`; `lines.ts:1-2`; `i18n.ts:1-4`, `:9-555`;
    `project.ts:94-159`, `:239-257`; `types/index.d.ts:5-186`, `:320`;
  - the three descriptions and `plugins/panel/README.md:38`;
  - `docs/coordination-design.md:19-22`, `:163-166`, `:357-359`, `:391`, `:453-466`, `:502-506`,
    `:569-571`, `:573`;
  - `docs/openspec-flow.md:277-327`, `:332`, `:349-354`;
  - `docs/adr/0024-*.md:34`.

  It also covers every reworded phrase: `docs/openspec-flow.md:200` and `:234`
  `` `conduct-check` ``, `:329` "Once planning and dependencies pass", and `:333` "the conductor first
  looks".

  It reads every tracked test file (`*.test.mjs`, `*.test.tsx`; 94 files) that names the target file.
  It takes each string literal of 12 characters or more and each regex literal, and prints the ones
  that match the touched text. A literal that matches nothing else in the file is marked
  `ONLY-IN-TOUCHED`.
- `node openspec/changes/coordination-cleanup/proof/sweep-absence.mjs > openspec/changes/coordination-cleanup/proof/sweep-absence.txt`:
  every `doesNotMatch` regex and `!x.includes(...)` string of the test files that read the two pages,
  tried against every new text D-12 spells out.
- `node openspec/changes/coordination-cleanup/proof/sweep-adr-notes.mjs > openspec/changes/coordination-cleanup/proof/sweep-adr-notes.txt`:
  a Note is added text, so this lists the position-based slices (`Note (`, `## Context`, `indexOf`,
  the first lines of the header) in the tests that read the five ADRs given a Note.

The `ONLY-IN-TOUCHED` hits outside `report.test.tsx` (deleted in phase 4), each read in its test:

| Hit | What it asserts | Plan |
| --- | --- | --- |
| `change-loop-release-note.test.mjs:420` | the flow page holds the fetch rule of `:279` | kept, worded for `deliver-check` (D-12 above) |
| `change-loop-compozy.test.mjs:347` | section 10 holds "Decided by the owner on 2026-11-20 (round 15 grill, question 1)" (`:464`) | kept in the rewritten Claude bullet (D-12 above) |
| `change-loop-compozy.test.mjs:221-222` | the `devkit` skill names no `conduct-check` (absence, another file) | none: deleting text cannot break it |
| `change-loop-compozy.test.mjs:616`, `:1114` | agent files; a roadmap line split into sentences | none: they do not read the touched text |
| `delivery-models-archive.test.mjs:506` | a `reason` value (`after round 2`) | none: it reads `deliver-check`'s output |
| `guard.test.mjs:1330` | a generic `const` matcher over test files (it matches `grammar.ts:17`, a line it never reads) | none |
| `test-suite.test.mjs:35` | the suite's split-parts table | none |
| `panel.test.tsx:6`, `screens.test.tsx:864`, `:873`, `:935`, `:937`, `:1030`, `:1074` | a header comment; stage titles and file names the kept panels take from the flow fixtures (`fixtures/flow.ts`, `fixtures/state.ts`), not from `i18n.ts` | none: no kept module imports more of `i18n.ts` than `Lang` and `langOf` |

The other sweep results need no change:
- The hits marked `also-outside` match text the edits keep, generic words (`requirements`,
  `change-loop.mjs`), or patterns over other files.
- The absence sweep trips only on pins that read other files (the skills, `guard.mjs`), never one of
  the two pages.
- The ADR sweep finds no slice that breaks when a Note is placed first under `## Context`.
  `change-loop-compozy.test.mjs:356` slices ADR 0010 from `## Context` to
  `ADR 0001 let devkit coordinate`, already a constraint of D-12, and every other reader matches its
  own dated Note by name.

## Risks / Trade-offs

- [A moved test depends on a round-mode field the new harness does not give] → D-4's stop rule; the
  harness gives `id`, `branch`, `worktree` and the row; the early run of the moved files in phase 1.
- [A map edit drops a selection] → the edits keep every list but the swapped stems; `test-suite.test.mjs`
  pins it; the phase gates run `--own-files --direct`, which refuses a map that misses a file.
- [A document reader slices at a phrase the edit removes] → D-12 names each pinned phrase; the gate of
  phase 5 runs every reader through `--own-files`.
- [An older installed CompozyOS kit calls `devkit-kit conduct-check`] → accepted by ADR
  [coordination-cleanup] (no compatibility layer); the kit is re-rendered with the release.
- [The train's join refuses the manifest edit] → the change is delivered alone (D-15).

## Migration Plan

No data or settings move. Rollback: revert the merge commit of the pull request; the deleted files
come back whole, and the release the delivery wrote is reverted with it. No consumer acts on the
upgrade (D-9).

## Implementation plan

**Per surface.** devkit-openspec: D-1 to D-9, D-12 (hooks, tests, map, docs). devkit-compozy: D-10.
devkit-panel: D-11. Repository: `scripts/check.py`, documents, ADR Notes. Order: the new module and
its tests first (phase 1, `conduct-check.mjs` still present), then the removal (phase 2), the kit
(phase 3), the panel (phase 4), documents and proofs (phase 5).

**File structure.** Create: `plugins/openspec/hooks/delivery-row.mjs`, `delivery-row.test.mjs`,
`delivery-row-release.test.mjs`, `delivery-row-fixtures.mjs`, `openspec/changes/coordination-cleanup/proof/*`.
Delete: the 20 files of the file list. Modify: the 51 files of the file list.

**Estimate.** Optimistic 15 h, likely 22 h, pessimistic 32 h (the pessimistic case is a moved test
that needs a harness revision, and a second panel real run).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| `delivery-row.mjs`, `change-loop.mjs` import, retargeted importers | 2 | Core | MEDIUM |
| `delivery-row-fixtures.mjs` harness and the 44 moved tests | 3 | Testing | HIGH |
| Phase 1 map entries, `test-suite.test.mjs` pins, early real run R-1 | 2 | Testing | MEDIUM |
| Removal of `conduct-check.mjs`, its tests, dead tests elsewhere, `test-fixtures.mjs` | 2 | Core | MEDIUM |
| `check.py` parity retarget and G-10 to G-13 | 1.5 | Testing | LOW |
| G-9, G-14 and the map and pins of phase 2 | 1.5 | Testing | MEDIUM |
| Kit resolver, re-render, `devkit-kit.test.mjs`, G-15 | 1.5 | Integration | LOW |
| Panel deletions, dead members, description, catalog | 2.5 | Core | MEDIUM |
| Documents, READMEs, CONTRIBUTING, ADR Notes | 3 | Documentation | MEDIUM |
| Mutation proofs, search proof, real runs R-1 to R-6, two whole-suite runs | 3 | Testing | MEDIUM |

**Risks (probability × impact, mitigation).**

| Risk | P | I | Mitigation |
| --- | --- | --- | --- |
| A moved test fails under the new harness | MEDIUM | MEDIUM | stop rule of D-4; phase 1 runs each moved file alone before the gate |
| A document edit breaks a reader's slice | MEDIUM | LOW | D-12's pinned phrases; readers run alone after each document edit |
| A sibling change lands a new importer of `conduct-check.mjs` before the merge | LOW | HIGH | the merge of `main` before the final evidence re-runs the AC-2 search; a hit is moved to `delivery-row.mjs` in the same commit and the plan files are edited with it |
| The panel real run is blocked by an expired `claude -p` login | MEDIUM | LOW | one probe first; the conductor renews the login and runs again |
| The `train head` row fails on the simulated head | LOW | MEDIUM | the loop hands `fix-train-head`; the record numbers at the join |

**Assumptions.**
- `deliveryRow`'s overrides read only `ctx.ref` and `ctx.base` (the loop passes only these,
  `change-loop.mjs:1712`); if a moved test needs another `ctx` field, D-4's stop rule applies.
- The old pane's modules have no importer outside the removed set (import graph read at the base,
  D-11); a sibling merged later is re-checked by the AC-1 search.
- `claude plugin test plugins/panel` with the bundled binary runs the panel tests, as coordination-panels
  ran them (its tasks, phase gates).

**Dependencies.** `coordination-panels` (archived; ADR 0042) and `compozy-driver` (archived; ADR 0024)
delivered the replacements; ADR [coordination-cleanup] (decisions.md) holds the decisions; ADR 0034 the
release at merge; ADR 0046 the `train head` row.

## Authorized fourth readiness round

Plan readiness failed three times in a row, the script's ceiling. On 2026-12-05 the owner authorized one more
readiness round, for the remaining fix only, answering in the coordinating session; the coordinating session
relayed the owner's words to this one, where the owner did not type them: `Sim, quarta rodada`. The question
answered was `Autoriza uma quarta rodada de prontidão, só para essa correção?`. It covers one round, by the
same reviewer, over the plan at `attempt=4`, and lifts no other lock; a failure ends the change.

## Open Questions

- `guard.mjs#listRoadmapsAt` keeps only its test after the removal (its one production reader was
  `conduct-check.mjs`). Left in place (no behaviour change); a roadmap follow-up may remove it.
