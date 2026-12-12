<!-- devkit-stage tasks result=passed attempt=1 commit=02bff6cd645b71e7787a7af280150409db212050 -->
# Tasks

Change: `roadmap-named-split` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`, `proposal.md`, `release.md`). Script: `devkit-lite`. There is no `design.md`: the how is below, H-1 to
H-12. Plan base: `d38f61f0` on `main`.

After the plan approval, the plan files (`proposal.md`, `release.md` and this `tasks.md`) are not edited except for
ticks. Each task's box is ticked in this `tasks.md` when the task is done, and the loop reads the ticks here. A tick
does not make the approval stale; any other edit of a plan file does. Results and notes go to `evidence.md` or
`proof/`, never into a task line.

Work only in this change's worktree, on branch `roadmap-named-split`. The implementer makes no design choice: every
cut, every moved helper and every map entry is fixed below. The files edited outside
`openspec/changes/roadmap-named-split/` are the seven test files of H-2 and H-3, `scripts/test-map.json` and
`plugins/openspec/hooks/test-suite.test.mjs` (H-11). They all go into one commit, because a new test file and its map
entry land together (`CLAUDE.md`). No product script changes, and neither does `scripts/test-suite.mjs`. No test is
renamed, removed or added in the parts, and no line inside a test block changes. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (`packs: []`).

How suite commands run. Every suite command runs as a background command of the tool, never with a shell `&`. It runs
on the fake git, as `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 ...`, except the two
whole-suite runs of task 1.10, which run as `CONTRIBUTING.md:70` asks. Files run through `node scripts/test-suite.mjs`,
never through a bare `node --test`. Nothing runs through the suite while `/var/tmp/devkit-suite/whole-suite.lock`
exists; the lock is checked again after each run, and a run it overlapped is redone. A single-file run (tasks 1.1, 1.4,
1.6, 1.8) starts only while the one-minute load average is below the core count (`sysctl -n hw.ncpu`; 14 on this Mac).
A task whose check runs a test is run by the session, under its slot, and the implementer's brief leaves it out.

How proof files are made. The repository is public, so proof files hold extracted lines only: the command, the
`uptime` lines, the `selected` lines, the `pass`/`FAIL` line of each file, the `suite:` line, the exit line and the
names lists. No raw log goes into the repository, and none contains a home path. Raw logs stay in `/var/tmp/rns/`,
outside the repository. Before the first `git add`, run `grep -rn '/Users/' openspec/changes/roadmap-named-split/proof/`;
it must print nothing.

## Test table

One row per variant of each acceptance criterion.

| AC | Variant | Covered by |
|---|---|---|
| AC-1 | the file is split by topic into several `*.test.mjs` parts | the six files of H-2 on disk (task 1.2), and the moved-lines check of H-10, which proves that every base line of a test block now sits in one part, in order (task 1.3, `proof/moved-lines.txt`) |
| AC-1 | same count | `proof/same-test-names.txt` (task 1.5): the `before:` and `after:` counts, both 284 at the plan base |
| AC-1 | same names | the same file: `cmp` of `proof/names-before.txt` and `proof/names-after.txt` exits 0. One run asserts both variants: `cmp` on the two sorted lists, with duplicates kept, is equal only when the counts and the names are equal, and the file states each |
| AC-2 | each part under 120 s alone (one variant per part: `roadmap-named`, `-command`, `-status`, `-status-runs`, `-status-conducted`, `-readers`) | six real runs, one per part (task 1.4, `proof/parts-alone.txt`): one block per part with its own `pass <s>s` line |
| AC-2 | at a load below the core count, with measured pairs | the same blocks: the `uptime` before and after each run beside its seconds, and the core count; a run whose load before is at or above the core count is redone |
| AC-3 | every part appears in the map | test `roadmap-named-split AC-3 AC-4 the map places each part of roadmap-named.test.mjs as decided: none slow, each files key the parts that use its script, each direct entry the parts written for it` (H-7, problem `<part> is in no files list`), green in task 1.8 and at gate 1.12; also `selective-tests-by-map-2 AC-9 AC-2 T-16 ...` (no map problem, so every suite file is linked) |
| AC-3 | none in `slow` | the same new test (problem `slow holds <part> ...`) |
| AC-3 | each `direct` entry lists exactly the parts written for its script (one variant per entry: `change-loop.mjs`, `deliver-check.mjs`, `delivery-row.mjs`, `guard.mjs`, `roadmap-loop.mjs`, `run-file.mjs`, `status-line.mjs`) | the same new test, which loops over `ROADMAP_NAMED_WRITTEN_FOR`. Each entry is its own assertion, with the key in its message, and also has its own direct-tier selection check. `fast-suite AC-8 the repository's map gives each hook script its direct entry` pins every direct entry whole (H-8) |
| AC-4 | the old pin is gone | task 1.9: `grep -c "test-map-named-roadmaps AC-3" plugins/openspec/hooks/test-suite.test.mjs` prints `0` |
| AC-4 | a pin of the new shape | the two `roadmap-named-split` tests of H-7: red in task 1.6 (`proof/red-pin.txt`), green in task 1.8 (`proof/green-pin.txt`) and at gate 1.12 |
| AC-4 | the kept entries of each narrowed entry are tested | the new real-map test. For each narrowed `files` key and each `direct` key of H-5, dropping each kept part must give exactly `<key> misses <part>`, and adding each left-out part must give exactly `<key> lists <part>, which it leaves out` (or the `direct` forms). The helper test checks each problem form on a synthetic map |
| AC-4 | the plan names the invariant and its successor | H-6 of this file (no test: a plan text) |

| AC | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.5 |
| AC-2 | 1.1, 1.4 |
| AC-3 | 1.7, 1.8, 1.12 |
| AC-4 | 1.6, 1.7, 1.8, 1.9, 1.12 |

## The how

**H-1 The seconds the cut rests on.** These are the per-test durations of
`openspec/changes/archive/2026-12-06-test-map-named-roadmaps/proof/roadmap-named-alone-idle.txt`: 172.8 s, 283 tests, at
`20996c7b`. Each test's name was matched to its `test(` line at the plan base. One test was renamed since that run
(`round-29 AC-4 a change no roadmap lists stays outside, and status --json keeps its four fields and adds state`, line
1315), and one was added (`change-state-other-machine stateEntries with ids ...`, line 1524, not timed), so the base
now holds 284 tests. A section runs from its heading line (a column-0 `// ---` or `// ===` comment) to the line before
the next one. D-12 is shown by its three inner invariant blocks.

