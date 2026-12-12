<!-- devkit-stage tasks result=passed attempt=1 commit=65c0d0ca9ffd6bf79d631cea4a6b1b831c321795 -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `split-parts-guard-reach` · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [proposal.md](proposal.md), [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-7). Plan base: `65c0d0ca` on `main`
`719ab3d5` (train 123).

After the owner's plan approval, the plan files (`proposal.md`, `tasks.md`, `release.md`,
`.openspec.yaml`) are not edited but for ticks. Each task's box is ticked in this `tasks.md` when the
task is done, and the loop reads the ticks here. A tick does not make the approval stale; any other
edit of a plan file does (ADR 0052 decision 3).

Work only in this change's worktree, on its branch. Outside `openspec/changes/split-parts-guard-reach/`
the only files edited are `scripts/test-map.json` (one line, H-1) and
`plugins/openspec/hooks/guard.test.mjs`. In `guard.test.mjs` one import line gains `posix`, the three
constants `SPLIT_FIXTURES`, `SPLIT_PART` and `LIVE_READ` are removed, five pattern constants, nine
helpers (eight derivations and `escapeRegExp`) and sixteen tests are added, and the two split tests and their comment lines are edited (H-2 to H-5).
`scripts/test-suite.mjs`, `openspec/config.yaml`, every fixtures module, every other test file,
`CLAUDE.md` and the ADRs are never edited. Task 1.7 adds one scratch file and removes it in the same
task. No test file is added or moved, so the only map edit is H-1. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (`packs: []`).

Test runs. Every task whose check runs a test file (1.1, 1.5, 1.6, 1.7, 1.8, 1.11) belongs to the
conducting session and runs only after the coordinator grants it a suite slot. The tdd-implementer
runs no test file and leaves those tasks to the session. Every suite run:

- is `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 ...`, after `mkdir -p /var/tmp/d`;
- runs as a background command of the tool, never with a shell `&` and never as a bare `node --test`;
- runs on the fake git (no `DEVKIT_SUITE_GIT`);
- checks before the run that `/var/tmp/devkit-suite/whole-suite.lock` does not exist, and waits while
  it does. It checks again after the run, and runs the step again once the lock is gone if the lock
  appeared meanwhile.

The gate commands are written without the prefix. The `evidence.md` row keeps each command as written
and names the prefix in its result column. Proof files go under
`openspec/changes/split-parts-guard-reach/proof/`. Each one keeps the command, `git rev-parse HEAD` and
the extracted lines only: the `selected` lines, the `suite:` line, the failing test names with their
assertion lines, and the exit line. No raw log goes there. Before any commit, `grep -rnF "$HOME"
openspec/changes/split-parts-guard-reach/proof/` prints nothing. Scratch output lives in the session's
scratchpad, never in the tree. End every task with `git status --short`.

## The how

**H-1 The map entry.** In `scripts/test-map.json`, the list of the key `scripts/test-map.json`
(line 2071 at the plan base) gains the line `"plugins/openspec/hooks/guard.test.mjs",` as its first
entry, before `"plugins/openspec/hooks/test-map-documents.test.mjs",`. Every list of the map is in
byte order, and `guard` sorts before `test-map-`. The diff is one added line and no removed line.
`guard.test.mjs` is not in `slow`, and `scripts/test-map.json` is a document key under the
`isDocumentKey` rule of `plugins/openspec/hooks/test-suite.test.mjs`, so `test-map-hub-links AC-1 AC-2
AC-3 AC-4` (a document key lists no slow test) still holds. Invariant: an edit of the map alone selects
the guards that read the map. Layer: the data of `scripts/test-map.json`, read through rule S4 of
`scripts/test-suite.mjs`. Suite: `guard` (T-1).

**H-2 The family and import helpers** (`plugins/openspec/hooks/guard.test.mjs`, module level, in place
of `SPLIT_FIXTURES` above `fixturesKeyProblems`, which stays unchanged). Line 5 becomes
`import { join, dirname, posix } from 'node:path';`. The regular expressions, as written in the file:

```text
const FAMILY_MODULE = /^change-loop-([a-z][a-z0-9]*(?:-[a-z0-9]+)*)-fixtures\.mjs$/;
const RELATIVE_SPECIFIER = /(?:\bfrom\s*|^\s*import\s*|\bimport\s*\(\s*)(['"])(\.{1,2}\/[^'"\n]+)\1/gm;
const FIXTURES_MODULE = /(?:^|-)fixtures\.mjs$/;
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
```

