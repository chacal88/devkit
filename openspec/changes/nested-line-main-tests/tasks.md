<!-- devkit-stage tasks result=passed attempt=1 commit=14c3469df4ebb7a159ec9963a92bdd3b4d697826 -->
# Tasks

Change: `nested-line-main-tests` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Plan base: `14c3469d` on `main` `9d6ed0cc`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5).

Work only in this change's worktree, on its branch. The one file edited outside
`openspec/changes/nested-line-main-tests/` is `plugins/openspec/hooks/test-suite.test.mjs`.
`scripts/test-suite.mjs` is edited only for the mutation runs below, each edit undone by a second edit
(never `git checkout`, `git restore` or `git stash`) before the next step, and its diff is empty at
every gate (AC-5). No test file is added or moved, so `scripts/test-map.json` is not edited: the file is
already in the map's `files` lists of `scripts/test-suite.mjs`, `scripts/test-suite-ran.mjs` and
`scripts/test-suite-failed.mjs`, and in `scanners`. No task bumps a version, edits a `CHANGELOG.md` line
or a CI pin, or writes an ADR: `release.md` carries the release (`packs: []`). `CLAUDE.md` and
`CONTRIBUTING.md` are never edited.

The mutation runs use `node --test --test-name-pattern="<pattern>" plugins/openspec/hooks/test-suite.test.mjs`,
one file only, never the whole suite, and none starts while `/var/tmp/devkit-suite/whole-suite.lock`
exists unless the coordinator says so. Gates run with `TMPDIR=/var/tmp/ds` in the environment
(`CONTRIBUTING.md` line 62: 12 bytes or fewer for the nested run roots), as a background command of the
tool, never with a shell `&`. Proof files live under `openspec/changes/nested-line-main-tests/proof/`,
each run headed `# <command> at <git rev-parse HEAD> (mutation <id>: <the edit>)` or `(no mutation)` and
ended `# exit <code>`, holding only the extracted lines (the `ok` / `not ok` lines of the selected tests
and, for a red run, the failing assertion's message, expected and actual), with the home folder written
as `~`. End every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3 |
| AC-2 | 2.1, 2.3, 2.4 |
| AC-3 | 2.2, 2.3, 2.4 |
| AC-4 | 3.1, 3.2, 3.3, 3.4, 3.5 |
| AC-5 | 1.2, 2.3, 3.3, 1.3, 2.4, 3.4, 3.5 |

## The how

**H-1 What `main()` does today (read, not changed).** `scripts/test-suite.mjs` line 862 sets `chosen`
(the `--own-files` selection's files, else the named files, else every suite file); line 870 makes the run
root with `makeRunRoot({ tmp: tmpdir(), short, limit: runRootLimit(files.length) })` (under the real
`TMPDIR` when it fits, else under the real `/tmp`); line 871 calls
`nestedRunRootLine({ runRoot: made.runRoot, chosen, fileCount: files.length })`, printed at line 880.
`nestedRunRootLine` (line 517) measures `dirname(runRoot)` against `nestedTmpLimit(fileCount)`, which is
`runRootLimit(1) - NESTED_RUN_ROOT_BYTES - placeBytes(fileCount) - RUN_ROOT_NAME_BYTES`: 71 - 36 - 3 - 20
= 12 up to 100 files, 71 - 36 - 4 - 20 = 11 from 101 files. So a wrong `fileCount` changes the line only
when it moves the count across 100: a test pins the count by a tree of 101 suite files whose selection
holds one file (`files.length` 101, `chosen.length` 1). Such a tree is cheap: 101 small probe files and
one git commit, and only the selected file runs. In a whole run `chosen` is `files`, so a swap of
`files.length` for `chosen.length` cannot show there; T-4 catches a count that crosses 100, and the new
AC-2 test catches the swap.

**H-2 T-1 (`suite-tmpdir-nested-root AC-1 T-1`, line 855), AC-1.** The last `assert.equal` (lines
860-863, `nestedTmpLimit(1) + RUN_ROOT_NAME_BYTES + placeBytes(1) + NESTED_RUN_ROOT_BYTES ===
runRootLimit(1)`, an identity of the formula) is removed. Two assertions come first in the body, each with
a message: `assert.equal(suiteScript.NESTED_RUN_ROOT_BYTES, 36, 'a nested run adds 36 bytes: /devkit-b-XXXXXX and /devkit-suite-XXXXXX')`
and `assert.equal(suiteScript.runRootLimit(1), 71, 'the run root of one file takes at most 71 bytes')`;
the `NESTED_BASE_BYTES` assertion and the three `nestedTmpLimit` literals (12, 12, 11) follow unchanged.
The comment above the test keeps its form and reads: Invariant: the nested numbers are the literals 36, 71
and 12 (11 from 101 files), and the nested base is the folder `start()` of this file gives. Layer:
`scripts/test-suite.mjs#nestedTmpLimit`, `#runRootLimit` and their constants. Suite: test-suite.test.mjs.
The test name does not change.

**H-3 Two new tests (AC-2, AC-3),** inserted right after T-4 (after line 919) and before T-5, in the
`suite-tmpdir-nested-root` section. They use only helpers declared above line 898 (`HOOKS`, `TEST_EXT`,
`probe`, `gitIn`, `tree`, `commitOnBranch`, `runParent`, `runRootLines`, `run`, `startLines`, `either`,
`exactTmp`) and their own local constants, never the `E_*`, `eMap`, `eFiles` or `selectedLines` of the
`selective-tests-by-map-2` section, which are `const` declarations further down the module. Each has its
comment `// Invariant: ... Layer: scripts/test-suite.mjs#main. Suite: test-suite.test.mjs.` and a
`try { ... } finally { cleanup(); }` around the `exactTmp` folder. Local names: `NEST`, the literal
`'plugins/openspec/hooks/test-suite.test.mjs'` (not `NESTING_FILES`); `A`, the template
``${HOOKS}/a${TEST_EXT}``; `NEST_MOD`, ``${HOOKS}/nest.mjs``; `A_MOD`, ``${HOOKS}/mod-a.mjs``;
`FILL_MOD`, ``${HOOKS}/fill.mjs``; `CHECK`, ``${HOOKS}/deliver-check.mjs``.

- `nested-line-main-tests AC-2 T-1 --own-files over 101 files prints the whole line once when the own file selects the nesting file, and none when it selects another`.
  Invariant: in the `--own-files` branch `main()` passes the selected files as `chosen` and the suite's
  file count as `fileCount`. Tree: `NEST` and `A` and 99 fillers `${HOOKS}/f<NN>${TEST_EXT}` (`NN` from
  `00` to `98`), each `probe()`; `NEST_MOD`, `A_MOD`, `FILL_MOD` each `export const x = 1;\n`; and
  `scripts/test-map.json` as `JSON.stringify({ slow: [], shared: {}, files: { [NEST_MOD]: [NEST],
  [A_MOD]: [A], [FILL_MOD]: <the 99 fillers>, [CHECK]: [A] } })` (every test file linked, every non-test
  file under the suite folder covered, the `deliver-check.mjs` link of `tree()` included). Base: `{
  folder: base, cleanup } = exactTmp(30)`, `real = realpathSync(base)`. Preconditions, each with a message:
  `suiteScript.suiteFiles(root).length === 101`; `Buffer.byteLength(real) > 12`; `runParent(base, 101) ===
  real` (the run root stays under the base: `exactTmp(30)` gives 30 bytes, or up to about 43 when it falls
  back under the short folder, within the 50 a 101-file run root allows). Run 1: `commitOnBranch(root, {
  [NEST_MOD]: 'export const x = 2;\n' })`, `run(root, ['--own-files'], { base })`: exit 0; the stdout lines
  starting `selected ` are exactly `selected ${NEST} by ${NEST_MOD}`; `startLines(out)` is `[NEST]`; the
  lines starting `nested run root: ` are exactly one, equal to
  `nested run root: TMPDIR ${real} takes ${Buffer.byteLength(real)} bytes, over 11, so the run roots plugins/openspec/hooks/test-suite.test.mjs makes inside its TMPDIR would put Unix socket paths over 103 bytes; shorten TMPDIR to 11 bytes or fewer`
  (11 and 103 as literals); `runRootLines(out)` is `[]`; `readdirSync(base)` is `[]`. Run 2:
  `gitIn(root, 'switch', '-q', '-c', 'feature-2', 'main')`, `commitOnBranch(root, { [A_MOD]: 'export const
  x = 2;\n' })`, `run(root, ['--own-files'], { base })`: exit 0; the `selected ` lines are exactly
  `selected ${A} by ${A_MOD}`; `startLines(out)` is `[A]`; no line starts `nested run root: `.
- `nested-line-main-tests AC-3 T-2 a TMPDIR too long for the run root puts it under the short folder and prints no nested line`.
  Invariant: `main()` measures the folder of the run root it made, not the `TMPDIR` it was given. Tree:
  `{ [NEST]: probe(), [A]: probe() }`. Base: `{ folder: base, cleanup } = exactTmp(60)` (60 + 20 is over
  71, so the run root cannot fit; `exactTmp` names a folder of a stated size, as `CONTRIBUTING.md` line 62
  asks, instead of a nested `tmpFolder`), `short = realpathSync('/tmp')`. Preconditions, each with a
  message: `Buffer.byteLength(realpathSync(base)) === 60`; `runParent(base, 2) === short`;
  `Buffer.byteLength(short) <= 12` (the message says the test needs the real `/tmp` within the nested
  limit, as `/tmp` and `/private/tmp` are). Run: `run(root, [], { base })`: exit 0;
  `runRootLines(out)` is one line starting `run root: ${short}/devkit-suite-`; no line starts `nested run
  root: `; `startLines(out).sort()` is `[A, NEST].sort()`; `readdirSync(base)` is `[]`.

**H-4 T-4 (`suite-tmpdir-nested-root AC-2 T-4`, line 898), AC-4.** Line 909's prefix check
(`lines[0].startsWith(...)`) becomes an `assert.equal(lines[0], <expected>, lines[0])` whose expected
value is the template
`nested run root: TMPDIR ${real} takes ${Buffer.byteLength(real)} bytes, over 12, so the run roots plugins/openspec/hooks/test-suite.test.mjs makes inside its TMPDIR would put Unix socket paths over 103 bytes; shorten TMPDIR to 12 bytes or fewer`,
with 12 and 103 as literals (the tree holds 2 suite files). The bytes are read from the real
path of the base the test made, the one input whose size `exactTmp(30)` does not fix on every machine (its
short-folder fallback is longer than 30). The comment above T-4 adds: the whole line, its bytes and the
maximum for the tree's 2 files. Nothing else in T-4 changes; the name does not change.

**H-5 The greps behind "no other test changes".** At the plan base: the test names of T-1 and T-4 are
named outside this file only in the archived `suite-tmpdir-nested-root` (its `tasks.md`, its review) and
`openspec/trains/86.md`, records that are not read by a test; the line's text is pinned only by T-3 (on
the helper) and T-4; no synthetic tree of another test file holds `test-suite.test.mjs`; no message, key or
doc string changes. Task 1.1 runs the greps again on the working tree.

Mutation table (each edit is one change to `scripts/test-suite.mjs`, undone by the reverse edit):

| Id | Edit | Run (pattern) | Expected |
|---|---|---|---|
| M1 | line 502, `NESTED_BASE_BYTES = 16` to `17` | `^suite-tmpdir-nested-root AC-1 T-1 ` | red, the first failure names 36 |
| M2 | line 484, `runRootLimit` returns its expression `+ 1` | `^suite-tmpdir-nested-root AC-1 T-1 ` | red, the first failure names 71 |
| M3 | line 871, `chosen` to `chosen: files` | `^nested-line-main-tests AC-[23] ` | AC-2 T-1 red (run 2 prints a line) |
| M4 | line 871, `chosen` to `chosen: []` | `^nested-line-main-tests AC-[23] ` | AC-2 T-1 red (run 1 prints none) |
| M5 | line 871, `fileCount: files.length` to `fileCount: chosen.length` | `^nested-line-main-tests AC-[23] ` | AC-2 T-1 red (the line reads 12, not 11) |
| M6 | line 871, `runRoot: made.runRoot` to `runRoot: join(tmpdir(), 'devkit-suite-x')` | `^nested-line-main-tests AC-[23] ` | AC-3 T-2 red (a line names the 60-byte TMPDIR) |
| M7 | line 871, `fileCount: files.length` to `fileCount: files.length + 100` | `^suite-tmpdir-nested-root AC-2 T-4 ` | green on the T-4 of the base, red on the T-4 of H-4 (the line reads 11) |

Test table (one row per variant of each criterion):

| AC | Variant | Proof |
|---|---|---|
| AC-1 | 36 pinned by a literal | T-1 of H-2, red under M1 |
| AC-1 | 71 pinned by a literal, no formula restated | T-1 of H-2, red under M2 |
| AC-1 | limit 12 (and 11 from 101 files) pinned | T-1 of H-2 (the three `nestedTmpLimit` literals, unchanged) |
| AC-2 | `--own-files`, nesting file selected, line once | AC-2 T-1 run 1, green with no mutation |
| AC-2 | red under a different `chosen` (more files) | AC-2 T-1 run 2, red under M3 |
| AC-2 | red under a different `chosen` (fewer files) | AC-2 T-1 run 1, red under M4 |
| AC-2 | red under a different file count | AC-2 T-1 run 1, red under M5 |
| AC-3 | fallback: run root under the short folder, no line | AC-3 T-2, green with no mutation |
| AC-3 | red when the TMPDIR is measured instead of the run root's folder | AC-3 T-2, red under M6 |
| AC-4 | the whole line, bytes and limit for 2 files | T-4 of H-4, green with no mutation |
| AC-4 | red when the file count passed changes | T-4 of H-4, red under M7 (and green under M7 before the edit) |
| AC-5 | the script's diff is empty | `git diff --exit-code origin/main -- scripts/test-suite.mjs` exits 0, in 1.2, 2.3, 3.3 and before each gate |

Estimate: 1 / 2 / 3.5 hours (optimistic / likely / pessimistic), the gates' runs included.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| T-1 literals and M1, M2 | 0.25 | Testing | LOW |
| AC-2 T-1 and AC-3 T-2, M3 to M6 | 1 | Testing | MEDIUM |
| T-4 whole line and M7 | 0.25 | Testing | LOW |
| Gates | 0.5 | Testing | LOW |

Risks: a mutation left in `scripts/test-suite.mjs` reaches a gate (LOW x HIGH; mitigation: each mutation
task ends with `git diff --exit-code origin/main -- scripts/test-suite.mjs` and the gates repeat it); the
101-file tree slows the file (LOW x LOW; mitigation: only one file runs per run, the tree is written once);
a machine whose real `/tmp` is over 12 bytes (LOW x MEDIUM; mitigation: AC-3 T-2's precondition fails
with a message naming the need, never a silent pass). Assumptions: the selection lines and the line's
text are those of `scripts/test-suite.mjs` at `14c3469d` (lines 517-523, 805-810, 862-881); the `--own-files`
mode in a synthetic tree runs as T-17 of `selective-tests-by-map-2` (line 1699) shows.

## 1. T-1 pins the nested numbers by literals

- [x] 1.1 The greps of H-5 on the working tree: `grep -rn "T-1 the nested need\|T-4 end to end" --include=*.mjs --include=*.md .`
  and `grep -rn "test-suite\${TEST_EXT}\|hooks/test-suite.test.mjs'" plugins/openspec/hooks/*.mjs`, saved
  with their commands in `proof/greps.txt`. Check: every hit is one H-5 names or lies in this change's own folder; another hit stops
  the phase and goes back to the planner.
- [x] 1.2 The T-1 edit of H-2 in `plugins/openspec/hooks/test-suite.test.mjs` (AC-1), then the M1 and M2
  runs of the mutation table, each undone before the next, then one run with no mutation, all saved in
  `proof/phase-1-mutations.txt` (AC-5). Check: M1 and M2 runs exit 1 with T-1 the one failing test, the
  failing assertion naming 36 (M1) and 71 (M2); the run with no mutation exits 0; `git diff --exit-code
  origin/main -- scripts/test-suite.mjs` exits 0 at the end.
- [x] 1.3 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-1, AC-5); its `selected` lines and `suite:` line are its own `pass` row in `evidence.md`.