| Section (heading at the base) | Base lines | Tests | Seconds |
|---|---|---|---|
| D-1: the names, the paths and the labels | 31 to 81 | 37 | 0.0 |
| D-2: the parser | 82 to 112 | 5 | 0.2 |
| D-1: the lists of roadmaps | 113 to 197 | 14 | 0.3 |
| D-1: what two roadmaps say about each other | 198 to 244 | 7 | 0.0 |
| D-5: the run line | 245 to 295 | 17 | 0.0 |
| D-3: a run file and a lock per roadmap | 296 to 531 | 34 | 14.9 |
| phase 4 (the `===` heading and its helpers) | 532 to 553 | 0 | 0.0 |
| D-4: the command's words | 554 to 659 | 49 | 0.3 |
| AC-1, AC-3, AC-4: one roadmap per run | 660 to 701 | 6 | 0.3 |
| D-5: the run lines | 702 to 715 | 6 | 0.2 |
| D-6: the commands that act on the coordinating run | 716 to 814 | 17 | 0.5 |
| D-7: the round run | 815 to 859 | 7 | 0.3 |
| D-2, D-8: dependencies on other roadmaps and the blocked lines | 860 to 966 | 20 | 9.3 |
| D-9: one shared pool | 967 to 1068 | 11 | 23.2 |
| D-10: the locks follow the session's run | 1069 to 1178 | 12 | 11.0 |
| D-12: /devkit status lists every roadmap: the rows (AC-14, AC-7) | 1179 to 1222 | 6 | 0.2 |
| D-12: the invariant block at 1223 (round-29 AC-4, the roadmap named on a row) | 1223 to 1251 | 2 | 16.0 |
| D-12: the invariant block at 1252 (the state from the roadmap's own run file) | 1252 to 1324 | 7 | 60.5 |
| D-12: the invariant block at 1325 (a conducted run lends nothing) | 1325 to 1363 | 4 | 28.5 |
| D-13: the readers that tick or count an item done | 1364 to 1438 | 11 | 6.4 |
| roadmap-named-nits (AC-1, AC-2) | 1439 to 1566 | 12 (11 timed) | 0.1 |

The sum is 284 tests and 172.3 s of test time; the module load adds about 0.4 s. D-12 alone takes 105.2 s, so a part
holding all of it would be close to the bound under any load. It is therefore cut at its inner invariant blocks 1252
and 1325.

**H-2 The cuts.** Line numbers are those of the plan base. Each cut falls on a heading line, or on the first comment
line of an invariant block for the two D-12 cuts. No part is cut between two tests of one block, and none exceeds 61 s
by H-1.

| Part (file in `plugins/openspec/hooks/`) | Base lines | Sections | Tests | Seconds (H-1) |
|---|---|---|---|---|
| `roadmap-named.test.mjs` (kept name) | 28 to 531 | D-1 to D-3 (the readers, the parser, the run line, the run file and lock) | 114 | 15.5 |
| `roadmap-named-command.test.mjs` | 532 to 1178 | phase 4 (D-4 to D-9) and D-10 | 128 | 45.1 |
| `roadmap-named-status.test.mjs` | 1179 to 1251 | D-12 rows and roadmap names | 8 | 16.2 |
| `roadmap-named-status-runs.test.mjs` | 1252 to 1324 | D-12, the state from the roadmap's own run file | 7 | 60.5 |
| `roadmap-named-status-conducted.test.mjs` | 1325 to 1363 | D-12, conducted runs | 4 | 28.5 |
| `roadmap-named-readers.test.mjs` | 1364 to 1566 | D-13 and roadmap-named-nits | 23 | 6.5 (22 timed) |

The counts add up: 114 + 128 + 8 + 7 + 4 + 23 = 284. Task 1.1 confirms 284 at the base before the cut. The two D-12
parts that start inside the section each open with a new heading line, as column-0 comments:
`// ---------------------------------------------------------------- D-12: /devkit status lists every roadmap (the state from the roadmap's own run file)`
and
`// ---------------------------------------------------------------- D-12: /devkit status lists every roadmap (conducted runs)`.

Each part's header:

- Line 1 names the part and its topic, and says the file was split in six by roadmap-named-split.
- Line 2 gives its sections and its base line range ("lines 1252 to 1324 of the file before that split"), in the same
  order and with no test renamed, then names the other parts and `roadmap-named-fixtures.mjs`.
- Line 3 holds its alone command, `node scripts/test-suite.mjs plugins/openspec/hooks/<part>.test.mjs`.
- The module-as-namespace line follows, in the parts that import a module as a namespace.

The kept file drops the stale "Git fixtures, so it is a slow file of scripts/test-map.json". Each part imports only
what it uses (H-3), then calls `fakeGitFile();` at module level, as the base does at line 26. In each new part, each
`Suite: roadmap-named.` comment becomes `Suite: <the part's stem>.`; that is the only edit of a base line outside the
header and the import block. Line 1566 of the base is its last line (blank).

**H-3 The helpers of each part, and where the shared ones go.** These are the top-level `const` and `function`
declarations from base line 27 on. A declaration that only one part uses moves with that part. The 15 that two or more
parts use move to the new `plugins/openspec/hooks/roadmap-named-fixtures.mjs`, exported, in base order, each with the
comment lines directly above it. Each part imports from that module the ones it uses. The cross-use was found by
reading each part's code with comments and strings blanked. Task 1.3 checks it again on the result (`node --check` of
each file, then the moved-lines check of H-10).

| Shared helper (base line) | First defined in | Used by |
|---|---|---|
| `ROUND_ONE` (29) | header | `roadmap-named`, `-command`, `-status`, `-status-runs`, `-readers` (and `twoRoadmaps`, `openOnAlpha`) |
| `listing` (200) | `roadmap-named` | `roadmap-named`, `-readers` |
| `marker` (248) | `roadmap-named` | `roadmap-named`, `-command` |
| `alphaFile` (298 to 299, with its comment) | `roadmap-named` | `roadmap-named`, `-command`, `-status-runs`, `-status-conducted` |
| `writeRunAt` (300) | `roadmap-named` | `roadmap-named`, `-command`, `-status-runs`, `-status-conducted`, `-readers` |
| `twoRoadmaps` (304) | `roadmap-named` | `roadmap-named`, `-command`, `-readers` |
| `startsOf` (535) | `-command` | `-command`, `-readers` |
| `decided` (536 to 543, with its two comment lines) | `-command` | `-command`, `-readers` |
| `say` (549) | `-command` | `-command`, `-status`, `-status-conducted` (and `LINE_TEXT`) |
| `render` (550, `CHANGE.render`) | `-command` | `-command`, `-readers` (and `say`) |
| `LINE_TEXT` (913) | `-command` | `-command`, `-readers` |
| `statusOf` (1190) | `-status` | `-status`, `-status-runs`, `-status-conducted` |
| `openOnAlpha` (1226 to 1232) | `-status` | `-status`, `-status-runs`, `-status-conducted` |
| `rowsOf` (1233) | `-status` | `-status`, `-status-runs`, `-status-conducted` |
| `blockOf` (1255 to 1262) | `-status-runs` | `-status-runs`, `-status-conducted` |