- `splitFamilies(names)` returns the sorted family names (group 1 of `FAMILY_MODULE`) of the file
  names given. `change-loop-fixtures.mjs` has no family, so it is none.
- `splitParts(families, names)` returns the sorted names matching
  `` new RegExp(`^change-loop-(?:${families.map(escapeRegExp).join('|')})(?:-[a-z0-9]+)*\\.test\\.mjs$`) ``.
  It returns `[]` when `families` is empty.
- `importedPaths(file, text)` takes a repository path and a module's text. It returns the repository
  path of every specifier `RELATIVE_SPECIFIER` finds, resolved with
  `posix.join(posix.dirname(file), specifier)`. The three forms are the ones `RELATIVE_IMPORT` of
  `scripts/test-suite.mjs` reads (`from`, a bare `import` at a line start, `import(`). The `m` flag
  stands for the runner's line split, and the `\1` closes on the quote that opened.
- `fixturesImporters(modules, tests)` takes module names and a `{ path: text }` map of test files. It
  returns, for each module, the sorted paths whose `importedPaths` hold
  `plugins/openspec/hooks/<module>`. That object is the `importers` argument of `fixturesKeyProblems`.

**H-3 The live-read helpers** (same file, in place of `SPLIT_PART` and `LIVE_READ`, above
`unlistedLiveReaders`, which stays unchanged):

```text
const ROOT_CONSTANT = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:join|resolve)\([^\n]*?(?:,\s*(['"])\.\.\2){3}\s*\)|\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:fileURLToPath\()?new URL\((['"])\.\.\/\.\.\/\.\.\/?\4/g;
const LIVE_ARGS = String.raw`(?:(['"])openspec\1\s*,\s*(['"])(?:roadmap\.md|config\.yaml)\2|(['"])docs\3\s*,\s*(['"])adr\4|(['"])(?:openspec\/(?:roadmap\.md|config\.yaml)|docs\/adr(?:\/[^'"\n]*)?)\5)`;
```

- `rootConstants(text)` returns the names `ROOT_CONSTANT` declares, group 1 or group 3. A root is a
  constant joined (or resolved) exactly three folders up, with any first argument on the line (the
  nested `join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')` included), or made from
  `new URL('../../../', ...)`, bare or inside `fileURLToPath(`.
- `readerFunctions(text, roots)` returns the names of the functions that join a root. With `R` as
  `roots.map(escapeRegExp).join('|')`, these are the matches of
  `` new RegExp(`\\b(?:const|let|var)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*(?:async\\s*)?(?:\\([^()\\n]*\\)|[A-Za-z_$][\\w$]*)\\s*=>[^\\n]*\\bjoin\\(\\s*(?:${R})\\b`, 'g') ``
  (an arrow, its body on the line) and of
  `` new RegExp(`\\bfunction\\s+([A-Za-z_$][\\w$]*)\\s*\\([^()]*\\)\\s*\\{(?:(?!\\n\\}).)*?\\bjoin\\(\\s*(?:${R})\\b`, 'gs') ``
  (a declaration, up to its first line that starts with `}`). It returns `[]` when `roots` is empty.
- `readsLiveDocument(text, roots, readers)` is true when `text` matches
  `` new RegExp(`(?:${calls.join('|')})${LIVE_ARGS}`) ``. Here `calls` holds
  `` `\\bjoin\\(\\s*${escapeRegExp(root)}\\s*,\\s*` `` for each root and
  `` `\\b${escapeRegExp(reader)}\\(\\s*` `` for each reader. It is false when both lists are empty. So
  `join(pt.wt, 'openspec', 'config.yaml')` (a temporary project), an object key
  `'openspec/config.yaml': ...` and a source string `'docs/adr/0001.md:3'` are no live read.
- `liveReaders(sources, parts)` takes a `{ path: text }` map and the part paths. For each part it
  follows `importedPaths` through the paths that match `FIXTURES_MODULE` and are keys of `sources`,
  transitively, as `sharedUses` of `scripts/test-suite.mjs` follows a fixtures module. It joins the
  `rootConstants` of the part's text and of those modules' texts, then their `readerFunctions` over
  those roots. It returns, sorted, the parts whose own text `readsLiveDocument` with them. Only the
  part's own text is searched for the read.

