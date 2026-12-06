<!-- devkit-stage tasks result=passed attempt=1 commit=822dccabce326eb1dc74b8682ee8a81457294363 -->
# Tasks

Change: `split-parts-loose-ends` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Plan base: `822dccab` on `main` `0c9f6b57` (train 64).
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edited
line is fixed in H-1 to H-4. The only files edited outside `openspec/changes/split-parts-loose-ends/` are
`scripts/test-map.json`, `plugins/openspec/hooks/guard.test.mjs`,
`plugins/openspec/hooks/change-loop-remote-jira.test.mjs`,
`plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` and
`plugins/openspec/hooks/status-line.test.mjs`. `openspec/config.yaml` is edited only for the duration of
task 1.5 and left byte-identical. `plugins/openspec/hooks/change-loop.mjs`, every fixtures module, every
other test file, `CLAUDE.md` and the ADRs are never edited. No test file is added or moved, so the
`CLAUDE.md` rule on new test files does not apply and the only map edit is H-1. No task bumps a version,
edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (`packs: []`).

Every run of this plan is a background command of the tool (never with a shell `&`), on the fake git (no
`DEVKIT_SUITE_GIT`), through `node scripts/test-suite.mjs` (never a bare `node --test`). On the Avell
each run is prefixed `TMPDIR=/var/tmp` and starts only when `pgrep -f "[s]cripts/test-suite.mjs"` finds
no other suite and `uptime` is recorded beside it; a train's whole suite on the machine holds every run.
The gates are written without the prefix. Proof files are saved, as printed, under
`openspec/changes/split-parts-loose-ends/proof/`, each section headed `# <command> at <git rev-parse
HEAD>` and ended `# exit <code>`; scratch output lives in the session's scratchpad, never in the tree.
End every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.3, 1.4, 1.7, 2.5 |
| AC-2 | 2.1, 2.5 |
| AC-3 | 1.2, 1.3, 1.4, 1.7, 2.5 |
| AC-4 | 1.2, 1.5, 1.7, 2.5 |
| AC-5 | 1.1, 2.2, 2.3, 2.4, 2.5 |

## The how

**H-1 The map key, measured at the plan base (`822dccab`).** The test files of
`plugins/openspec/hooks/` whose text holds `from './<module>'`, for the four fixtures modules of the
slow-files-split-2 families:

| Module | Importers | Map key today |
|---|---|---|
| `change-loop-compozy-fixtures.mjs` | `change-loop-compozy-record`, `change-loop-compozy-triage`, `change-loop-compozy` | the same three |
| `change-loop-declared-fixtures.mjs` | `change-loop-declared-ends`, `change-loop-declared-rounds` | the same two |
| `change-loop-remote-fixtures.mjs` | `change-loop-remote-jira`, `change-loop-remote-state-budget` | those two plus `change-loop-remote-state-locate` and `change-loop-remote-worker` |
| `change-loop-remote-state-fixtures.mjs` | `change-loop-remote-state-budget`, `change-loop-remote-state-locate` | the same two |

(each name is `<name>.test.mjs`). No fixtures module and no file outside `plugins/openspec/hooks/`
imports any of the four. The edit: in `scripts/test-map.json`, the list of the key
`plugins/openspec/hooks/change-loop-remote-fixtures.mjs` loses
`plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` and
`plugins/openspec/hooks/change-loop-remote-worker.test.mjs` and keeps
`plugins/openspec/hooks/change-loop-remote-jira.test.mjs` and
`plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, in that (byte) order. Nothing else in
the file changes. The worker and state-locate parts stay linked by the keys of `change-loop.mjs` (its
`files` and `direct` entries), `change-loop-fixtures.mjs` and `fixtures/` (and state-locate by
`change-loop-remote-state-fixtures.mjs`), so `mapProblems` finds no unlinked test (rule M6).

**H-2 The comments.** (a) `plugins/openspec/hooks/change-loop-remote-jira.test.mjs`, lines 2 and 3
become, line 1 and the imports unchanged:

```text
// slow-files-split-2: part 2 of 2 of change-loop-remote.test.mjs, split at its section headings: jira-entry, the entry and the write-back. The other part is change-loop-remote-worker.test.mjs; what they share is in test-fixtures.mjs and change-loop-fixtures.mjs. This part also imports change-loop-remote-fixtures.mjs, which it shares with change-loop-remote-state-budget.test.mjs.
// The header of change-loop-remote.test.mjs before the split, quoted as it read then: "change-coordinator, part 3a of 3 (suite-speed D-11; the others are change-loop.test.mjs and change-loop-compozy.test.mjs, and part 3b is change-loop-remote-state.test.mjs): the remote worker's claim at open and its place on the remote. What the parts share is in change-loop-fixtures.mjs and change-loop-remote-fixtures.mjs."
```

(b) `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, lines 2 and 3 become:

```text
// slow-files-split-2: part 1 of 2 of change-loop-remote-state.test.mjs, split at its section headings: the write-back and Jira tests before the first heading, the token budget, change-state phases 1 and 2, change-state AC-2. The other part is change-loop-remote-state-locate.test.mjs; what they share is in test-fixtures.mjs, change-loop-fixtures.mjs and change-loop-remote-state-fixtures.mjs. This part also imports change-loop-remote-fixtures.mjs, which it shares with change-loop-remote-jira.test.mjs.
// The header of change-loop-remote-state.test.mjs before the split, quoted as it read then: "change-coordinator, part 3b of 3 (suite-speed D-11; part 3a is change-loop-remote.test.mjs): the Jira entry and its write-back, the token budget, change-state, commit attribution and the held state of the upfront sessions. What the parts share is in change-loop-fixtures.mjs and change-loop-remote-fixtures.mjs."
```

Line 2 of each now states, for the pair, exactly the fixtures modules both parts import (H-1), and the
cross-pair module by name; line 3 keeps the original's words inside quotes after a lead that names the
original file, so its last sentence reads as the original's. The headers of
`change-loop-remote-worker.test.mjs` and `change-loop-remote-state-locate.test.mjs` are true at line 2
and stay as they are (`requirements.md`, out of scope). (c) `plugins/openspec/hooks/status-line.test.mjs`,
line 5 (162 columns) becomes two lines, the same words in the same order:

```text
// The `state` command itself is tested in change-state-stages.test.mjs and change-loop-remote-state-budget.test.mjs and
// change-loop-remote-state-locate.test.mjs.
```

Invariant of all three: a comment, no test reads it (H-5); layer: the test files' headers; suites
`change-loop-remote-jira`, `change-loop-remote-state-budget` and `status-line`; their test counts do not
change (AC-5).

**H-3 Guard (a), fixtures keys** (`plugins/openspec/hooks/guard.test.mjs`, suite `guard`). Placed right
after the test `conductor AC-22 live-check: every file of this repository's delivery.live command exists
and is mapped in scripts/test-map.json` (today lines 2293 to 2308) and before `conductor AC-22
conductedOf`, with these two comment lines above it:

```text
// Invariant: the map key of each fixtures module of the slow-files-split-2 families lists exactly the test files of plugins/openspec/hooks/ that import it, so an edit of the module selects every part that uses it and no other (split-parts-loose-ends AC-1, AC-3).
// Layer: scripts/test-map.json `files`, against the import lines of the test files. Suite: guard.
```

Module-level constants and one pure helper, declared just above the test:
`SPLIT_FIXTURES = ['change-loop-compozy-fixtures.mjs', 'change-loop-declared-fixtures.mjs',
'change-loop-remote-fixtures.mjs', 'change-loop-remote-state-fixtures.mjs']` and
`fixturesKeyProblems(files, importers)`, where `files` is the map's `files` object and `importers` maps
each module name to the sorted repository paths of the test files that import it; it returns, sorted, one
string per wrong entry: `<key> lists <test>, which does not import it` for a listed test that is no
importer, and `<key> misses <test>, which imports it` for an importer the list lacks (`<key>` is
`plugins/openspec/hooks/<module>`, a missing key read as an empty list). The test name is
`split-parts-loose-ends AC-3 fixtures keys: the map key of each split fixtures module lists exactly the
test files that import it`. It reads `scripts/test-map.json` from `repoRoot` (the file's existing
module-level constant) and the `*.test.mjs` names of `readdirSync(here)`; a test file imports a module
when its text includes `` `from './${module}'` `` (the needle is built from the template at run time, so
`guard.test.mjs` itself holds no such literal). It asserts: (1) each module has at least one importer (the
needle matches); (2) `fixturesKeyProblems(map.files, importers)` is `[]`; (3) on a copy of `map.files`
whose `change-loop-remote-fixtures.mjs` list also holds
`plugins/openspec/hooks/change-loop-remote-worker.test.mjs`, the helper returns exactly
`['plugins/openspec/hooks/change-loop-remote-fixtures.mjs lists
plugins/openspec/hooks/change-loop-remote-worker.test.mjs, which does not import it']`; (4) on a copy
whose list lacks `plugins/openspec/hooks/change-loop-remote-jira.test.mjs`, it returns exactly the one
`misses` string for that file. Assertions (3) and (4) are AC-3's two halves on fixed input; (2) on the
live map fails before H-1 (task 1.3) and passes after it (task 1.4). No temporary folder, no new import
(`readdirSync`, `readFileSync`, `join` are already imported).