The fixtures module imports `mkdirSync`, `writeFileSync` (`node:fs`); `join`, `dirname` (`node:path`);
`* as GUARD` (`./guard.mjs`); `* as RUN` (`./run-file.mjs`); `* as CHANGE` (`./change-loop.mjs`); `toolResultLine`,
`jsonOf`, `doRun`, `doNext`, `doStatus`, `addOpen` (`./test-fixtures.mjs`); and `projectWithRoadmaps`
(`./roadmap-loop-fixtures.mjs`). It has no test, makes no folder, spawns nothing and runs no git at import. It does not
import `git-fake.mjs`, so `git-seam.test.mjs`'s fake-aware scan does not apply to it. It opens with one header comment
line saying what it holds and why (the roadmap-named-split split).

Each part keeps these helpers of its own:

- `roadmap-named`: `here`, `runOf`, `moveToAlpha`, `baseOf`, `RECORDS`, `heldOnAlpha`, `hash12`, `placedOnAlpha`,
  `barFor`.
- `-command`: `ROUNDS`, `firstLine`, `wrote`, `stateAt`, `shaOf`, `archive`, `NOT_NAMED`, `ALPHA`, `PLACES`, `STOP`,
  `BAD`, `FOR`, `ARGS`, `ALPHA_ROUNDS`, `alphaProject`, `writtenNothing`, `DEFAULT_RUN_STDOUT`, `DEFAULT_RUN_FILE`,
  `THREE_ROUNDS`, `holdOf`, `sessionEnv`, `NAMED_RUN`, `DEFAULT_RUN`, `itemOf`, `classOpts`, `PROBLEM`,
  `unresolvedAll`, `placedAcross`, `remoteTwo`, `collectOf`, `AVEL`, `heldOnNamed`, `ROUNDS_23`, `lockProject`,
  `runTranscript`, `alphaRun`, `stopDecision`, `handOff`, `AGENT_AT`.
- `-status`: `FORTY`, `ALPHA_THREE`, `TODAYS_BOARD`, `TODAYS_NOTHING`, `row`, `alphaRow`, `underWay`.
- `-status-runs`: none.
- `-status-conducted`: `TASK`, `heldRun`, `lineOf`.
- `-readers`: `archiveBranchOf`, `OTHER_ONLY`, `trainWith`, `nitItemOf`, `declaredTwo`. Its `alphaRun` and `listing`
  are locals inside tests (lines 1509, 1535 and 1552), not the shared ones.

Each part's imports (besides `test`, `assert`, `fakeGitFile` and the fixtures module):

| Part | Imports |
|---|---|
| `roadmap-named` | `node:fs` `symlinkSync, mkdirSync, writeFileSync, readFileSync, existsSync, renameSync, readdirSync`; `node:path` `join, dirname`; `node:url` `fileURLToPath`; `node:crypto` `createHash`; `GUARD`, `RUN`, `LOOP`, `CHANGE`; `main as barMain` (`status-line.mjs`); `test-fixtures.mjs` `typedLine, transcriptOf, gitRepo, OFFLINE, roundRepo, put, commitAll, git, head, actionOf, cleanEnvLoop, addOpen`; `roadmap-loop-fixtures.mjs` `projectWithRoadmaps, upChange, approve, AT, conductedRun, helperNextOf`; `change-loop-fixtures.mjs` `PROPOSAL, wtOf`; `git-fake.mjs` `spawnNodeSync` |
| `-command` | `node:fs` `mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, realpathSync`; `node:path` `join, dirname`; `node:crypto` `createHash`; `RUN`, `LOOP`, `CHANGE`; `test-fixtures.mjs` `typedLine, transcriptOf, putRun, OFFLINE, jsonOf, roundRepo, put, commitAll, git, cleanEnvLoop, doRun, doNext, addOpen, events`; `roadmap-loop-fixtures.mjs` `projectWithRoadmaps, lkProject, lkStopInput, lkAgentInput, lkOpts, lkTyped, lkResult, lkAssistant, lkStored, lkTranscript, lkSandbox, BRIEF, PLANNER_TYPE, UP_TO_TASKS, upBase, helperNextOf, withTmp`; `test-tmp.mjs` `tmpFolder`; `change-loop-fixtures.mjs` `wtOf` |
| `-status` | `roadmap-loop-fixtures.mjs` `projectWithRoadmaps, rowAt`; `test-fixtures.mjs` `cmd, put, commitAll` |
| `-status-runs` | `node:fs` `unlinkSync, mkdirSync`; `node:path` `join`; `RUN`; `roadmap-loop-fixtures.mjs` `projectWithRoadmaps`; `test-fixtures.mjs` `doStatus, cmd, jsonOf, put, commitAll, addOpen` |
| `-status-conducted` | `RUN`, `LOOP`; `test-fixtures.mjs` `OFFLINE, cleanEnvLoop` |
| `-readers` | `node:fs` `renameSync`; `node:path` `join`; `GUARD`, `RUN`, `CHANGE`, `* as DC` (`deliver-check.mjs`); `test-fixtures.mjs` `OFFLINE, jsonOf, put, commitAll, head, cleanEnvLoop, doNext, events, pm, retroMd, retroPath, ARCHIVED_DIR`; `roadmap-loop-fixtures.mjs` `projectWithRoadmaps`; `delivery-train-fixtures.mjs` `project, addChange, departIn, ciIn`; `git-fake.mjs` `realGit`; `stage-models-fixtures.mjs` `countReads` |

These lists were read with comments and strings blanked. If `node --check` or the run of a part names a missing or
unused binding, the list is corrected by the code: the moved lines decide, not this table.

**H-4 Why a new fixtures module, and what it costs.** `CONTRIBUTING.md:39` asks a split to name where every shared
helper goes (a fixtures module the parts import), and `CONTRIBUTING.md:62` names it `<name>-fixtures.mjs`. Three
placements were weighed:

- A new `roadmap-named-fixtures.mjs` is chosen. A change to a fixtures module asks for two whole-suite runs before the
  first review round (`CONTRIBUTING.md:70`, task 1.10). The module also selects the six scanners (S8) and its own key's
  parts, which the parts select anyway (H-12).