**H-4 The two edited tests** (names unchanged, in place, today lines 2542 to 2595).

(a) Above `split-parts-loose-ends AC-3 fixtures keys: ...`, the comment lines become:

```text
// Invariant: the map key of each fixtures module of the split families, the change-loop-<family>-fixtures.mjs files on disk, lists exactly the test files of plugins/openspec/hooks/ that import it by a relative specifier in any import form, so an edit of the module selects every part that uses it and no other (split-parts-loose-ends AC-1, AC-3; split-parts-guard-reach AC-2, AC-3).
// Layer: scripts/test-map.json `files`, against the import specifiers of the test files. Suite: guard.
```

The body takes `modules` as `` splitFamilies(readdirSync(here)).map((family) => `change-loop-${family}-fixtures.mjs`) ``
and asserts `modules.length > 0`. It builds `tests` from the `*.test.mjs` names of `readdirSync(here)`
(`guard.test.mjs` included) and sets `importers = fixturesImporters(modules, tests)`. It keeps the
assertion that each module has an importer, `fixturesKeyProblems(map.files, importers)` is `[]`, and
the `extra` (worker) and `short` (jira) mutants with their exact strings.

(b) Above `split-parts-loose-ends AC-4 live readers: ...`, the comment lines become:

```text
// Invariant: every part of the split families (change-loop-<family>(-<topic>)?.test.mjs, the families from the fixtures modules on disk) that reads a live document (openspec/roadmap.md, openspec/config.yaml, docs/adr), through a root constant or a reader function of the part or of a fixtures module it imports, is a file of this repository's delivery.live command (ADR 0044 decision 13; split-parts-loose-ends AC-4; split-parts-guard-reach AC-4).
// Layer: openspec/config.yaml `devkit.delivery.live`, read by guard.mjs#readLiveSetting, against the parts' and fixtures modules' source text. Suite: guard.
```

The body reads the live command as today. It takes `names = readdirSync(here)` and
`parts = splitParts(splitFamilies(names), names)`. It builds `sources` from the text of every part and
every `names` entry matching `FIXTURES_MODULE`, keyed `plugins/openspec/hooks/<name>`, and sets
`readers = liveReaders(sources, parts.map(...))`. It keeps the two `includes` assertions
(`change-loop-compozy.test.mjs`, the reader form; `change-loop-declared-ends.test.mjs`, the root form),
`unlistedLiveReaders(live, readers)` as `[]`, and the `budget` mutant.

**H-5 The sixteen new tests**, right after H-4 (b) and before `conductor AC-22 conductedOf`, behind one
comment pair: `// Invariant: each derivation of the split guards finds what it names and nothing else
(split-parts-guard-reach AC-1 to AC-4).` and `// Layer: the pure helpers above, on fixed names and
texts. Suite: guard.` Each test is one guard condition with its positive and its negative case. Each
name is written in single quotes, as `test('<name>', ...)`, and none holds an apostrophe.
Fixture texts use only the module names `m-fixtures.mjs`, `n-fixtures.mjs` and
`change-loop-zeta-fixtures.mjs` and the test name `change-loop-zeta.test.mjs`, none on disk (H-6).