**H-4 Guard (b), live readers** (same file and suite), right after H-3's test, with:

```text
// Invariant: every part of the families change-loop-compozy*, change-loop-declared* and change-loop-remote* that reads a live document (openspec/roadmap.md, openspec/config.yaml, docs/adr/) is a file of this repository's delivery.live command (ADR 0044 decision 13; split-parts-loose-ends AC-4).
// Layer: openspec/config.yaml `devkit.delivery.live`, read by guard.mjs#readLiveSetting, against the parts' source text. Suite: guard.
```

Constants `SPLIT_PART = /^change-loop-(?:compozy|declared|remote)(?:-[a-z-]+)?\.test\.mjs$/` and
`LIVE_READ = /readRepo\('(?:openspec', '(?:roadmap\.md|config\.yaml)'|docs', 'adr')|join\(REPO_ROOT,
'(?:openspec', '(?:roadmap\.md|config\.yaml)'|docs', 'adr')/` (one line in the file), and the pure helper
`unlistedLiveReaders(liveFiles, readers)`, the readers (repository paths) that are not in `liveFiles`,
sorted. The second alternative of `LIVE_READ` is needed: `change-loop-declared-ends.test.mjs` reads
`openspec/config.yaml` as `readFileSync(join(REPO_ROOT, 'openspec', 'config.yaml'), ...)` and the ADR
folder as `join(REPO_ROOT, 'docs', 'adr')`, not through `readRepo`; the requirement's `readRepo` form
alone would leave that part unguarded. The test name is `split-parts-loose-ends AC-4 live readers: every
split part that reads a live document is named by this repository's delivery.live command`. It reads the
live command with `GUARD.readLiveSetting(repoRoot)` (asserting `problem` is `null`), takes its words
ending in `.test.mjs` as the live-check test does, lists the readers among `readdirSync(here)` names
matching `SPLIT_PART` whose text matches `LIVE_READ`, and asserts: (1) the readers include
`plugins/openspec/hooks/change-loop-compozy.test.mjs` (the `readRepo` form) and
`plugins/openspec/hooks/change-loop-declared-ends.test.mjs` (the `join(REPO_ROOT` form), so neither
alternative of the pattern is dead; (2) `unlistedLiveReaders(live, readers)` is `[]`; (3) with
`plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` taken out of the live list, the helper
returns exactly `['plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs']`. Measured at the
plan base, the readers are `change-loop-compozy`, `change-loop-declared-ends`,
`change-loop-remote-state-budget` and `change-loop-remote-state-locate` (`.test.mjs`), all four in
`delivery.live`; `change-loop-compozy-fixtures.mjs#assetOf` reads paths it is given, never a live
document by name, and is no part. The test never asserts a roadmap line's tick (the project's Live roadmap
rule).

**H-5 Tests that pin the edited text, and the selection.** At the plan base: `git grep -n
"change-loop-remote-fixtures" -- plugins scripts` finds the map key, the two imports and the headers of
the four remote parts (comments); no test asserts the key's list (the stem lists `SPLIT_PARTS` and
`CONFIG_LIVE_READERS` of `plugins/openspec/hooks/test-suite.test.mjs` do not name these modules, and
`fast-suite AC-8` pins `openspec/config.yaml` and `openspec/roadmap.md` keys, not this one). `git grep -n
"What the parts share\|what they share is in\|command itself is tested"` finds only comments of test
files, no assertion. `git grep -n "split-parts-loose-ends AC-" -- plugins` finds nothing (the new test
names are free). Own files and what they select, both tiers: `scripts/test-map.json` (no `direct` entry)
selects `test-suite.test.mjs`; each edited test file selects itself and, by rule S8, the four `scanners`
(`git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`). So both gates run
the same seven files: `change-loop-remote-jira`, `change-loop-remote-state-budget`, `guard`,
`status-line`, `git-seam`, `test-suite`, `test-tmp` (`.test.mjs`). `test-tmp.test.mjs` refuses a raw
`mkdtempSync` or `tmpdir()`; H-3 and H-4 make no folder.