## 2. main()-level tests of the --own-files branch and the fallback

- [x] 2.1 The test `nested-line-main-tests AC-2 T-1` of H-3 in `plugins/openspec/hooks/test-suite.test.mjs`
  (AC-2). Check: `node --test --test-name-pattern="^nested-line-main-tests AC-2 " plugins/openspec/hooks/test-suite.test.mjs`
  exits 0 with that one test passing.
- [x] 2.2 The test `nested-line-main-tests AC-3 T-2` of H-3 in `plugins/openspec/hooks/test-suite.test.mjs`
  (AC-3). Check: `node --test --test-name-pattern="^nested-line-main-tests AC-3 " plugins/openspec/hooks/test-suite.test.mjs`
  exits 0 with that one test passing.
- [x] 2.3 The M3, M4, M5 and M6 runs of the mutation table, each undone before the next, then one run
  with no mutation, all with the pattern `^nested-line-main-tests AC-[23] ` and saved in
  `proof/phase-2-mutations.txt` (AC-2, AC-3, AC-5). Check: M3, M4 and M5 runs exit 1 with AC-2 T-1 failing
  (M3 on run 2's no-line assertion, M4 on run 1's one-line assertion, M5 on the line's `over 11`); the M6
  run exits 1 with AC-3 T-2 failing on its no-line assertion; the run with no mutation exits 0 with both
  passing; `git diff --exit-code origin/main -- scripts/test-suite.mjs` exits 0 at the end.
- [x] 2.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-2, AC-3, AC-5); its `selected` lines and `suite:` line are its own `pass` row in `evidence.md`.