| Id | Test name | Positive | Negative |
|---|---|---|---|
| T-1 | `split-parts-guard-reach AC-1 the map key of scripts/test-map.json lists guard.test.mjs, which is no slow test` | the live map's key holds the file | `map.slow` does not |
| T-2 | `split-parts-guard-reach AC-2 splitFamilies: a change-loop-<family>-fixtures.mjs name is a family, and no other name is` | `compozy`, `remote-state` | `change-loop-fixtures.mjs`, `deliver-check-fixtures.mjs`, `change-loop-compozy.test.mjs`, `change-loop-zeta-fixtures.mjs.orig` |
| T-3 | `split-parts-guard-reach AC-2 a family module with no map key, or with a key that lists a test that does not import it, is a problem, and its exact key is none` | for `change-loop-zeta-fixtures.mjs` imported by `change-loop-zeta.test.mjs`: no key gives exactly the one `misses` string; a key listing `change-loop-next.test.mjs` gives exactly the `lists` and the `misses` strings | the exact key gives `[]` |
| T-4 | `split-parts-guard-reach AC-3 importedPaths: a from clause in either quote, on one line or after a multi-line list, names the module, and a mismatched quote or a package name does not` | `from './m-fixtures.mjs'`, `from "./m-fixtures.mjs"`, `import {\n  a,\n} from './m-fixtures.mjs'` | `from './m-fixtures.mjs"`, `from 'node:fs'` |
| T-5 | `split-parts-guard-reach AC-3 importedPaths: a bare import in either quote names the module, and the same path in a plain string does not` | `import './m-fixtures.mjs';`, `import "./m-fixtures.mjs";` | `const name = './m-fixtures.mjs';` |
| T-6 | `split-parts-guard-reach AC-3 importedPaths: an import() in either quote names the module, and a call of another function does not` | `await import('./m-fixtures.mjs')`, `await import("./m-fixtures.mjs")` | `important('./m-fixtures.mjs')` |
| T-7 | `split-parts-guard-reach AC-3 importedPaths: a ../ specifier resolves against the folder of the test, and one that resolves elsewhere does not name the module` | `from '../hooks/m-fixtures.mjs'` | `from './sub/m-fixtures.mjs'`, `from '../m-fixtures.mjs'` |
| T-8 | `split-parts-guard-reach AC-4 splitParts: a part is a family's name alone or with a topic, and no other file is` | `change-loop-compozy.test.mjs`, `change-loop-compozy-record.test.mjs`, `change-loop-remote-state-budget.test.mjs` | `change-loop-next.test.mjs`, `change-loop-compozyx.test.mjs`, `change-loop-compozy-fixtures.mjs`; no family gives `[]` |
| T-9 | `split-parts-guard-reach AC-4 rootConstants: a constant joined three folders up is a root, and one joined fewer folders up or on another folder is not` | `export const REPO_ROOT = join(HERE, '..', '..', '..');`, the nested `dirname(fileURLToPath(...))` form in double quotes | `join(HERE, '..', '..')`, `join(pt.root, 'wt')` |
| T-10 | `split-parts-guard-reach AC-4 rootConstants: a constant made from a new URL three folders up is a root, and one two folders up is not` | `fileURLToPath(new URL('../../../', import.meta.url))`, bare `new URL("../../../", import.meta.url)` | `new URL('../../', import.meta.url)` |
| T-11 | `split-parts-guard-reach AC-4 readerFunctions: an arrow function that joins a root is a reader, and one that joins another folder is not` | `export const readRepo = (...p) => readFileSync(join(REPO_ROOT, ...p), 'utf8');` | `const tasksOf = (root) => readFileSync(join(root, 'x'), 'utf8');`; no root gives `[]` |
| T-12 | `split-parts-guard-reach AC-4 readerFunctions: a function declaration that joins a root is a reader, and one that joins another folder is not` | `function readLive(name) {\n  return readFileSync(join(REPO_ROOT, name), 'utf8');\n}` | the same with `join(root, name)` |
| T-13 | `split-parts-guard-reach AC-4 readsLiveDocument: a join on a root naming a live document as segments or as one slash path is a live read, and a join on a temporary project is not` | `join(REPO_ROOT, 'openspec', 'config.yaml')`, `join(REPO_ROOT, "openspec", "roadmap.md")`, `join(REPO_ROOT, 'docs', 'adr')`, `join(REPO_ROOT, 'openspec/roadmap.md')`, `join(REPO_ROOT, 'docs/adr/0001.md')` | `join(pt.wt, 'openspec', 'config.yaml')`; empty roots and readers give false |
| T-14 | `split-parts-guard-reach AC-4 readsLiveDocument: a reader called with a live document as segments or as one slash path is a live read, and a call of a non-reader is not` | `readRepo('openspec', 'roadmap.md')`, `readRepo('docs', 'adr', '0001.md')`, `readRepo('openspec/config.yaml')`, `readRepo("docs/adr")` | `tasksOf('openspec', 'config.yaml')` with `readers` `['readRepo']` |
| T-15 | `split-parts-guard-reach AC-4 readsLiveDocument: an object key, a source string, another document and a longer name are no live read` | (the positives of T-13 and T-14) | `put(root, { 'openspec/config.yaml': x })`, `{ source: 'docs/adr/0001.md:3' }`, `readRepo('openspec', 'changes')`, `join(REPO_ROOT, 'docs', 'openspec-flow.md')`, `join(REPO_ROOT, 'openspec', 'roadmap.mdx')` |
| T-16 | `split-parts-guard-reach AC-4 liveReaders: a root or a reader declared in the part or in a fixtures module it imports, directly or through another, counts, and one declared in a module it does not import does not` | five parts over `m-fixtures.mjs` (declares `REPO_ROOT` and `readRepo`) and `n-fixtures.mjs` (imports `m-fixtures.mjs`): one declares its own root and joins it on `'openspec', 'roadmap.md'`; one imports `m-fixtures.mjs`, declares its own arrow reader over `REPO_ROOT` and calls it with `'openspec/roadmap.md'`; one imports `m-fixtures.mjs` and calls `readRepo('openspec', 'config.yaml')`; one imports `m-fixtures.mjs` and calls `join(REPO_ROOT, 'docs/adr')`; one imports only `n-fixtures.mjs` and calls `readRepo('docs', 'adr')` | a sixth part that imports nothing and calls `readRepo('openspec', 'roadmap.md')`; the result is exactly the five |