**H-6 Estimate and risks.** Estimate: optimistic 1 h, likely 2 h, pessimistic 3.5 h, of which about
25 minutes are runs (eight lone-file runs, three named runs, two gates).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| before counts (1.1) | 0.2 | Testing | LOW |
| guards (a) and (b) (1.2) | 0.6 | Testing | LOW |
| red and green runs of (a), map edit (1.3, 1.4) | 0.3 | Core | LOW |
| red run of (b) on a held config edit (1.5) | 0.2 | Testing | LOW |
| greps (1.6) and phase 1 gate (1.7) | 0.3 | Testing | LOW |
| headers and comment (2.1, 2.2) | 0.2 | Documentation | LOW |
| after counts, scope proof, gate (2.3 to 2.5) | 0.4 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A base merge before readiness splits, renames or re-maps a file of the families | LOW × MEDIUM | the conductor merges `origin/main` before the readiness round; a merge that touches a family file, a fixtures module or the map redoes H-1's measurement and 1.1 on the merged head and edits this plan in the same commit |
| A later change that edits only `scripts/test-map.json` does not select `guard.test.mjs`, so guard (a) catches its mistake only at the train | MEDIUM × LOW | the train's whole suite runs `guard.test.mjs`; the retro proposes linking `guard.test.mjs` to the map key (out of this request) |
| The `from './<module>'` needle misses an import written another way (double quotes, a dynamic import) | LOW × LOW | assertion (1) of H-3 fails when a module has no importer; all imports of the four are static single-quoted (H-1) |
| A test-map scanner of `test-suite.test.mjs` reads the new regex or template text of `guard.test.mjs` as an import | LOW × LOW | the needle is a template, no literal `from './...-fixtures.mjs'` is written; the gates run `test-suite.test.mjs` |
| Task 1.5 leaves `openspec/config.yaml` changed | LOW × MEDIUM | its check is `git diff --quiet -- openspec/config.yaml` exit 0, and 2.4 lists every changed path |
| The machine is loaded or a train's suite runs | MEDIUM × LOW | the `pgrep` and `uptime` check before each run; no criterion here is a timing |

Assumptions: the fake git is the default (ADR 0041); `--own-files` reads uncommitted paths outside
`openspec/` (`CONTRIBUTING.md`), so the gates see the edits before any commit; `scripts/check.py` reads no
line length of `.mjs` files (none of its checks did at the plan base). Dependencies: `slow-files-split-2`,
archived on the base (2026-12-05).

## 1. The guards and the map key (phase 1)

- [x] 1.1 Before any edit, record each touched test file's count (AC-5): run `node scripts/test-suite.mjs
  plugins/openspec/hooks/<file>` for `guard.test.mjs`, `change-loop-remote-jira.test.mjs`,
  `change-loop-remote-state-budget.test.mjs` and `status-line.test.mjs`, one at a time, saved in
  `openspec/changes/split-parts-loose-ends/proof/before-counts.txt`. Invariant: the test count of each
  file; layer: the files themselves; suites as named. Check: four sections, each `# exit 0` with a
  `suite: 1 files, <n> tests, <n> pass, 0 fail, ...` line.
- [x] 1.2 Write guards (a) and (b) in `plugins/openspec/hooks/guard.test.mjs` exactly as H-3 and H-4
  state, after `conductor AC-22 live-check` (AC-3, AC-4). Invariant, layer and suite: the comment lines
  of H-3 and H-4 (suite `guard`). Check: `git diff -- plugins/openspec/hooks/guard.test.mjs` shows only
  added lines between the live-check test and `conductor AC-22 conductedOf`, no import line changed, and
  `grep -c "from './change-loop-.*-fixtures.mjs'" plugins/openspec/hooks/guard.test.mjs` prints `0`.
- [x] 1.3 The red run of guard (a) on the base map (AC-1, AC-3): `node scripts/test-suite.mjs
  --test-name-pattern="^split-parts-loose-ends AC-3" plugins/openspec/hooks/guard.test.mjs`, saved as
  `proof/red-fixtures-key.txt`. This run is expected to fail; it is no gate. Check: `# exit 1`, one test
  failing, and its diff names the two `lists ... which does not import it` strings of
  `change-loop-remote-state-locate.test.mjs` and `change-loop-remote-worker.test.mjs` and nothing else.