- Adding the helpers to `roadmap-loop-fixtures.mjs` costs the same two whole-suite runs. It also selects that key's 8
  other tests at every gate and mixes an unrelated family into that module. Rejected.
- Adding them to `test-fixtures.mjs`, a `shared` helper, would select every fast test that imports it (S3), which is
  most of the suite, at every gate. Rejected.
- Copying the 15 helpers into each part that uses them (up to five copies of `writeRunAt`) would avoid a fixtures module
  and the two runs. It breaks `CONTRIBUTING.md:39` and the one-helper-per-mechanism rule. Rejected.

**H-5 The map** (`scripts/test-map.json`; keys and lists stay sorted in byte order, as now).

Two rules decide the placement:

- A part stands in a `files` list only when it uses that key's script (`requirements.md`, assumption 3). Part P uses K
  when P's own lines, or the body of a `roadmap-named-fixtures.mjs` helper P imports, do one of two things. Either they
  name a binding imported from K, or K's file name in a spawn or a read (the "direct" class). Or they call a binding of
  `test-fixtures.mjs`, `roadmap-loop-fixtures.mjs`, `change-loop-fixtures.mjs`, `delivery-train-fixtures.mjs` or
  `stage-models-fixtures.mjs` whose definition, followed through those fixtures modules only, names a binding imported
  from K (the "fixture" class). These are the classes of fast-suite D-8 that `KEPT_HUB_READERS` and `HUB_DROPPED` pin.
  A reach only through another product script ("through a product module") does not count. For a fixtures-module key,
  P uses K when P, or a fixtures helper P imports, imports a binding of K.
- A part stands in a `direct` entry only when it is written for that script. That means it holds a section whose
  `Layer:` comment names the script outside backticks: `<script>#<function>`, or `<script>` followed by a parenthesis.

Each row of the `files` lists. In the parts column, `-x` stands for `roadmap-named-x`:

| Key (`plugins/openspec/hooks/` unless shown) | Parts listed | Parts left out | Why (class) |
|---|---|---|---|
| `change-loop-fixtures.mjs` | `roadmap-named`, `-command` | the other four | import `PROPOSAL`, `wtOf` |
| `change-loop.mjs` | `roadmap-named`, `-command`, `-status`, `-status-conducted`, `-readers` | `-status-runs` | `CHANGE` (direct); `-status` and `-status-conducted` through `say`, which calls `CHANGE.render` in the fixtures. `-status-runs` reaches it only through `roadmap-loop.mjs`'s `status` |
| `deliver-check.mjs` | `roadmap-named`, `-readers` | the other four | `approve` of `roadmap-loop-fixtures.mjs`, which calls `approvalState` (fixture); `DC` and `pm` (direct, fixture) |
| `delivery-row.mjs` | none | all six | no part names it or runs it through a fixtures module: each reaches it only through `change-loop.mjs`'s `deliveryRow` |
| `delivery-train-fixtures.mjs` | `-readers` | the other five | imports `project`, `addChange`, `departIn`, `ciIn` |
| `guard.mjs` | all six | none | `GUARD` (direct) in `roadmap-named` and `-readers`; the others through `projectWithRoadmaps` and `gitRepo`, which run its git seam (fixture) |
| `roadmap-loop-fixtures.mjs` | all six | none | `projectWithRoadmaps`, direct or through `openOnAlpha` and `twoRoadmaps` |
| `roadmap-loop.mjs` | all six | none | `LOOP` (direct) in `roadmap-named`, `-command`, `-status-conducted`; `doStatus` and `doRun`/`doNext`, which call `loopModule.main` (fixture), in `-status`, `-status-runs`, `-readers` |
| `run-file.mjs` | `roadmap-named`, `-command`, `-status-runs`, `-status-conducted`, `-readers` | `-status` | `RUN`, direct or through `alphaFile`; `-status` reaches it only through `roadmap-loop.mjs` |
| `stage-models-fixtures.mjs` | `-readers` | the other five | imports `countReads` |
| `status-line.mjs` | `roadmap-named` | the other five | `barMain` |
| `plugins/openspec/skills/ship-change/SKILL.md` | none | all six | no part reads the skill. The test that read it moved to `guard.test.mjs:2670` (multi-roadmaps D-13), which this key does not list: a gap outside this change, named under Workflow follow-up |
| `roadmap-named-fixtures.mjs` (new key, between `roadmap-loop.mjs` and `run-file.mjs`) | all six | none | each part imports it |

Each `direct` entry. Every part listed is in that key's `files` list (M8):

| Direct key | Parts written for it | Layer lines at the base |
|---|---|---|
| `change-loop.mjs` | `roadmap-named`, `-command`, `-readers` | 449, 490, 499; 987; 1442 |
| `deliver-check.mjs` | `-readers` | 1366, 1402, 1409 |
| `delivery-row.mjs` | none (the entry keeps its 3 tests) | none |
| `guard.mjs` | `roadmap-named`, `-readers` | 34 to 251; 1442 |
| `roadmap-loop.mjs` | `roadmap-named`, `-command`, `-status`, `-status-runs`, `-status-conducted` | 325, 408; 557 to 1072; 1182, 1225; 1254; 1326 |
| `run-file.mjs` | `roadmap-named`, `-readers` | 307, 358, 371; 1442 |
| `status-line.mjs` | `roadmap-named` | 516 |

`slow` drops `roadmap-named.test.mjs`, going from 57 entries to 56. The parts are not added to it.

The counts, recomputed from the planned map by `selectTests`' own reader on a scratch copy:

- 47 entries are added: 27 in existing `files` lists, 6 in the new key and 14 in `direct` entries.
- 5 entries are removed: `delivery-row.mjs`, `ship-change/SKILL.md` and `slow` lose `roadmap-named.test.mjs`, and
  `delivery-train-fixtures.mjs` and `stage-models-fixtures.mjs` swap it for `-readers`.
- List sizes, `files`: `change-loop-fixtures` 21 to 22, `change-loop` 53 to 57, `deliver-check` 65 to 66,
  `delivery-row` 38 to 37, `guard` 65 to 70, `roadmap-loop-fixtures` 8 to 13, `roadmap-loop` 71 to 76, `run-file` 69 to
  73, `ship-change/SKILL.md` 8 to 7; `delivery-train-fixtures` (12), `stage-models-fixtures` (5) and `status-line` (3)
  keep their sizes.
- List sizes, `direct`: `change-loop` 21 to 24, `deliver-check` 16 to 17, `guard` 4 to 6, `roadmap-loop` 10 to 15,
  `run-file` 2 to 4, `status-line` 1 to 2; `delivery-row` stays at 3.