T-16 asserts each of its five positive variants by name in its expected list: a root in the part, a
reader in the part, a reader in an imported module, a root in an imported module, and a reader through
a second module.

**H-6 Measured at the plan base, and the pins found.**

- The derivation, run as a scratch copy of H-2 and H-3 on the tree (no test file run). The families are
  `compozy`, `declared`, `remote` and `remote-state`, and each key lists exactly its importers:
  compozy has `-record`, `-triage` and the bare part; declared has `-ends` and `-rounds`; remote has
  `-jira` and `-remote-state-budget`; remote-state has `-budget` and `-locate`. The parts are the nine
  `change-loop-{compozy,compozy-record,compozy-triage,declared-ends,declared-rounds,remote-jira,remote-state-budget,remote-state-locate,remote-worker}.test.mjs`.
  The live readers are `change-loop-compozy`, `change-loop-declared-ends`,
  `change-loop-remote-state-budget` and `change-loop-remote-state-locate`, all in `delivery.live`, and
  the old `LIVE_READ` found the same four. Every part's root is `REPO_ROOT` of `change-loop-fixtures.mjs`
  (`join(HERE, '..', '..', '..')`), and the readers found are `readRepo`, `digestOfFile`, `repoFiles`,
  `FLOW_PAGE`, `pluginDefault` and `shippedFiles`. No family file uses a `new URL` root. Direct imports
  and the transitive closure give the same readers today. So no edit of `openspec/config.yaml` and no
  other map edit is needed.
- The selection, run with the exported `selectTests` and `sharedUses` on the planned map. With
  `scripts/test-map.json` as the only own file, both tiers select `guard`, `test-map-documents`,
  `test-map-skills` and `test-suite` (`.test.mjs`); at the base, the same minus `guard`. For this
  change's own files, both tiers select seven files: those four plus `git-seam`, `test-tmp` and
  `unnumbered-adr-citations` (rule S8). The map has no `direct` entry for the key.
- Tests that read what changes. Found with `git grep -n "scripts/test-map.json"`, `git grep -n
  "test-map-documents.test.mjs\|test-map-skills.test.mjs"` and `git grep -n "guard.test\|'guard'"`
  over `plugins/openspec/hooks/*.test.mjs`, `test-suite.test.mjs`, `git-seam.test.mjs`,
  `test-map-documents.test.mjs` and `test-map-skills.test.mjs`. No test asserts the exact list of the
  key `scripts/test-map.json`. The tests that read the live map or the new text, each run by the gate,
  are:
  - `test-suite.test.mjs`: `test-map-hub-links AC-1 AC-2 AC-3 AC-4 the repository's map links no slow
    test to a document, ...` (holds: `guard` is not slow) and `selective-tests-by-map-2 AC-9 AC-2 T-16
    the repository's own map has no problem, ...` (`mapProblems`: the file exists and is a suite file).
    Also `fast-suite AC-8 the repository's map lists the scanners, the live files' readers and every
    agent file` (scanners and `openspec/config.yaml` readers unchanged) and `roadmap-named-split AC-3
    AC-4 ...` (it scans every suite file for `from './roadmap-named-fixtures.mjs'`, which the new text
    never holds).
  - `test-map-documents.test.mjs`: `test-map-document-keys AC-1 AC-4 AC-5 T-10 every document a test
    reads in the repository is keyed or excluded, ...`. It reads `guard.test.mjs`'s text, so the fixture
    paths name no document on disk: `docs/adr/0001.md` and the `docs/adr` folder only, never a real
    ADR file name.
  - `git-seam.test.mjs`: `git-seam-tests M-1 ...` (reads the map, other keys).
  - `guard.test.mjs`: `conductor AC-22 live-check ...` (unchanged) and the two H-4 tests.
