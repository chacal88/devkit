<!-- devkit-stage tasks result=passed attempt=1 commit=fd1126fcb5a2c22725fe63f56e2af2e0507c144d -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `fixtures-test-map-importers` · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md), [proposal.md](proposal.md), [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5). Plan base: `fd1126fc` on `main`
`fdc8897b` (train 124).

After the owner's plan approval, the plan files (`proposal.md`, `tasks.md`, `release.md`,
`.openspec.yaml`) are not edited but for ticks. Each task's box is ticked in this `tasks.md` when the
task is done, and the loop reads the ticks here. A tick does not make the approval stale; any other
edit of a plan file does (ADR 0052 decision 3).

Work only in this change's worktree, on its branch. Outside
`openspec/changes/fixtures-test-map-importers/` the only files edited are `scripts/test-map.json`
(H-1) and `plugins/openspec/hooks/guard.test.mjs` (H-2, H-3). `scripts/test-suite.mjs`, every
fixtures module, every other test file, `openspec/config.yaml`, `CLAUDE.md` and the ADRs are never
edited. No test file is added or moved. No task bumps a version, edits a `CHANGELOG.md` line or a CI
pin, or writes an ADR: `release.md` carries the release (`packs: []`).

Test runs. The tdd-implementer runs no test file: every task whose check runs a test file (1.3, 1.5,
1.8) is the conducting session's (`Conductor:`), and the implementer's brief leaves it out. The
selection command of 1.1 and 1.4 runs no test file. Every suite run:

- is `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 ...`, after `mkdir -p /var/tmp/d`;
- runs as a background command of the tool, never with a shell `&` and never as a bare `node --test`;
- runs on the fake git (no `DEVKIT_SUITE_GIT`);
- checks before the run that `/var/tmp/devkit-suite/whole-suite.lock` does not exist, and waits while
  it does; it checks again after the run, and runs the step again once the lock is gone if the lock
  appeared meanwhile;
- for a touched test file run alone (1.3, 1.5), starts only while the Mac's 1-minute load
  (`sysctl -n vm.loadavg`, first number) is under 12;
- for the `--own-files` gate (1.8), starts only after the session has told the coordinator
  `WAITING SLOT` and the coordinator has granted the slot (1.7).

The gate commands are written without the prefix. The `evidence.md` row keeps each command as written
and names the prefix (`env TMPDIR=/var/tmp/d`, `--concurrency=3`) in its result column. Proof files go
under `openspec/changes/fixtures-test-map-importers/proof/`. Each one keeps the command,
`git rev-parse HEAD` and the extracted lines only: the `selected` lines, the `suite:` line, the
failing test names with their assertion lines, and the exit line. No raw log goes there. Before any
commit, `grep -rnF "$HOME" openspec/changes/fixtures-test-map-importers/proof/` prints nothing.
Scratch output lives in the session's scratchpad, never in the tree. End every task with
`git status --short`.

## The how

**H-1 The map entries** (`scripts/test-map.json`, `files`). Each line below is added to the list of
its key in byte order (every list of the map is sorted, and the file is `JSON.stringify(map, null, 2)`
plus a line break), all under `plugins/openspec/hooks/`:

