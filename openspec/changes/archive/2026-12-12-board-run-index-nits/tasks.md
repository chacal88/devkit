<!-- devkit-stage tasks result=passed attempt=1 commit=0c8794f7cebcdec6d19519b3b3c1eef8a75055c3 -->
# Tasks

Change: `board-run-index-nits` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec:
n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base: the branch
at `0c8794f7` on `main` `fa8008fd` (train 128). Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5;
no spec delta, `skip_specs: true`). One phase, one selective gate, as `docs/conventions.md` asks of a devkit-lite plan.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is fixed below.
Edited: `plugins/openspec/hooks/roadmap-loop.mjs` (`collectRoadmap` only), `plugins/openspec/hooks/change-loop.mjs` (one
comment line in `stateFactsOf`), `plugins/openspec/hooks/guard.mjs` (the comment above `readRoadmap`) and
`plugins/openspec/hooks/roadmap-named-readers.test.mjs` (five tests, one import line). Not edited: any other function of
`roadmap-loop.mjs` (the sibling changes in flight own `conductCmd`, `helperNext`, `endTitleForItem`, `replyCmd` and
others, `session-titles-show-stage`, and `boardJsonOf`, `board-roadmap-lines-outside-block`), `run-file.mjs`, every
other test file, `scripts/test-map.json` (no test file is added or moved), skills, agents, documents, ADRs and
`openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md`
carries the release (ADR 0034).

After the plan approval the plan files (`proposal.md`, this `tasks.md`, `release.md` and `.openspec.yaml`) are not
edited but for ticks: each task's box is ticked in this `tasks.md` when the task is done, the loop reads the ticks
here, and a tick does not make the approval stale, while any other edit of a plan file does (ADR 0052). Result notes go
to `evidence.md` and `proof/`, never into a task line.

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a background
command of the tool, never with a shell `&`, with `env TMPDIR=/var/tmp/r` (made first with `mkdir -p /var/tmp/r`), and
never while the machine's whole-suite lock is held or a train's whole suite runs (redo a run it overlapped). The
implementer runs only the touched test file, alone, and starts each run only while the machine's 1-minute load average
is under 12. The evidence gate (task 1.17) runs with `--concurrency=3` and starts only after the coordinator gives this
change a slot. A command below is written without the `env` prefix or a concurrency flag; the `evidence.md` row keeps
the literal command in its command cell and names the prefix and the flags in its result column (`docs/conventions.md`).
Each command is run alone and has its own row: no task or gate here joins two commands with `&&`.