- Three scanners read the new text. The runner refuses a test file holding an import of a
  `*.test.mjs` (`IMPORTED_TEST_FILE`), so no fixture specifier ends in `.test.mjs`. The runner's
  `sharedUses` follows a relative specifier, so the fixture specifiers name only files that are not on
  disk. H-4 (a) scans `guard.test.mjs` too: a fixture specifier naming a real family module would make
  `guard.test.mjs` an importer the key does not list, and the test would go red. So the test checks
  itself on this point.
- `git grep -n "split-parts-guard-reach AC-" -- plugins scripts` finds nothing at the base: the new
  names are free.

**H-7 Estimate, risks, assumptions.** Estimate: optimistic 2 h, likely 3 h, pessimistic 4.5 h, of which
about 30 minutes are runs (six lone-file runs and the gate).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| before counts (1.1) | 0.2 | Testing | LOW |
| the map entry and its selection proof (1.2, 1.3) | 0.2 | Core | LOW |
| helpers, edited tests and new tests (1.4) | 1.3 | Testing | MEDIUM |
| the named run, mutations and the file on disk (1.5 to 1.7) | 0.5 | Testing | LOW |
| after counts, greps, scope (1.8, 1.9) | 0.3 | Testing | LOW |
| slot, base merge and the gate (1.10, 1.11) | 0.5 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A base merge adds or renames a family file, a part or a live read before the gate | MEDIUM × LOW | the derivation picks it up; the conductor merges `origin/main` before the gate (1.10), and a merge that touches a family file, a fixtures module, the map or `delivery.live` redoes H-6's measurement and edits this plan in the same commit |
| A derived reader flags a part that is not in `delivery.live`, which would need an `openspec/config.yaml` edit outside the scope | LOW × MEDIUM | H-6 measured the same four as `delivery.live`; if 1.5 shows another, the session stops and escalates instead of editing the config |
| Fixture text of the new tests trips a scanner (a real document path, an import of a test file, a real module name) | LOW × MEDIUM | the H-6 rules for fixture names; H-4 (a) catches a real module name; 1.8 runs `test-map-documents.test.mjs` alone |
| `RELATIVE_SPECIFIER` drifts from the runner's `RELATIVE_IMPORT` | MEDIUM × LOW | T-4 to T-7 pin the three forms. A parity test would read `scripts/test-suite.mjs`, whose map key does not list `guard.test.mjs`, which is a map edit outside the scope. It is left to the retro as a follow-up (export the runner's reader) |
| The lazy function-declaration pattern is slow on a long file | LOW × LOW | it stops at the first line starting with `}`; the scratch run over the nine parts and their modules was instant |
| The machine is loaded, or a whole suite holds the lock | MEDIUM × LOW | the lock check and the slot; no criterion here is a timing |

Assumptions: the fake git is the default (ADR 0041); `--own-files` reads uncommitted paths outside
`openspec/` (ADR 0036), so the gate sees the edits before any commit; `scripts/check.py` reads no line
length of `.mjs` files; the families keep the `change-loop-<family>-fixtures.mjs` naming of
`slow-files-split-2`. Dependencies: `split-parts-loose-ends`, archived on the base (2026-12-06).

### Test table