## 3. T-4 asserts the whole line

- [ ] 3.1 Before the T-4 edit: the M7 run on the T-4 of the base, undone after, saved as the first run of
  `proof/phase-3-mutations.txt` (AC-4). Check: the run exits 0 (the prefix check misses a changed count,
  the review's finding).
- [ ] 3.2 The T-4 edit of H-4 in `plugins/openspec/hooks/test-suite.test.mjs` (AC-4). Check: `node --test
  --test-name-pattern="^suite-tmpdir-nested-root AC-2 T-4 " plugins/openspec/hooks/test-suite.test.mjs`
  exits 0.
- [ ] 3.3 The M7 run on the T-4 of H-4, undone after, then one run with no mutation, appended to
  `proof/phase-3-mutations.txt` (AC-4, AC-5). Check: the M7 run exits 1 with T-4 failing on the whole-line
  assertion (the actual line reads `over 11`); the run with no mutation exits 0; `git diff --exit-code
  origin/main -- scripts/test-suite.mjs` exits 0.
- [ ] 3.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-4, AC-5); its `selected` lines and `suite:` line are its own `pass` row in `evidence.md`.
- [ ] 3.5 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1, AC-2, AC-3, AC-4, AC-5), the evidence gate, after the last merge of the base; its `selected` lines and `suite:` line are its own `pass` row in `evidence.md`.

## Workflow follow-up

- Before the plan approval the conductor merges `origin/main` if it moved; a merge that touches
  `scripts/test-suite.mjs` or `plugins/openspec/hooks/test-suite.test.mjs` moves the line numbers of H-1 to
  H-4 and the mutation table, and redoes the mutation runs on the merged head.
- The pr-verifier writes `evidence.md`: AC-1 from 1.2, AC-2 and AC-3 from 2.3, AC-4 from 3.1 and 3.3, AC-5
  from the `git diff` checks, and each gate as its own `pass` row with its `selected` and `suite:` lines.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