| Key | Added |
|---|---|
| `change-loop-fixtures.mjs` | `change-state-listing.test.mjs`, `compozy-driver.test.mjs`, `git-seam.test.mjs` |
| `deliver-check-archive-fixtures.mjs` | `refused-commit.test.mjs` |
| `deliver-check-fixtures.mjs` | `change-loop-post-merge.test.mjs`, `refused-commit.test.mjs`, `train-head-gate.test.mjs` |
| `delivery-models-fixtures.mjs` | `refused-commit.test.mjs`, `train-head-gate.test.mjs` |
| `delivery-train-fixtures.mjs` | `train-head.test.mjs` |
| `roadmap-loop-fixtures.mjs` | `guard.test.mjs`, `roadmap-board.test.mjs`, `roadmap-loop-conductor.test.mjs`, `roadmap-loop-sessions.test.mjs`, `roadmap-overlaps.test.mjs` |
| `stage-models-fixtures.mjs` | `roadmap-loop-upfront-board.test.mjs` |
| `scripts/test-suite.mjs` (the key's full path) | `guard.test.mjs` |

That is 17 entries in 8 keys: the 16 importers the closure finds missing in 7 fixtures keys (each
one imports its module directly, measured in H-4), plus `guard.test.mjs` under the key
`scripts/test-suite.mjs`. The last one is not asked by any checker (no `mapProblems` rule and no test
pins that key's list exactly: `selective-tests-by-map-2 AC-9 AC-2 T-16` and `git-seam-tests M-1` only
assert an inclusion). It follows the map's rule that a key lists the tests that import and run its
script, so an edit of the runner selects the guard that now runs `sharedUses`, `suiteFiles` and
`selectTests`. Five of the 17 go at the end of their list, so the line before each gains a comma: the
diff is 22 added and 5 removed lines. No entry is removed; `slow`, `shared`, `scanners` and `direct`
are unchanged. Four added tests are in `slow` (`change-loop-post-merge`, `train-head`,
`roadmap-loop-conductor`, `roadmap-loop-upfront-board`); no fixtures key is a document key under
`isDocumentKey` of `plugins/openspec/hooks/test-suite.test.mjs`, so the hub-links rule holds.
Invariant: an edit of a fixtures module selects every test that uses it. Layer: the data of
`scripts/test-map.json`, read by rule S4 of `scripts/test-suite.mjs`. Suite: `guard` (T-1, T-4).

**H-2 The import and the helpers** (`plugins/openspec/hooks/guard.test.mjs`). After the import line of
`./run-file.mjs` comes one new line:

```text
import { selectTests, sharedUses, suiteFiles } from '../../../scripts/test-suite.mjs';
```

The script has no side effect on import: its top level holds constants and functions, and `main`
runs only when the file is the process entry (`isEntry`); `test-suite.test.mjs` imports it the same
way. After the last `split-parts-guard-reach` test (`... AC-4 liveReaders: ...`) and before
`conductor AC-22 conductedOf`, behind one comment pair:

```text
// Invariant: the map key of every fixtures module of plugins/openspec/hooks/ (a *-fixtures.mjs file that is no shared helper) lists every suite test that uses it by the runner's own closure (sharedUses: an import, direct or through another fixtures module), and may list more (fixtures-test-map-importers AC-1 to AC-3).
// Layer: scripts/test-map.json `files`, against sharedUses and suiteFiles of scripts/test-suite.mjs. Suite: guard.
```

come the two helpers. `FIXTURES_MODULE` and `importedPaths` are the existing ones; no import reader
is written.

```text
const fixturesModules = (names, shared) => names.filter((name) => FIXTURES_MODULE.test(name))
  .map((name) => `plugins/openspec/hooks/${name}`).filter((path) => !Object.hasOwn(shared, path)).sort();
function fixturesKeyFloor(files, users) {
  const problems = [];
  for (const [key, tests] of users) {
    for (const test of tests) {
      if (!Object.hasOwn(files, key)) problems.push(`${key} has no map key, and ${test} uses it`);
      else if (!files[key].includes(test)) problems.push(`${key} misses ${test}, which uses it`);
    }
  }
  return problems.sort();
}
```

`users` is the `Map` `sharedUses` returns, from each module's repository path to its sorted users.

**H-3 The four tests**, right after the helpers. Each name is written in single quotes and holds no
apostrophe. `map` is `JSON.parse` of `join(repoRoot, 'scripts', 'test-map.json')`, `suite` is
`suiteFiles(repoRoot)`, and `R` is `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`.

| Id | Test name | What it asserts |
|---|---|---|
| T-1 | `fixtures-test-map-importers AC-1 a change whose only own file is roadmap-loop-fixtures.mjs selects roadmap-board.test.mjs and roadmap-loop-conductor.test.mjs in the full and the direct tier` | for `tier` of `full` and `direct`: `selectTests({ own: [R], map, suite, exists: (path) => existsSync(join(repoRoot, path)), uses: sharedUses(repoRoot, map, suite), tier })` has `kind` `files`, and its files include both tests, each assertion message naming the tier |
| T-2 | `fixtures-test-map-importers AC-2 fixturesModules: every -fixtures.mjs name that is no shared helper is a module, and no other name is` | over `roadmap-loop-fixtures.mjs`, `test-fixtures.mjs`, `change-loop-compozy-fixtures.mjs`, `guard.test.mjs`, `testfixtures.mjs`, `roadmap-loop-fixtures.mjs.orig` and `roadmap-loop.mjs`, with `shared` holding `plugins/openspec/hooks/test-fixtures.mjs`: exactly the `change-loop-compozy` and `roadmap-loop` fixtures paths; with `shared` `{}`: those two plus `test-fixtures.mjs` |
| T-3 | `fixtures-test-map-importers AC-3 fixturesKeyFloor: a module with no key or with a key that misses a user names the key and the test, and a key that lists more than its users passes` | with `K` = `plugins/openspec/hooks/m-fixtures.mjs` used by `a.test.mjs` and `b.test.mjs` (under the same folder): no key gives exactly the two `has no map key` strings; a key of `a` alone gives exactly `K misses <b>, which uses it`; a key of `a` and `b` gives `[]`; a key of `a`, `b` and `c.test.mjs` gives `[]`; a module with no user and no key gives `[]` |
| T-4 | `fixtures-test-map-importers AC-2 AC-3 fixtures keys: the map key of every fixtures module lists every test that uses it, directly or through another fixtures module, and may list more` | `modules = fixturesModules(readdirSync(here), map.shared)` includes `R` and not `test-fixtures.mjs`; `users = sharedUses(repoRoot, { shared: Object.fromEntries(modules.map((m) => [m, []])) }, suite)`; `users.get(R)` includes `roadmap-board.test.mjs` and `roadmap-loop-conductor.test.mjs`; `users.get(<deliver-check-fixtures.mjs>)` includes `delivery-row.test.mjs`, whose own `importedPaths` do not hold `deliver-check-fixtures.mjs` (it reaches it through `delivery-row-fixtures.mjs`); `fixturesKeyFloor(map.files, users)` is `[]`. Three mutants of the live map: `R`'s list without `roadmap-board.test.mjs` gives exactly its one `misses` string; the map without the key `R` gives exactly one `has no map key` string per user of `R`, sorted; `R`'s list plus the first suite test that is no user of `R` gives `[]` |

The new text holds no relative import specifier but the H-2 import line: a string like a `from` clause
naming a fixtures module would make `guard.test.mjs` a user of that module in the runner's closure,
and T-4 would then ask its key to list `guard.test.mjs`. So `delivery-row.test.mjs`'s imports are read
with `importedPaths`, never matched as a quoted clause.

**H-4 Measured at the plan base** (scratch scripts in the session's scratchpad, importing the
exported functions of `scripts/test-suite.mjs`; no test file run).

- The modules: 18 `*-fixtures.mjs` files in `plugins/openspec/hooks/`, of which `test-fixtures.mjs` is
  shared, so 17. No other suite folder holds one. The closure misses exactly the 16 entries of H-1 in
  7 keys, and each is a direct import. Two users on the tree are reached only through another
  fixtures module and are listed already: `delivery-row.test.mjs` (`deliver-check-fixtures.mjs`, via
  `delivery-row-fixtures.mjs`) and `roadmap-named-status-conducted.test.mjs`
  (`roadmap-loop-fixtures.mjs`, via `roadmap-named-fixtures.mjs`). The one key listing more than its
  closure is `roadmap-loop-fixtures.mjs` (`change-loop-declared-rounds.test.mjs`), which stays.
- The planned map, written by `JSON.stringify(map, null, 2)` from the base map plus H-1: `git diff
  --no-index --numstat` against the base file gives `22	5`, and the base file is its own
  `JSON.stringify` output byte for byte.
- The selection for AC-1 (the 1.1 command): at the base, both tiers give `files` with 19 tests, neither
  `roadmap-board` nor `roadmap-loop-conductor`; on the planned map, 23 tests, those two plus
  `roadmap-loop-sessions` and `roadmap-overlaps` (`.test.mjs`). The key has no `direct` entry, so both
  tiers agree.
- The selection for this change's own files on the planned map (`scripts/test-map.json`,
  `plugins/openspec/hooks/guard.test.mjs` and the change folder), both tiers: `git-seam`, `guard`,
  `test-map-documents`, `test-map-skills`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`
  (`.test.mjs`), seven files.
- `git grep -n "fixtures-test-map-importers" -- plugins scripts` finds nothing: the new names are free.

**H-5 The tests that read what changes** (the project's Existing tests rule). Found with `git grep -nE
"(change-loop|deliver-check-archive|deliver-check|delivery-models|delivery-train|roadmap-loop|stage-models)-fixtures"
-- '*.test.mjs'` (import lines and comments set aside) and `git grep -n "'scripts/test-suite.mjs'" --
'*.test.mjs'`. No test pins the exact list of any of the 8 keys. Each test below reads the live map or
the new text, and each file is in the gate's selection:

- `test-suite.test.mjs`: `roadmap-named-split AC-3 AC-4 ...` reads only the `roadmap-named` parts in
  each list of `ROADMAP_NAMED_FILES` (the keys `change-loop-fixtures.mjs`, `delivery-train-fixtures.mjs`,
  `roadmap-loop-fixtures.mjs`, `stage-models-fixtures.mjs` among them); none of the 17 is a part, and
  the exact `roadmap-named-fixtures.mjs` key is untouched. `selective-tests-by-map-2 AC-9 AC-2 T-16 ...`
  (`mapProblems` on the live map: every added path exists and is a suite file), `test-map-hub-links
  AC-1 AC-2 AC-3 AC-4 ...` (no document key gains a slow test; no list is empty), `fast-suite AC-8 the
  six hub keys ...` (no hub key changes), `selective-tests-by-map-2 AC-2 AC-3 T-5 sharedUses ...` (the
  closure itself, unchanged) and `test-map-adr-amendments AC-1 AC-2 AC-3 ...` (the ADR 0017 key,
  unchanged).
- `git-seam.test.mjs`: `git-seam-tests M-1 ...` asserts that the key `scripts/test-suite.mjs` includes
  `git-fake.test.mjs`, which stays.
- `guard.test.mjs`: `split-parts-loose-ends AC-3 fixtures keys ...` (exact, on the split families; no
  H-1 key is one) and `split-parts-guard-reach AC-1 ...` (the key `scripts/test-map.json`, unchanged).
- `test-map-documents.test.mjs`: `test-map-document-keys AC-1 AC-4 AC-5 T-10 ...` reads
  `guard.test.mjs`'s text; the new text names no document (only `.mjs` paths and `scripts/test-map.json`,
  already read there).

**Estimate, risks, assumptions.** Optimistic 1 h, likely 1.5 h, pessimistic 2.5 h, of which about
20 minutes are runs (two lone named runs and the gate).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| base selection proof (1.1) | 0.1 | Testing | LOW |
| helpers and tests (1.2) | 0.5 | Testing | LOW |
| red run (1.3) | 0.1 | Testing | LOW |
| map entries and planned selection (1.4) | 0.2 | Core | LOW |
| green run, greps, scope (1.5, 1.6) | 0.2 | Testing | LOW |
| slot, base merge, gate (1.7, 1.8) | 0.4 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A base merge adds a fixtures module or an importer before the gate | MEDIUM × LOW | T-4 derives both from disk and goes red; 1.7 merges `origin/main` before the gate, and a merge that touches a fixtures module, a test's imports or the map redoes H-4, edits this plan and `proposal.md` in the same commit, and runs 1.5 again |
| The new text reads as an import of a fixtures module | LOW × MEDIUM | the H-3 rule; 1.2's diff grep shows the H-2 line as the only added specifier |
| `guard.test.mjs` slows down by the closure walk | LOW × LOW | `sharedUses` reads 108 suite files and their fixtures modules once per test (T-1, T-4) |
| The machine is loaded, or a whole suite holds the lock | MEDIUM × LOW | the load bound, the lock check and the slot; no criterion here is a timing |

Assumptions: the closure is `sharedUses` as it stands (requirements.md); the fake git is the default
(ADR 0041); `--own-files` reads uncommitted paths outside `openspec/` (ADR 0036), so the gate sees the
edits before any commit; `scripts/check.py` reads no line length of `.mjs` files. Dependencies:
`board-survives-unreadable-line` (archived) and `split-parts-guard-reach` (its helpers on the base).

### Test table

| AC | Variant | Proof |
|---|---|---|
| AC-1 | `roadmap-board.test.mjs` selected | T-1 (asserts each test in each tier); `proof/selection-ac1.txt` (absent at the base, present on the planned map) |
| AC-1 | `roadmap-loop-conductor.test.mjs` selected | T-1; `proof/selection-ac1.txt` |
| AC-1 | full tier and direct tier | T-1 (asserts both tiers); the 1.1 command prints both |
| AC-2 | a test that imports the module directly | T-4 on the live map (the 16 added entries are direct importers); `proof/red-before-map.txt` names `roadmap-board.test.mjs` |
| AC-2 | a test that imports it through another fixtures module | T-4 (asserts `delivery-row.test.mjs` is a user of `deliver-check-fixtures.mjs` and does not import it); `selective-tests-by-map-2 AC-2 AC-3 T-5` of `test-suite.test.mjs` pins the closure |
| AC-2 | every fixtures module, from disk, shared helpers out | T-2; T-4 (asserts `R` in, `test-fixtures.mjs` out) |
| AC-3 | a module with no key fails, naming key and test | T-3 (no-key case); T-4 (key-removed mutant) |
| AC-3 | a key that misses an importer fails, naming key and test | T-3 (short-key case); T-4 (short mutant); `proof/red-before-map.txt` (the real failure on the base map) |
| AC-3 | a key that lists more passes | T-3 (wider-key case); T-4 (wider mutant, and the live `roadmap-loop-fixtures.mjs` key itself) |

## 1. The guard and the map entries (phase 1)

- [x] 1.1 The AC-1 selection at the base map, from the worktree root (it runs no test file): `node --input-type=module -e "import { selectTests, sharedUses, suiteFiles, readTestMap } from './scripts/test-suite.mjs'; import { existsSync } from 'node:fs'; const map = readTestMap('.').map; const suite = suiteFiles('.'); for (const tier of ['full', 'direct']) { const r = selectTests({ own: ['plugins/openspec/hooks/roadmap-loop-fixtures.mjs'], map, suite, exists: existsSync, uses: sharedUses('.', map, suite), tier }); console.log(tier + ': ' + r.kind + ' ' + (r.files ?? []).map((f) => f.file).join(' ')); }"`. Save the output as the first section of `proof/selection-ac1.txt`, headed `# base map`. Check: two lines, `full: files` and `direct: files`, each naming 19 test files, neither `roadmap-board.test.mjs` nor `roadmap-loop-conductor.test.mjs`.
- [x] 1.2 In `plugins/openspec/hooks/guard.test.mjs`, write the H-2 import line, comment pair and helpers and the H-3 tests exactly as stated (AC-1 to AC-3). Invariant, layer and suite: the H-2 comment pair (suite `guard`). Check: `node --check plugins/openspec/hooks/guard.test.mjs` exits 0. `grep -c "^test('fixtures-test-map-importers AC-" plugins/openspec/hooks/guard.test.mjs` prints `4`, the four new test names and nothing else. `git diff -U0 -- plugins/openspec/hooks/guard.test.mjs | grep -E "^\+.*(from|import)[[:space:]]*\(?[[:space:]]*['\"]\.{1,2}/"` prints exactly the H-2 import line. `git diff --stat` names no file but `guard.test.mjs` outside the change folder.
- [x] 1.3 Conductor: the red half, before the map edit (AC-1, AC-3): `node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^fixtures-test-map-importers" plugins/openspec/hooks/guard.test.mjs`, saved as `proof/red-before-map.txt`. It is expected to fail; it is no gate, and its evidence row reads "pass: red before the map edit as the plan expects" with the counts. Check: `# exit 1`, `suite: 1 files, 4 tests, 2 pass, 2 fail`; the failing tests are T-1 and T-4, and T-4's assertion lines include `plugins/openspec/hooks/roadmap-loop-fixtures.mjs misses plugins/openspec/hooks/roadmap-board.test.mjs, which uses it`.
- [x] 1.4 Edit `scripts/test-map.json` as H-1 states (AC-1, AC-2), then run the 1.1 command again as the second section of `proof/selection-ac1.txt`, headed `# planned map`. Check: `git diff --numstat -- scripts/test-map.json` prints `22	5	scripts/test-map.json`; `node -e "const t = require('fs').readFileSync('scripts/test-map.json', 'utf8'); const m = JSON.parse(t); const s = (a) => a.every((x, i) => i === 0 || a[i - 1] < x); console.log(JSON.stringify(m, null, 2) + '\n' === t && Object.values(m.files).every(s) ? 'ok' : 'bad')"` prints `ok`; both selection lines name 23 test files, `roadmap-board.test.mjs` and `roadmap-loop-conductor.test.mjs` among them.
- [x] 1.5 Conductor: the green half (AC-1 to AC-3): the 1.3 command again, saved as `proof/green-after-map.txt`. Check: `# exit 0` and `suite: 1 files, 4 tests, 4 pass, 0 fail`.
- [x] 1.6 The greps and the scope: the two `git grep` commands of H-5 and `git grep -n "fixtures-test-map-importers AC-" -- plugins scripts`, saved with their commands as `proof/greps.txt`; `git diff --name-only origin/main` and `git status --short`, saved as `proof/scope.txt`. Check: no grep hit outside the new tests asserts the exact list of an H-1 key. The `fixtures-test-map-importers AC-` hits are five lines, all in `guard.test.mjs`: the four H-3 test names and the H-2 Invariant comment line. The paths changed outside `openspec/changes/fixtures-test-map-importers/` are exactly `scripts/test-map.json` and `plugins/openspec/hooks/guard.test.mjs`.
- [x] 1.7 Conductor: tell the coordinator `WAITING SLOT` and wait for its grant; merge `origin/main` right before the gate when the base moved. A merge that touches a fixtures module, a test's imports or `scripts/test-map.json` redoes H-4, edits this plan and `proposal.md` in the same commit, and runs 1.5 again. Check: the slot is granted, and `git status --short` shows no unmerged path.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files` green, then its second part as its own literal command line, `python3 scripts/check.py`, which prints `all checks passed` (AC-1 to AC-3), the first run with the prefix of the test-run rules. The evidence gate is the change's one selective gate; the direct tier selects the same seven files (H-4). Each part is its own `pass` row in `evidence.md`. The first part's `selected` lines (the seven files of H-4), its `suite:` line and its exit line are saved as `proof/gate-evidence.txt`, and that file is made again after every base merge that stales the evidence.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- The pr-verifier writes `evidence.md`. AC-1 comes from T-1 and `proof/selection-ac1.txt`; AC-2 from
  T-2, T-4 and `proof/red-before-map.txt`; AC-3 from T-3, T-4 and `proof/red-before-map.txt`; the
  red and green halves from `proof/red-before-map.txt` and `proof/green-after-map.txt`; the gate parts
  are each their own `pass` row.
- The retro may propose the live readers outside the split families as a follow-up on the roadmap.
- No whole suite and no real-git run in this change: the train runs the whole suite on real git at the merge.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