| AC | Variant | Proof |
|---|---|---|
| AC-1 | the full `--own-files` tier | task 1.3, `proof/selection-map-only.txt` (red at the base in 1.2, green after the edit); T-1 |
| AC-1 | the direct tier | the same command prints both tiers (1.2, 1.3); T-1 |
| AC-2 | the families come from the files on disk | H-4 (a) on the tree; task 1.7, `proof/new-family-on-disk.txt` (a scratch family module turns the test red); T-2 |
| AC-2 | a new family module with no key | T-3 (no-key case) |
| AC-2 | a new family module with a wrong key | T-3 (wrong-key case); H-4 (a)'s kept `extra` and `short` mutants on the live map |
| AC-3 | single quote | T-4, T-5, T-6, each asserting both quotes |
| AC-3 | double quote | T-4, T-5, T-6, each asserting both quotes |
| AC-3 | the `from` form | T-4 |
| AC-3 | the bare `import` form | T-5 |
| AC-3 | the `import()` form | T-6 |
| AC-3 | the specifier resolved to the module | T-7; mutation M-1 of task 1.6 |
| AC-4 | the parts from the same families | T-8; H-4 (b) on the tree |
| AC-4 | a root constant (join form, URL form) | T-9, T-10; mutation M-2 of task 1.6 |
| AC-4 | a reader function (arrow, declaration) | T-11, T-12 |
| AC-4 | declared in the part | T-16 (asserts a root and a reader declared in the part) |
| AC-4 | declared in a fixtures module it imports | T-16 (asserts the direct and the transitive case); H-4 (b) on the tree (`REPO_ROOT` and `readRepo` live in `change-loop-fixtures.mjs`) |
| AC-4 | the segments form | T-13, T-14 |
| AC-4 | the slash form | T-13, T-14 |
| AC-4 | no temporary-project path, object key or source string counts | T-13, T-15; mutation M-3 of task 1.6 |
| AC-4 | a reader missing from `delivery.live` fails | H-4 (b)'s kept `budget` mutant |

## 1. The map entry and the derived guards (phase 1)