- [x] 1.4 Edit `scripts/test-map.json` as H-1 states (AC-1), then run the same command as 1.3, saved as
  `proof/green-fixtures-key.txt`. Check: `git diff -- scripts/test-map.json` shows exactly two removed
  lines, both under the key `plugins/openspec/hooks/change-loop-remote-fixtures.mjs`; the run ends `#
  exit 0` and its `suite:` line reads `1 files, 1 tests, 1 pass, 0 fail`.
- [x] 1.5 The red run of guard (b) on the live command (AC-4): delete the word
  `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` and its following space from the
  `live:` value of `openspec/config.yaml`; run `node scripts/test-suite.mjs
  --test-name-pattern="^split-parts-loose-ends AC-4" plugins/openspec/hooks/guard.test.mjs`; put the word
  back as it was; run the same command again. Both runs are saved in `proof/live-readers.txt`, the first
  headed `# with change-loop-remote-state-budget.test.mjs taken out of delivery.live`. The first run is
  expected to fail; it is no gate. Check: the first section ends `# exit 1` with the failing diff naming
  `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` only (the AC-22 live-check test is not
  selected by the pattern); the second ends `# exit 0`; `git diff --quiet -- openspec/config.yaml` exits 0.
- [x] 1.6 The greps of H-5, as run after 1.4, saved with their commands in `proof/greps.txt` (the
  project's Existing tests rule). Check: no hit is an assertion on the map key's list or on the edited
  comments; a hit that is one stops the task and becomes a row here before the gate.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green
  (AC-1, AC-3, AC-4); its output saved as `proof/gate-phase-1.txt`, and its `tier: direct`, `selected`
  and `suite:` lines are its own `pass` row in `evidence.md` (the seven files of H-5).

## 2. The headers, the comment and the counts (phase 2)

- [x] 2.1 Rewrite lines 2 and 3 of `plugins/openspec/hooks/change-loop-remote-jira.test.mjs` and of
  `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` exactly as H-2 (a) and (b) state
  (AC-2). Invariant, layer, suite: H-2. Check: `git diff` of each file changes lines 2 and 3 only, and
  `sed -n 2p` of each names in its "what they share" clause exactly the modules both parts of the pair
  import per H-1's table.
- [x] 2.2 Wrap line 5 of `plugins/openspec/hooks/status-line.test.mjs` as H-2 (c) states (AC-5).
  Check: `awk 'NR==5 || NR==6 { print length }' plugins/openspec/hooks/status-line.test.mjs` prints two
  numbers no greater than 140; `git diff --word-diff=porcelain -- plugins/openspec/hooks/status-line.test.mjs`
  shows no added or removed word.
- [x] 2.3 After the edits, record the counts again as 1.1 does, in `proof/after-counts.txt` (AC-5).
  Check: every section `# exit 0`; `guard.test.mjs` has two tests more than in `proof/before-counts.txt`,
  each other file the same count.
- [x] 2.4 The scope proof (AC-5): `git diff --name-only origin/main -- . ':(exclude)openspec/changes'`
  and `git status --short`, saved with their commands in `proof/scope.txt`. Check: the paths listed
  outside `openspec/changes/split-parts-loose-ends/` are exactly the five files named at the top of this
  plan; `openspec/config.yaml` and `plugins/openspec/hooks/change-loop.mjs` are not among them.
- [x] 2.5 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1 to
  AC-5); its output saved as `proof/gate-evidence.txt`, and its `selected` and `suite:` lines are its own
  `pass` row in `evidence.md` (the seven files of H-5).

## Workflow follow-up

- Before the readiness round the conductor merges `origin/main` (no fetch was made for this plan); a
  merge that touches a family part, a fixtures module, `scripts/test-map.json` or `delivery.live`
  redoes H-1's measurement and edits this plan and `proposal.md` in the same commit.
- The pr-verifier writes `evidence.md`: AC-1 from `proof/red-fixtures-key.txt`,
  `proof/green-fixtures-key.txt` and the map diff; AC-2 from the header diff; AC-3 from the same two
  proofs and H-3's fixed-input assertions; AC-4 from `proof/live-readers.txt` and H-4's fixed-input
  assertion; AC-5 from `proof/before-counts.txt`, `proof/after-counts.txt`, the `awk` output and
  `proof/scope.txt`; each gate as its own `pass` row with its `selected` and `suite:` lines.
- The retro proposes, on `openspec/roadmaps/suite.md`, linking `guard.test.mjs` to the map key
  `scripts/test-map.json` (H-6, risk row two).
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