**What a proof file keeps.** A run's output saved under `openspec/changes/board-run-index-nits/proof/` keeps the
extracted lines only (the `selected` lines, each test's result line, the `ℹ pass` and `ℹ fail` lines, the `suite:`
line, a `hold:` line when the run prints one, and the exit line `exit <code>`, appended from the run's exit status),
never the raw log, with every home path redacted before the first commit. Scratch files and raw outputs go to the
session's scratchpad, never into the tree.

**Mutations.** A scratch mutation replaces one line of the tree with the literal text its task gives, runs the named
command, then edits the line back to its text at the plan base; never `git checkout`, `git restore` or `git stash`.
Each mutation states its expected result in test names and the `suite:` line only. The list is a floor: the
implementer may add one per guard it finds, and the evidence row lists the mutations actually run.

## The tests and what proves each variant

| AC | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | `stages`: the read count of each run file is the same with one and with three open lines that have an action | I1, red at the base (run 1.2), green after H-1 (run 1.3) | 1.1, 1.2, 1.3 |
| AC-1 | `stages`: the returned `stateFacts` equal today's (`stateFactsOf` without an index) | I1 (it asserts the counts and the facts, as this row and the one above say); mutation M4 | 1.1, 1.3, 1.4 |
| AC-1 | `outside`: the read count of each run file is the same with one and with three unlisted changes | I2, red at the base (run 1.2), green after H-1 (run 1.3) | 1.1, 1.2, 1.3 |
| AC-1 | `outside`: the returned `outsideFacts.stateFacts` equal today's | I2 (it asserts the counts and the facts, as this row and the one above say); mutation M5 | 1.1, 1.3, 1.5 |
| AC-1 | `stages` and `outside` in one call read the run files from one index | I3, red at the base (run 1.2), green after H-1 (run 1.3) | 1.1, 1.2, 1.3 |
| AC-2 | with an index, an id on a roadmap line and recorded in no run file: that roadmap's run file is returned | R3, green at the base (run 1.8); mutation M1 | 1.6, 1.8, 1.9 |
| AC-2 | with an index, that lookup reads no run file | R3 (it asserts the file and the counts, as this row and the one above say); mutation M2 | 1.6, 1.8, 1.10 |
| AC-3 | a line with two malformed `after:` tokens: the problem names the first | N10, green at the base (run 1.8); mutation M3 | 1.7, 1.8, 1.11 |
| AC-4 | the one-line comment on the `stateFactsOf` fallback | the `grep` command of task 1.12 | 1.12 |
| AC-4 | the `readRoadmap` header is shorter and keeps its facts | the `grep` and `wc` commands of task 1.12 against H-3 | 1.12 |
| AC-5 | no other behaviour changes | the scope command of task 1.13 (only the four files and the change folder), the file run 1.14 and the evidence gate 1.17, which selects every pin of H-5 | 1.13, 1.14, 1.17 |

## The how

**H-1 One index in `collectRoadmap`** (`plugins/openspec/hooks/roadmap-loop.mjs`, the function `collectRoadmap` and no
other; `runIndexOf` is already imported from `./run-file.mjs`; `change-loop.mjs#stateEntries` is the model). Right
above the line `  // The run facts of each open line with an action, from the run file that records the change, as the
state command reads them (D-22).` insert three lines:

```
  // The run files, read once for every state fact below (`stages` and `outside`), as `stateEntries` reads them, and only when one is asked.
  let runIndex = null;
  const indexOnce = () => (runIndex ??= runIndexOf(start));
```

Then the two calls change their options only: in the `stages` loop, `stateFactsOf(start, id, { roadmapIds })` becomes
`stateFactsOf(start, id, { roadmapIds, index: indexOnce() })`; in the `outside` loop,
`stateFactsOf(start, u.id, { roadmapIds })` becomes `stateFactsOf(start, u.id, { roadmapIds, index: indexOnce() })`.
Nothing else of the function changes: the own-roadmap `readRun(runFilePath(start, roadmap))`, the `otherRuns` reads,
the two `roadmapIds` sets and the returned keys stay. The index is made after every `readAction` of the `stages` loop
and before those of the `outside` loop; `readAction` writes no run file (`stateEntries` makes its index before its own
`nextAction` calls on the same ground).

**H-2 The fallback comment** (`plugins/openspec/hooks/change-loop.mjs`, `stateFactsOf`). Right above its line
`  return runFactsOf(index?.find((e) => e.file === file)?.run ?? readRun(file), id, { onRoadmap: roadmapIds.has(id) });`
insert the one line:

```
  // No index, or a file the index lacks (a named roadmap's run file not written yet): the file itself is read.
```

The code of the function does not change.

**H-3 The `readRoadmap` header** (`plugins/openspec/hooks/guard.mjs`). The five comment lines right above
`export function readRoadmap(root, name = 'default') {` (502 bytes at the plan base, the first starting
`// openspec/roadmap.md groups changes into rounds`, the last `// or null when there is no roadmap.`) are replaced by
these three (428 bytes), which keep each fact: the rounds and their checklist lines, read for the session report only,
gating nothing, never written here, an unrecognised line skipped, the returned shape with `afterMalformed`, null when
there is no roadmap.

```
// openspec/roadmap.md: rounds ("## " headings) of checklist lines ("- [ ] <change-id> (after: a, b)"), read for the session report only (it gates
// nothing and is never written here; an unrecognised line is skipped). Returns [{ title, items: [{ id, done, after, text, notes }] }], plus
// `afterMalformed` (the tokens neither `<id>` nor `<roadmap>/<id>`, as written) on an item that has one, or null when there is no roadmap.
```

The code of the function does not change.

**H-4 The tests** (`plugins/openspec/hooks/roadmap-named-readers.test.mjs`, appended after the test `roadmap-named-nits
AC-2 R2 ...`, the last of the file, under one comment block stating the invariant, the layer
(`roadmap-loop.mjs#collectRoadmap`, `run-file.mjs#runFileOfChange`, `guard.mjs#crossProblems`) and the suite, as the
file's other blocks do). Add `import * as LOOP from './roadmap-loop.mjs';` beside the file's other module imports. The
file is already listed under the `scripts/test-map.json` keys of `roadmap-loop.mjs`, `change-loop.mjs`, `guard.mjs` and
`run-file.mjs`, so the map needs no edit.

The read-count world, made at module level (CONTRIBUTING.md: a fixture shared by several tests is never made lazily),
twice: `one` with n = 1 and `three` with n = 3. Each is `projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1', '[ ] a2', '[ ] a3') }, { roadmap: ROUND_ONE('[ ] d1') })`,
then `put` of `openspec/changes/a<i>/.openspec.yaml` and `openspec/changes/o<i>/.openspec.yaml`, each `schema: devkit\n`,
for i from 1 to n, committed with `commitAll`; then `writeRunAt(RUN.runFilePath(root), { declared: { a1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } })`
and `writeRunAt(RUN.runFilePath(root, 'alpha'), { declared: { o1: { state: 'waiting-for-owner', why: 'waiting-pr-decision', params: { gate: 'decision' } } } })`.
So `a1` is recorded in the default run, `o1` in alpha's, and the others in none (an `a` id falls back to alpha's run
file, the roadmap of its line; an `o` id, on no roadmap, to the default's). A call is
`LOOP.collectRoadmap(root, { env: cleanEnvLoop, lang: 'en', gh: OFFLINE, roadmap: 'alpha', ...opts })` inside
`countReads([RUN.runFilePath(root), RUN.runFilePath(root, 'alpha')], ...)`; a test compares the two counts as the
array `[default, alpha]`. Today's facts of an id are `CHANGE.stateFactsOf(root, id, { roadmapIds })`, called outside
`countReads`, with `roadmapIds` the set of every line id of `GUARD.listRoadmaps(root).roadmaps`, as `stateEntries`
builds it. A probe of this world at the plan base (real git) read, as `[default, alpha]`: `stages` on `three`
`[4, 5]`, `outside` on `three` `[5, 5]`, both on `three` `[9, 9]`, both on `one` `[3, 3]`; H-1 makes every one of them
`[1, 2]` (the index once, plus alpha's own read).

| Test | AC | What it asserts | Red when |
|---|---|---|---|
| `board-run-index-nits AC-1 I1 collectRoadmap with stages reads each run file as often for three open lines as for one, with today's stateFacts` | AC-1 (`stages`: counts and facts, it asserts each) | on `one` and `three` with `{ stages: true }`: `Object.keys(facts.actions)` is `['a1']`, then `['a1', 'a2', 'a3']`; the two count arrays are equal; on `three`, `stateFacts[id]` deep-equals today's facts of `id` for each of the three ids, and `stateFacts.a1` does not deep-equal `stateFacts.a2` | the counts grow (the base, run 1.2), or the facts differ (M4) |
| `board-run-index-nits AC-1 I2 collectRoadmap with outside reads each run file as often for three unlisted changes as for one, with today's stateFacts` | AC-1 (`outside`: counts and facts, it asserts each) | on `one` and `three` with `{ outside: true }`: `Object.keys(facts.outsideFacts.actions)` is `['o1']`, then `['o1', 'o2', 'o3']`; the two count arrays are equal; on `three`, `outsideFacts.stateFacts[id]` deep-equals today's facts of `id` for each, and `outsideFacts.stateFacts.o1` does not deep-equal `outsideFacts.stateFacts.o2` | the counts grow (the base, run 1.2), or the facts differ (M5) |
| `board-run-index-nits AC-1 I3 collectRoadmap with stages and outside reads each run file as often as with stages alone` | AC-1 (one index for both loops) | on `three`, the count array of `{ stages: true, outside: true }` equals the one of `{ stages: true }`, and the first call's `stateFacts` and `outsideFacts.stateFacts` hold the three `a` and the three `o` ids | the two loops read the run files apart (the base, run 1.2; or two indexes) |
| `board-run-index-nits AC-2 R3 runFileOfChange with an index gives the roadmap's run file for an id on its line recorded in no run file, reading no run file` | AC-2 (the file and no read, it asserts each); green at the base | on `twoRoadmaps()` with `writeRunAt(defaultFile, { declared: { d1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } })` and `writeRunAt(alphaRun)` (no record), `index = RUN.runIndexOf(root)`: inside `countReads([defaultFile, alphaRun], ...)`, `RUN.runFileOfChange(root, 'a1', index)` is `alphaRun` with counts `{ [defaultFile]: 0, [alphaRun]: 0 }`; without the index the answer is `alphaRun` too | M1 (the file), M2 (the reads) |
| `board-run-index-nits AC-3 N10 crossProblems names the first of two malformed after tokens on one line` | AC-3; green at the base | `nitItemOf('[ ] a1 (after: Alpha/x, Beta/y)').afterMalformed` is `['Alpha/x', 'Beta/y']`; `GUARD.crossProblems(listing({ alpha: ROUND_ONE('[ ] a1 (after: Alpha/x, Beta/y)') })).get('alpha').get('a1')` deep-equals `{ why: 'after-malformed', params: { after: 'Alpha/x' } }` | M3 |

**The scratch mutations** (each: the file, the function, the line at the plan base or after H-1, the literal
replacement, the command, the expected proof lines):

| Id | File, function | Line | Replaced by | Command | Expected |
|---|---|---|---|---|---|
| M1 | `plugins/openspec/hooks/run-file.mjs`, `runFileOfChange` | `  return runFilePath(cwd, roadmap ?? 'default');` | `  return runFilePath(cwd, 'default');` | the command of task 1.8 | R3 fails, N10 passes; the `suite:` line counts one failure |
| M2 | `plugins/openspec/hooks/run-file.mjs`, `runFileOfChange` | `  const recorded = index !== null ? index.find(({ run }) => records(run, id)) : runFiles(cwd).find(({ file }) => records(readRun(file), id));` | `  const recorded = runFiles(cwd).find(({ file }) => records(readRun(file), id));` | the command of task 1.8 | R3 fails, N10 passes; the `suite:` line counts one failure |
| M3 | `plugins/openspec/hooks/guard.mjs`, `crossProblems` | the line holding `params: { after: item.afterMalformed[0] }` | the same line with `item.afterMalformed[0]` replaced by `item.afterMalformed.at(-1)` | the command of task 1.8 | N10 fails, R3 passes; the `suite:` line counts one failure |
| M4 | `plugins/openspec/hooks/roadmap-loop.mjs`, `collectRoadmap`, the `stages` loop (the line starting `    for (const id of Object.keys(actions)) stateFacts[id]`; the same call is also in the `outside` loop, which M4 leaves) | its `index: indexOnce()` | `index: indexOnce().slice(1)` | the command of task 1.2 | I1 fails, I2 and I3 pass; the `suite:` line counts one failure |
| M5 | `plugins/openspec/hooks/roadmap-loop.mjs`, `collectRoadmap`, the `outside` loop (the line starting `      outsideFacts.stateFacts[u.id] =`; M5 leaves the `stages` loop) | its `index: indexOnce()` | `index: indexOnce().slice(0, 1)` | the command of task 1.2 | I2 fails, I1 and I3 pass; the `suite:` line counts one failure |

**H-5 The tests that pin what this change touches**, searched at the plan base in every `*.test.mjs` of `plugins/` and
`scripts/` (for `collectRoadmap(`, `stateFacts`, `outsideFacts`, `stateFactsOf`, `runIndexOf`, `runFileOfChange`,
`countReads`, `afterMalformed`, `after-malformed`, and the phrases of the old `readRoadmap` header `read for the session
report`, `never gates anything`, `Lines it does`, `groups changes into rounds`). None is edited; each stays green.

- The returned `stateFacts` and `outsideFacts` (AC-1, AC-5), `roadmap-board.test.mjs`: `T-13 ...: an open change's
  phases are the phases of its tasks.md, its row carrying its state entry`, `T-23 (<lang>) each in-progress row of this
  clone carries the entry change-loop.mjs state --change prints for it`, the four `T-23 (1)` to `T-23 (4)` cases (alpha
  has no run file, the default run records `a`), `T-23 a recorded in its own roadmap's run file ...`, `T-23 a recorded in
  no run file ...`, `T-23 a legacy session-per-change run file ...`, `T-27 an in-progress row ... carries state.since
  ...`, `outside O-1 status --board lists an unlisted change with its phases and the state command's entry`, `outside O-4
  ...` and the two `outside O-16 collectRoadmap ...` tests (the keys of `outsideFacts`). They compare the board's entry
  with the state command's, never a read count.
- `runFileOfChange` (AC-2): `roadmap-named-readers.test.mjs` `roadmap-named-nits AC-2 R2 ...`; `roadmap-named.test.mjs`
  the `D-3 runFileOfChange ...` tests; `roadmap-loop-conductor.test.mjs` `conductor AC-4 runFileOfChange ...`.
  `run-file.mjs` is not edited; M1 and M2 turn some of these red too, which is why each mutation runs R3 and N10 only.
- The malformed token (AC-3): `roadmap-named-readers.test.mjs` `roadmap-named-nits AC-1 N1`, `N4`, `N6` and `N7` (one
  malformed token each, so M3 leaves them green), and the `after-malformed` tests of `roadmap-named.test.mjs`.
- Read counts: `countReads` is used only by `roadmap-named-readers.test.mjs` (R1, `change-state-other-machine
  stateEntries with ids ...`, R2: the state command and `runFileOfChange`), `stage-models-roadmap.test.mjs` and
  `stage-models-retry.test.mjs` (hand-off files and transcripts, no run file). No test counts the reads of
  `collectRoadmap` today.
- The comments (AC-4): no test or checker reads the text of either comment; the old `readRoadmap` phrases appear only
  in `guard.mjs` and in `CHANGELOG.md` (an old entry, not edited).

## 1. One index for the board's state facts, and the review's nits

- [x] 1.1 Add the comment block, the `LOOP` import, the two module-level worlds and the tests I1, I2 and I3 of H-4 to
  `plugins/openspec/hooks/roadmap-named-readers.test.mjs` (AC-1); check: `grep -c "^test('board-run-index-nits AC-1"
  plugins/openspec/hooks/roadmap-named-readers.test.mjs` prints 3 (this change's own I1, I2 and I3, the only expected
  hits) and `grep -c "^import \* as LOOP from './roadmap-loop.mjs';" plugins/openspec/hooks/roadmap-named-readers.test.mjs`
  prints 1.
- [x] 1.2 Red run, before 1.3, the touched file alone under load 12 (AC-1); check:
  `node scripts/test-suite.mjs --test-name-pattern="^board-run-index-nits AC-1" plugins/openspec/hooks/roadmap-named-readers.test.mjs`
  fails, with I1, I2 and I3 the failing tests and the `suite:` line counting three failures, its extracted lines saved
  as `proof/1.2-red.txt`.
- [x] 1.3 Make the H-1 edit in `plugins/openspec/hooks/roadmap-loop.mjs#collectRoadmap` (AC-1, AC-5); check: the
  command of 1.2 passes with I1, I2 and I3 passing, its extracted lines saved as `proof/1.3-green.txt`;
  `grep -c "index: indexOnce()" plugins/openspec/hooks/roadmap-loop.mjs` prints 2; and every hunk header (`@@` line)
  of `git diff -U0 origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` ends with
  `export function collectRoadmap(cwd, {`, the headers saved as `proof/1.3-hunks.txt`.
- [x] 1.4 Mutation M4, after 1.3, under load 12 (AC-1); check: the run of 1.2's command under M4 fails as H-4's M4 row
  says, its extracted lines saved as `proof/1.4-m4.txt`; after the line is edited back,
  `grep -c "indexOnce().slice" plugins/openspec/hooks/roadmap-loop.mjs` prints 0.
- [x] 1.5 Mutation M5, after 1.4, under load 12 (AC-1); check: the run of 1.2's command under M5 fails as H-4's M5 row
  says, its extracted lines saved as `proof/1.5-m5.txt`; after the line is edited back,
  `grep -c "indexOnce().slice" plugins/openspec/hooks/roadmap-loop.mjs` prints 0 and the command of 1.2 passes again.
- [x] 1.6 Add the test R3 of H-4 to `plugins/openspec/hooks/roadmap-named-readers.test.mjs`, a test already green at the
  base, proven red by M1 and M2 (AC-2); check: `grep -c "^test('board-run-index-nits AC-2"
  plugins/openspec/hooks/roadmap-named-readers.test.mjs` prints 1 (this change's own R3, the only expected hit).
- [x] 1.7 Add the test N10 of H-4 to `plugins/openspec/hooks/roadmap-named-readers.test.mjs`, a test already green at
  the base, proven red by M3 (AC-3); check: `grep -c "^test('board-run-index-nits AC-3"
  plugins/openspec/hooks/roadmap-named-readers.test.mjs` prints 1 (this change's own N10, the only expected hit).
- [x] 1.8 Green run of R3 and N10, under load 12 (AC-2, AC-3); check:
  `node scripts/test-suite.mjs --test-name-pattern="^board-run-index-nits AC-[23]" plugins/openspec/hooks/roadmap-named-readers.test.mjs`
  passes with R3 and N10 passing, its extracted lines saved as `proof/1.8-green.txt`.
- [x] 1.9 Mutation M1, under load 12 (AC-2); check: the run of 1.8's command under M1 fails as H-4's M1 row says, its
  extracted lines saved as `proof/1.9-m1.txt`; after the line is edited back,
  `git diff --quiet origin/main -- plugins/openspec/hooks/run-file.mjs` exits 0.
- [x] 1.10 Mutation M2, under load 12 (AC-2); check: the run of 1.8's command under M2 fails as H-4's M2 row says, its
  extracted lines saved as `proof/1.10-m2.txt`; after the line is edited back,
  `git diff --quiet origin/main -- plugins/openspec/hooks/run-file.mjs` exits 0.
- [x] 1.11 Mutation M3, before 1.12, under load 12 (AC-3); check: the run of 1.8's command under M3 fails as H-4's M3
  row says, its extracted lines saved as `proof/1.11-m3.txt`; after the line is edited back,
  `git diff --quiet origin/main -- plugins/openspec/hooks/guard.mjs` exits 0 and the command of 1.8 passes again.
- [x] 1.12 Make the H-2 edit in `plugins/openspec/hooks/change-loop.mjs#stateFactsOf` and the H-3 edit above
  `plugins/openspec/hooks/guard.mjs#readRoadmap` (AC-4); check:
  `grep -c "  // No index, or a file the index lacks (a named roadmap's run file not written yet): the file itself is read." plugins/openspec/hooks/change-loop.mjs`
  prints 1; `grep -B4 "^export function readRoadmap(root, name = 'default') {" plugins/openspec/hooks/guard.mjs` prints
  a blank line, the three lines of H-3 and the function line, in that order;
  `grep -B3 "^export function readRoadmap(root, name = 'default') {" plugins/openspec/hooks/guard.mjs | head -3 | wc -c`
  prints 428; and `git diff --numstat origin/main -- plugins/openspec/hooks/change-loop.mjs plugins/openspec/hooks/guard.mjs`
  prints `1 0` for `change-loop.mjs` and `3 5` for `guard.mjs`, the three outputs saved as `proof/1.12-comments.txt`.
- [x] 1.13 Record the scope (AC-5); check: `git diff --name-only origin/main` lists only
  `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/guard.mjs`,
  `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/roadmap-named-readers.test.mjs` and files under
  `openspec/changes/board-run-index-nits/`, together with `git status --short`, both saved as `proof/1.13-scope.txt`.
- [x] 1.14 The touched test file alone, under load 12 (AC-1 to AC-5); check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named-readers.test.mjs` passes with no failing test (the
  existing R1, R2, N1 to N9 and `change-state-other-machine` tests still green), its extracted lines saved as
  `proof/1.14-file.txt`.
- [x] 1.15 The repository's check, run alone, its own `pass` row in `evidence.md` with its literal command in the
  command cell (AC-4, AC-5); check: `python3 scripts/check.py` exits 0.
- [x] 1.16 The plan's validation, run alone, its own `pass` row in `evidence.md`; check:
  `openspec validate board-run-index-nits --type change --strict` exits 0.
- [x] 1.17 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1 to AC-5); the evidence gate, after the last merge
  of the base, run with `env TMPDIR=/var/tmp/r` and `--concurrency=3` only once the coordinator gives this change a
  slot: its own `pass` row in `evidence.md` naming that prefix and flag in its result column, its extracted lines only
  (the `selected` lines, the `suite:` line, the exit line) saved as `proof/1.17-gate.txt`.

## Workflow follow-up

- The evidence stage (`devkit-core:pr-verifier`) records the gate, the two checks, the red, green, mutation and file runs
  and the scope.
- The delivery ticks the line of `openspec/roadmaps/coordinator.md` (`tick-roadmap`) and writes the version and the
  changelog entry from `release.md` at the merge.
- Archive the change after the review bench approves and the train merges it.