- [x] 1.1 Before any edit, record the count of `guard.test.mjs`: run `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard.test.mjs` and `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-map-documents.test.mjs`, one at a time, into `proof/before-counts.txt`. Invariant: each file's test count; layer: the files; suites `guard` and `test-map-documents`. Check: two sections, each with a `suite: 1 files, <n> tests, <n> pass, 0 fail` line and `# exit 0`.
- [x] 1.2 The red half of AC-1, at the base map: run `node --input-type=module -e "import { selectTests, sharedUses, suiteFiles, readTestMap } from './scripts/test-suite.mjs'; import { existsSync } from 'node:fs'; const map = readTestMap('.').map; const suite = suiteFiles('.'); for (const tier of ['full', 'direct']) { const r = selectTests({ own: ['scripts/test-map.json'], map, suite, exists: existsSync, uses: sharedUses('.', map, suite), tier }); console.log(tier + ': ' + r.kind + ' ' + (r.files ?? []).map((f) => f.file).join(' ')); }"` from the worktree root. It runs no test file. Save the output as the first section of `proof/selection-map-only.txt`, headed `# base map`. Check: two lines, `full: files` and `direct: files`, each naming exactly `test-map-documents`, `test-map-skills` and `test-suite` (`.test.mjs`) and not `guard.test.mjs`.
- [x] 1.3 Edit `scripts/test-map.json` as H-1 states (AC-1), then run the 1.2 command again as the second section, headed `# planned map`. Check: `git diff --numstat -- scripts/test-map.json` prints `1	0	scripts/test-map.json`, and `git diff -- scripts/test-map.json` adds only the `guard.test.mjs` line under the key `scripts/test-map.json`. Both tiers now name `plugins/openspec/hooks/guard.test.mjs` first, then the three of 1.2.
- [x] 1.4 In `plugins/openspec/hooks/guard.test.mjs`, edit the `node:path` import line and write the H-2 and H-3 helpers, the H-4 edits and the H-5 tests exactly as stated (AC-1 to AC-4). Invariant, layer and suite: the comment lines of H-4 and H-5 (suite `guard`). Check: `node --check plugins/openspec/hooks/guard.test.mjs` exits 0. `grep -nE "SPLIT_FIXTURES|SPLIT_PART|LIVE_READ" plugins/openspec/hooks/guard.test.mjs` prints nothing; the grep is case-sensitive, so the new names `splitFamilies` and `splitParts` do not match. `grep -c "^test('split-parts-guard-reach AC-" plugins/openspec/hooks/guard.test.mjs` prints `16`, which counts the new test names and nothing else. `grep -nE "from ['\"]\./[a-z-]+\.test\.mjs|import\(['\"][^'\"]*\.test\.mjs" plugins/openspec/hooks/guard.test.mjs` prints nothing.
- [x] 1.5 The named run (AC-1 to AC-4): `node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^split-parts-" plugins/openspec/hooks/guard.test.mjs`, saved as `proof/guards-by-name.txt`. Check: `# exit 0` and `suite: 1 files, 18 tests, 18 pass, 0 fail`, the two H-4 tests plus the sixteen H-5 tests. If H-4 (b) names a reader missing from `delivery.live`, stop and escalate (H-7, risk two).
- [x] 1.6 The mutation runs (AC-3, AC-4). With the Edit tool, make three temporary edits to the H-2 and H-3 patterns of `guard.test.mjs`. M-1: the closing `\1` of `RELATIVE_SPECIFIER` becomes `['"]`. M-2: the `{3}` of `ROOT_CONSTANT` becomes `{2}`. M-3: the `\2` after `(?:roadmap\.md|config\.yaml)` in `LIVE_ARGS` is removed. Run the 1.5 command, then undo the three edits with the Edit tool (never `git checkout`, `git reset` or `git stash`). Save the run as `proof/mutations.txt`, headed with the three edits. It is expected to fail; it is no gate. Check: `# exit 1` and exactly three failing tests: T-4 (mismatched quote), T-9 (two folders up) and T-15 (`roadmap.mdx`). `shasum plugins/openspec/hooks/guard.test.mjs` after the undo equals its value before M-1.
- [x] 1.7 The family from disk (AC-2): write `plugins/openspec/hooks/change-loop-zeta-fixtures.mjs` holding `export const zeta = 1;` and one line break. Run `node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^split-parts-loose-ends AC-3" plugins/openspec/hooks/guard.test.mjs`, then delete the file. Save the run as `proof/new-family-on-disk.txt`, headed `# with a scratch change-loop-zeta-fixtures.mjs`. It is expected to fail; it is no gate. Check: `# exit 1`, one failing test, and its message names `change-loop-zeta-fixtures.mjs has an importer`. Afterwards `git status --short -- plugins/openspec/hooks/` lists only `guard.test.mjs`.
- [x] 1.8 After the edits, run the 1.1 commands again into `proof/after-counts.txt`. Check: every section ends `# exit 0`. `guard.test.mjs` has 16 tests more than in `proof/before-counts.txt`, and `test-map-documents.test.mjs` has the same count and passes, so no new fixture path is read as a document.
- [x] 1.9 The greps and the scope (the project's Existing tests rule): the three `git grep` commands of H-6's third item and `git grep -n "split-parts-guard-reach AC-" -- plugins scripts`, then `git diff --name-only origin/main` and `git status --short`, all saved with their commands as `proof/greps.txt` and `proof/scope.txt`. Check: no grep hit is an assertion on the exact list of the key `scripts/test-map.json` other than T-1's. The `split-parts-guard-reach AC-` hits are all in `guard.test.mjs`: the sixteen H-5 test names plus the comment lines of H-4 and H-5. The paths changed outside `openspec/changes/split-parts-guard-reach/` are exactly `scripts/test-map.json` and `plugins/openspec/hooks/guard.test.mjs`.
- [ ] 1.10 Conductor: ask the coordinator for a gate slot, and merge `origin/main` right before the gate when the base moved. A merge that touches a family file, a fixtures module, `scripts/test-map.json` or `delivery.live` redoes H-6's measurement, edits this plan and `proposal.md` in the same commit, and runs 1.5 again. Check: the slot is granted, and `git status --short` shows no unmerged path.
- [ ] 1.11 Gate: `node scripts/test-suite.mjs --own-files --concurrency=3` green, then its second part as its own literal command line, `python3 scripts/check.py`, which prints `all checks passed` (AC-1 to AC-4), each with the prefix of the test-run rules where it runs a suite. The evidence gate is the change's one selective gate: the direct tier selects the same seven files (H-6). Each part is its own `pass` row in `evidence.md`. The first part's `selected` lines (the seven files of H-6), its `suite:` line and its exit line are saved as `proof/gate-evidence.txt`, and that file is made again after every base merge that stales the evidence.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- The pr-verifier writes `evidence.md`. AC-1 comes from `proof/selection-map-only.txt` and T-1. AC-2
  comes from `proof/new-family-on-disk.txt`, T-2, T-3 and H-4 (a). AC-3 comes from T-4 to T-7 and
  `proof/mutations.txt`. AC-4 comes from T-8 to T-16, H-4 (b) and `proof/mutations.txt`. The counts
  come from `proof/before-counts.txt` and `proof/after-counts.txt`, and the gate parts are each their
  own `pass` row.
- The retro proposes two follow-ups on `openspec/roadmaps/suite.md`. One is the fixtures keys and live
  readers outside the split families. The other is one shared import reader exported by
  `scripts/test-suite.mjs` for the guard (H-7, risk four).
- No whole suite and no real-git run in this change: the train runs the whole suite on real git at the merge.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