These figures hold at the plan base. A base merge that edits any of these lists moves them, and task 1.11 then re-checks
them against the new pin, not against these figures.

**H-6 The invariant the old pin protects, and its successor.** The old pin is `test-map-named-roadmaps AC-3
roadmap-named.test.mjs sits in the tier its measure alone gives` (`test-suite.test.mjs`, lines 2622 to 2652 with its
constants `ROADMAP_NAMED`, `ROADMAP_NAMED_SECONDS`, `ROADMAP_NAMED_DIRECT_KEYS`; `FAST_FILE_LIMIT` is kept). Its
invariant: the file sits in the tier its measure alone gives. It has five clauses, each with a successor:

1. Old: `slow` holds the file exactly when its measured 172.8 s pass 120 s. New: `slow` holds a part exactly when its
   measured seconds alone (`ROADMAP_NAMED_PARTS`, copied from `proof/parts-alone.txt`) pass 120 s. That is none of
   them.
2. Old: the exact keys whose `files` list the file and that have a `direct` entry are exactly the seven, and a new one
   needs a decision. New: every exact key whose `files` list names a part is a key of `ROADMAP_NAMED_FILES`, which
   holds the decision for that key (problem `<key> lists a part and has no decision`).
3. Old: the `direct` entries naming the file are exactly the seven once it is fast, and none while it is slow. New:
   each key of `ROADMAP_NAMED_WRITTEN_FOR` lists in its `direct` entry exactly the parts written for its script.
4. Old: each listing key selects the file in the direct tier exactly when it is fast. New: each key of
   `ROADMAP_NAMED_WRITTEN_FOR` selects, in the direct tier, exactly its written-for parts among the six; each key of
   `ROADMAP_NAMED_FILES` selects, in the full tier, exactly its listed parts.
5. Old: `test-fixtures.mjs` selects the file through S3 exactly when it is not slow. New: `test-fixtures.mjs` selects
   all six parts through S3 in the full tier.

One part of the old invariant has no successor: the file's listing under `delivery-row.mjs` and `ship-change/SKILL.md`.
No part uses either one under H-5's rule. `delivery-row.mjs` is reached only through `change-loop.mjs`, the "through a
product module" class that fast-suite D-8 leaves out of every hub key; the skill is read by no part. The new tables
hold both keys with an empty list, so a part that later lands in either is a named problem, not a silent link. The
old pin's `moved` toggle, which let one number flip every clause, also has no successor: each part has its own
measured number.

**H-7 The new pin** (in `test-suite.test.mjs`, in place of lines 2622 to 2652). It reuses `realSelection`, `HOOKS`,
`TEST_EXT`, `suiteFiles`, `suiteScript` and `REPO_ROOT` of that file, unchanged. The header comment at lines 2589 to
2592 changes in its second clause only: "roadmap-named.test.mjs sits in the tier its measure alone gives" becomes "the
parts of roadmap-named.test.mjs sit where their measure and their scripts place them (roadmap-named-split)".

Constants:

- `ROADMAP_NAMED_PARTS`: the six stems, each mapped to its seconds from `proof/parts-alone.txt`, with a comment naming
  that file, the load pairs and the core count.
- `FAST_FILE_LIMIT = 120`, kept.
- `ROADMAP_NAMED_FILES`: the 13 keys of the first H-5 table, each mapped to its stems. It includes
  `delivery-row.mjs: []` and `plugins/openspec/skills/ship-change/SKILL.md: []`.
- `ROADMAP_NAMED_WRITTEN_FOR`: the 7 script names of the second H-5 table, each mapped to its stems, with
  `delivery-row.mjs: []`.

One pure helper, `roadmapNamedPlacementProblems(map, { parts, files, writtenFor, limit })`. It returns sorted strings,
one per fault:

- `slow holds <part>, at <s> s, not over <limit> s`, and `slow misses <part>, at <s> s, over <limit> s`;
- `<part> is in no files list`;
- `<key> misses <part>`, and `<key> lists <part>, which it leaves out`;
- `direct <key> misses <part>`, and `direct <key> lists <part>, which is not written for it`;
- `<key> lists a part and has no decision`.

Here `<part>` is the full path. Only the six parts are read in each list; the other tests of a list are not this pin's.

Two tests:

- `roadmap-named-split AC-4 roadmapNamedPlacementProblems names a part in slow, a part in no list, a kept part a key misses, a part a key lists beyond its decision, a direct entry off its decision and a key with no decision`.
  It runs on a synthetic map and synthetic tables (two parts, two keys, one direct entry). It asserts `[]` for the clean
  map, then exactly one problem string for each of the eight forms, each from its own mutation of the clean map.
- `roadmap-named-split AC-3 AC-4 the map places each part of roadmap-named.test.mjs as decided: none slow, each files key the parts that use its script, each direct entry the parts written for it`.
  It runs on the repository's map (`suiteScript.readTestMap(REPO_ROOT)`) and asserts:
  - `roadmapNamedPlacementProblems` gives `[]`;
  - for every narrowed entry (each `files` key of `ROADMAP_NAMED_FILES` that lists fewer than six parts, and every key
    of `ROADMAP_NAMED_WRITTEN_FOR`), each kept part, removed on a copy, gives exactly the one `misses` problem of that
    key and part, and each left-out part, added on a copy, gives exactly the one `leaves out` or `not written for`
    problem of that key and part. These are the kept-entry and dropped-entry sides of AC-4;
  - each key of `ROADMAP_NAMED_WRITTEN_FOR` selects in the direct tier, among the parts, exactly its written-for
    parts, and each key of `ROADMAP_NAMED_FILES` other than the Markdown key selects in the full tier exactly its
    listed parts (`realSelection` with `[key]`);
  - `test-fixtures.mjs` selects all six parts in the full tier;
  - the key `roadmap-named-fixtures.mjs` lists exactly the suite test files whose text holds
    `from './roadmap-named-fixtures.mjs'`.

**H-8 Every test that pins the map, enumerated mechanically, and what each becomes.** Each command was run at the plan
base from the worktree root. Task 1.9 runs them again after task 1.7 and saves the output as `proof/map-pins.txt`.

- G1: `grep -rln "roadmap-named" --include='*.test.mjs' --include='*-fixtures.mjs' plugins scripts` gives
  `guard.test.mjs`, `roadmap-named.test.mjs` and `test-suite.test.mjs`.
- G2: `grep -rn -E "map\.direct|DIRECT_ENTRIES|ROADMAP_NAMED_DIRECT" --include='*.test.mjs' plugins scripts` gives
  `test-suite.test.mjs` only, at lines 2533, 2570, 2577, 2578, 2580, 2582, 2585, 2616 and 2630 to 2648.
- G3: `grep -rln -E "test-map\.json|readTestMap|MAP_FILE" --include='*.test.mjs' plugins scripts` gives 10 files:
  `change-loop-compozy-record`, `git-fake`, `git-seam`, `guard`, `release-note`, `roadmap-board`, `roadmap-named`,
  `test-map-documents`, `test-map-skills` and `test-suite`.
- G4: `grep -rn -E "suiteFiles\([^)]*\)\.length|listed\.length|\.slow\.length|slow\.size|files\.length, [0-9]" --include='*.test.mjs' plugins scripts`
  gives `test-suite.test.mjs` lines 872, 947, 1007 and 1453, and two unrelated `listed.length` uses in
  `change-loop-compozy-record` and `deliver-check-records`.

| Pin (file: test or table) | Found by | What it becomes |
|---|---|---|
| `test-suite`: `test-map-named-roadmaps AC-3 roadmap-named.test.mjs sits in the tier its measure alone gives` | G1, G2 | Removed and replaced by the two tests of H-7 (H-6) |
| `test-suite`: `KEPT_HUB_READERS` (line 1565), read by `test-map-hub-links AC-3 ...` and `AC-4 the map links <hub> to exactly its kept readers` (the loop at line 1621) | G1 | `change-loop.mjs` gains `roadmap-named-command`, `roadmap-named-readers`, `roadmap-named-status`, `roadmap-named-status-conducted` after `roadmap-named` (`-status-runs` left out, H-5); `deliver-check.mjs` gains `roadmap-named-readers`. The comment's last sentence adds "and a file roadmap-named-split split" |
| `test-suite`: `DIRECT_ENTRIES` (line 2533), read by `fast-suite AC-8 the repository's map gives each hook script its direct entry` (line 2572), the coordinator's second pin | G2 | `change-loop.mjs` gains `roadmap-named`, `roadmap-named-command`, `roadmap-named-readers`; `deliver-check.mjs` gains `roadmap-named-readers`; `guard.mjs` gains `roadmap-named`, `roadmap-named-readers`; `roadmap-loop.mjs` gains `roadmap-named`, `roadmap-named-command`, `roadmap-named-status`, `roadmap-named-status-conducted`, `roadmap-named-status-runs`; `run-file.mjs` gains `roadmap-named`, `roadmap-named-readers` (its `roadmap-run-preopens-sessions D-15` comment stays); `status-line.mjs` gains `roadmap-named`; `delivery-row.mjs` unchanged. The new fixtures module needs no entry: the test leaves out `-fixtures.mjs` names. After H-9's merge, the entry `sweep-absence-phrase-test` added stays beside these |
| `test-suite`: `test-map-named-roadmaps AC-1 AC-4 the devkit template selects exactly its four readers ...` (line 2616) | G2 | Unchanged (the template key) |
| `test-suite`: `fast-suite AC-3 a spawned --own-files --direct run ...` and `own-files-deleted-path DP-7 ...` | G2 | Unchanged (synthetic maps) |
| `test-suite`: `fast-suite AC-8 the six hub keys keep their direct tests and leave out the dropped ones` (`HUB_DROPPED`, `HUB_OWN`) | G3 | Unchanged and green: no dropped stem is added, and every hub keeps its own tests |
| `test-suite`: `selective-tests-by-map-2 AC-9 AC-2 T-16 the repository's own map has no problem ...` (`mapProblems`, line 1453 `slow is not empty`) | G3, G4 | Unchanged: the new key and the parts must leave no map problem (M1 to M8), and `slow` keeps 56 entries |
| `test-suite`: `test-map-hub-links AC-1 AC-2 AC-3 AC-4 the repository's map links no slow test to a document ... and has no empty list` | G3 | Unchanged: `delivery-row.mjs` keeps 37 tests and `ship-change/SKILL.md` keeps 7 |
| `test-suite`: `fast-suite AC-8 the repository's map lists the scanners, ...`, `test-map-adr-amendments AC-1 AC-2 AC-3 ...`, `train-head-selection-nits T-2 ...` | G3 | Unchanged (keys this change does not touch) |
| `test-suite`: lines 872, 947 and 1007 (the nested TMPDIR limit from the suite's file count) | G4 | Unchanged: `nestedTmpLimit` gives 11 at 102 suite files and at 107, so the `CONTRIBUTING.md` paragraph (T-5) stays true |
| `guard`: `conductor AC-22 live-check ...` and `split-parts-loose-ends AC-3 fixtures keys ...` (`SPLIT_FIXTURES`), `AC-4 live readers ...` | G1, G3 | Unchanged: `delivery.live` names no part; `SPLIT_FIXTURES` names four other modules (the `split-parts-guard-reach` line derives that list later); its `roadmap-named` hits are `roadmap-named-nits` comments |
| `git-seam`: `git-seam-tests M-1 the map links git-seam.test.mjs from every production script ...` | G3 | Unchanged: `productionScripts` leaves out fixtures modules |
| `test-map-documents`: `test-map-document-keys AC-1 AC-4 AC-5 T-10 ...`; `test-map-skills`: `test-map-skills AC-1 ...` | G3 | Unchanged: no part reads a document under `docs/`, and the skill key keeps 7 tests |
| `git-fake`, `change-loop-compozy-record`, `release-note`, `roadmap-board` | G3 | Unchanged: synthetic maps, comments, or a false hit (`ROADMAP_FILE`) |

**H-9 Order with the sibling, and the base merge.** `sweep-absence-phrase-test` adds one file name to the same
`DIRECT_ENTRIES` pin of `fast-suite AC-8` and boards before this change. This change commits its own `DIRECT_ENTRIES`
edits in task 1.7. Once that sibling's pull request has landed on `main`, it merges `origin/main` (task 1.11), and that
merge comes before the whole-suite runs and before the evidence gate. If the join conflicts in `DIRECT_ENTRIES` (or in
`scripts/test-map.json`), it is resolved by keeping both sides: the sibling's entry and this change's parts. This joins
two rules into one table, so the merge commit re-runs task 1.8's pins (`fast-suite AC-8` green with both entries)
before the next step. If the merge brings edits to `roadmap-named.test.mjs`'s old path, its sections move to their part
(H-2), and tasks 1.3 to 1.5 run again on the merged base, as the base-renames rule asks. If it moves a list size that
H-5 states, the new pin decides and `proof/` records the new figures. `proposal.md` and this file are not edited for
it.

**H-10 Measuring, the names and the moved lines.**

- Each part alone is measured with `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/<part>.test.mjs > /var/tmp/rns/<part>.log 2>&1`,
  with `uptime` before and after it and the core count from `sysctl -n hw.ncpu`, one part at a time.
- A part above 90 s alone is cut again inside this change, at a heading or a new subheading between two tests. The new
  part, its map entries and the H-7 tables follow, and tasks 1.3 to 1.5 run again; it is never left as a follow-up.
- The names of a run are `grep -E '^✔ ' <log> | sed -E 's/ \([0-9.]+ms\)$//' | LC_ALL=C sort`. Before:
  `proof/names-before.txt`, from task 1.1's base log. After: `proof/names-after.txt`, from the six logs of task 1.4,
  concatenated, then sorted the same way. `proof/same-test-names.txt` holds the two commands, the line `before: <n>
  names`, the line `after: <n> names`, the output of `cmp proof/names-before.txt proof/names-after.txt` (none) and its
  exit line (`exit 0`).
- The moved-lines check is a scratch script in `/var/tmp/rns/`, outside the repository; only its output is saved, as
  `proof/moved-lines.txt`. It compares the non-blank lines of the base file (`git show d38f61f0:plugins/openspec/hooks/roadmap-named.test.mjs`)
  from line 27 on with the parts in H-2 order and the fixtures module. Every base line must appear exactly once, in
  order within its part. A shared helper's lines may gain an `export ` prefix, and `Suite: roadmap-named.` may read
  `Suite: <part stem>.`. Every line of the new files that is not a base line must be a header comment, an import line,
  `fakeGitFile();`, or one of the two H-2 heading lines. The file ends with `problems: 0` and the counts of base lines,
  matched lines and new lines.

**H-11 The files this change edits or creates**, with what each touches. All are in `plugins/openspec/hooks/` unless
shown.

- `roadmap-named.test.mjs` (edited): header lines 1 to 3; the import block; its tests are unchanged (the 114 of base
  lines 28 to 531, names from `D-1 isRoadmapName accepts ${name}` to the D-3 status-line tests); the shared helpers
  `ROUND_ONE`, `listing`, `marker`, `alphaFile`, `writeRunAt` and `twoRoadmaps` leave it for the fixtures module;
  everything from line 532 on leaves it for the five new parts.
- `roadmap-named-command.test.mjs` (new): base lines 532 to 1178 without the shared helpers; its local helpers (H-3);
  128 tests, from the `D-4 parseRoadmapArgs ...` loop to the D-10 lock tests.
- `roadmap-named-status.test.mjs` (new): base lines 1179 to 1251; tests `AC-14 status with no named roadmap file ...`,
  the five `AC-7 ...` tests, and `round-29 AC-4 status lists a named roadmap's open change ...` and
  `round-29 AC-4 status names the roadmap in Brazilian Portuguese ...`.
- `roadmap-named-status-runs.test.mjs` (new): its heading line and base lines 1252 to 1324; the seven
  `round-29 AC-4 ...` tests from `a change declared blocked in the alpha run file ...` to
  `a change no roadmap lists stays outside, and status --json keeps its four fields and adds state`.
- `roadmap-named-status-conducted.test.mjs` (new): its heading line and base lines 1325 to 1363; the tests
  `conductor AC-7 board: ...` (three) and `conductor AC-10 board: ...`.
- `roadmap-named-readers.test.mjs` (new): base lines 1364 to 1566; the `AC-12 ...` tests (11), the
  `roadmap-named-nits AC-1 N1 ...` to `AC-2 R2 ...` tests, and
  `change-state-other-machine stateEntries with ids ...`.
- `roadmap-named-fixtures.mjs` (new): the 15 exported helpers of H-3 and its import block; no test.
- `scripts/test-map.json` (edited): `slow`; the `files` lists of the 12 keys of H-5; the new key
  `plugins/openspec/hooks/roadmap-named-fixtures.mjs`; the `direct` entries of `change-loop.mjs`, `deliver-check.mjs`,
  `guard.mjs`, `roadmap-loop.mjs`, `run-file.mjs` and `status-line.mjs`. No message key or other key changes.
- `test-suite.test.mjs` (edited): tables `KEPT_HUB_READERS` (`change-loop.mjs`, `deliver-check.mjs` and the comment
  above it) and `DIRECT_ENTRIES` (six entries); the header comment at lines 2589 to 2592; the constants
  `ROADMAP_NAMED`, `ROADMAP_NAMED_SECONDS` and `ROADMAP_NAMED_DIRECT_KEYS` are removed and `FAST_FILE_LIMIT` is kept;
  new constants `ROADMAP_NAMED_PARTS`, `ROADMAP_NAMED_FILES` and `ROADMAP_NAMED_WRITTEN_FOR`; new function
  `roadmapNamedPlacementProblems`; test `test-map-named-roadmaps AC-3 roadmap-named.test.mjs sits in the tier its
  measure alone gives` removed; the two `roadmap-named-split` tests of H-7 added. No message key: the problem strings
  are the test's own.
- `openspec/changes/roadmap-named-split/proof/` (new files): `base-alone.txt`, `names-before.txt`, `moved-lines.txt`,
  `parts-alone.txt`, `names-after.txt`, `same-test-names.txt`, `red-pin.txt`, `green-pin.txt`, `map-pins.txt`,
  `whole-suite-default-env.txt`, `whole-suite-session-env.txt`, `gate-own-files.txt` and `gate-check.txt`.

**H-12 What the gate selects.** `scripts/test-suite.mjs` has no dry run. The selection was derived from its own
`selectTests` and `sharedUses` on a scratch copy of the planned map (H-5), with no test run. The own files are the
seven test files of H-11, `roadmap-named-fixtures.mjs`, `scripts/test-map.json`, `test-suite.test.mjs` and the change's
`openspec/` files (S5, none). In both tiers this selects the same 13 files:

- the six parts (S1, and the fixtures key through S4);
- the six scanners `git-seam`, `guard`, `test-map-documents`, `test-suite`, `test-tmp` and `unnumbered-adr-citations`
  (S8, from the test files and the fixtures module);
- `test-map-skills`, through the key `scripts/test-map.json`.

No own file has a `direct` entry of its own, so `--direct` would select nothing less. This change therefore has one
phase and one selective gate, `--own-files`, after the base merge. That run takes about 3 to 5 minutes: a run cannot
end before its largest file, `test-suite.test.mjs`, which has been measured at 75 to 97 s in recent proofs.

## 1. The split, the map, the pin and the proofs (phase 1)

- [x] 1.1 Run by the session: on the base (before any edit), run `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/roadmap-named.test.mjs` alone (H-10), with `uptime` before and after and the core count; save the extracted lines as `proof/base-alone.txt` and the names as `proof/names-before.txt`; check: the `suite:` line reads `284 tests, 284 pass, 0 fail` and `wc -l < proof/names-before.txt` prints `284` (AC-1, AC-2 reference).
- [x] 1.2 Cut `plugins/openspec/hooks/roadmap-named.test.mjs` into the six parts of H-2, and move the 15 shared helpers to `plugins/openspec/hooks/roadmap-named-fixtures.mjs` (H-3), with the headers, imports, heading lines and `Suite:` rewrites of H-2; edit no other file; check: `node --check` exits 0 on each of the seven files, and `git status --short` shows exactly the kept file modified and the six new files untracked (AC-1).
- [x] 1.3 Run by the session: the moved-lines check of H-10; save `proof/moved-lines.txt`; check: the file ends with `problems: 0` (AC-1).
- [x] 1.4 Run by the session: each of the six parts alone (H-10), one at a time, each starting at a load below the core count; save one block per part in `proof/parts-alone.txt` (the command, `uptime` before and after, the core count, the `pass <s>s` line, the `suite:` line, the exit line); check: each part's seconds are under 120 and each `suite:` line has `0 fail`; a part above 90 s takes H-10's re-cut before task 1.5 (AC-2).
- [x] 1.5 Run by the session: from the six logs of task 1.4, write `proof/names-after.txt` and `proof/same-test-names.txt` (H-10); check: `cmp proof/names-before.txt proof/names-after.txt` exits 0 and both counts read 284 (AC-1).
- [x] 1.6 In `plugins/openspec/hooks/test-suite.test.mjs`, remove the old pin and its three constants, and add the constants, the helper and the two tests of H-7, with `ROADMAP_NAMED_PARTS` holding the seconds of `proof/parts-alone.txt`; change the header comment as H-7 says; leave `scripts/test-map.json`, `KEPT_HUB_READERS` and `DIRECT_ENTRIES` as they are; then, run by the session, `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^roadmap-named-split" plugins/openspec/hooks/test-suite.test.mjs`, saved as `proof/red-pin.txt`; check: the run exits 1, the helper test passes, and the real-map test fails naming `slow holds plugins/openspec/hooks/roadmap-named.test.mjs` and `plugins/openspec/hooks/roadmap-named-command.test.mjs is in no files list` (AC-4).
- [x] 1.7 Edit `scripts/test-map.json` as H-5 says, and in `plugins/openspec/hooks/test-suite.test.mjs` edit `KEPT_HUB_READERS` and `DIRECT_ENTRIES` as H-8 says; check: `node -e 'JSON.parse(require("fs").readFileSync("scripts/test-map.json","utf8"))'` exits 0, and `git diff -- scripts/test-map.json` adds and removes only lines that name `roadmap-named` (the parts, the fixtures key) or carry a comma moved by them (AC-3, AC-4).
- [x] 1.8 Run by the session: `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^(roadmap-named-split|test-map-hub-links|fast-suite AC-8|selective-tests-by-map-2 AC-9)" plugins/openspec/hooks/test-suite.test.mjs`, saved as `proof/green-pin.txt`; check: exit 0, `0 fail`, and the two `roadmap-named-split` tests are among the `✔` lines (AC-3, AC-4).
- [x] 1.9 Run by the session: the four greps G1 to G4 of H-8, then `grep -c "test-map-named-roadmaps AC-3" plugins/openspec/hooks/test-suite.test.mjs` and `grep -rn "slow file of scripts/test-map.json" plugins/openspec/hooks/roadmap-named*.test.mjs`, all saved as `proof/map-pins.txt`; check: G1 also lists the five new parts and `roadmap-named-fixtures.mjs`, as expected; every other hit is a row of H-8's table; the `grep -c` prints `0`; and the last grep prints nothing (AC-4).
- [x] 1.10 Conductor: after task 1.11, run the two whole-suite runs of `CONTRIBUTING.md:70` (a fixtures module is added), one after the other, each under `/var/tmp/devkit-suite/whole-suite.lock` taken with this change's id and removed only if still held, at a load under the core count. One runs `node scripts/test-suite.mjs` with no `TMPDIR` override, in the machine's default environment; one runs it from a Claude Code session with its own `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` settings left set. Save them as `proof/whole-suite-default-env.txt` and `proof/whole-suite-session-env.txt` (`uptime` before and after, any `run root:` line, the `suite:` line, the exit line); check: each `suite:` line has `0 fail` and each exit line reads `exit 0`.
- [x] 1.11 Conductor: once `sweep-absence-phrase-test` has landed on `main`, merge `origin/main` into this branch (H-9), keeping both sides of any `DIRECT_ENTRIES` or `scripts/test-map.json` conflict, and re-run task 1.8's command into `proof/green-pin.txt` (and tasks 1.3 to 1.5 if the merge touched the old file's sections); check: `git rev-list --count HEAD..origin/main` prints `0`, `git log origin/main --oneline --grep=sweep-absence-phrase-test` prints at least one line, and the re-run exits 0.
- [x] 1.12 Gate: `node scripts/test-suite.mjs --own-files` green, run by the session under its slot after task 1.11, as `env TMPDIR=/var/tmp/d ... --concurrency=3`; its `selected` lines (the 13 files of H-12) and its `suite:` line are saved as `openspec/changes/roadmap-named-split/proof/gate-own-files.txt` and form its own `pass` row in `evidence.md`, which is made again after every base merge that stales the evidence; covers AC-3 and AC-4.
- [x] 1.13 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 after task 1.11; its output and exit line are saved as `openspec/changes/roadmap-named-split/proof/gate-check.txt` and form its own `pass` row in `evidence.md`; covers AC-1 to AC-4.

## Workflow follow-up

- The product files of tasks 1.2 to 1.7 go into one commit, together with `scripts/test-map.json`. The proof files go
  into an evidence-only commit before the first review round.
- The order is H-9's: `sweep-absence-phrase-test` boards first, and this change merges `origin/main` after it lands,
  before tasks 1.10, 1.12 and 1.13. A later base merge that brings this change's own files stales the evidence; it then
  redoes tasks 1.12 and 1.13, and task 1.4 if a part's tests moved.
- The siblings `split-parts-guard-reach`, `plan-short-tmpdir` and `run-gate-saves-output` wait behind this change on
  `scripts/test-suite.mjs`. This change does not edit that file.
- Retro candidate, not this change's work: `plugins/openspec/skills/ship-change/SKILL.md`'s map key does not list
  `guard.test.mjs`, which reads the skill (line 2670), so an edit of the skill does not select it (H-5).
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number. The train runs the
  whole suite on real git at the merge.
