<!-- devkit-stage tasks result=passed attempt=1 commit=7896195fd318c0531662f53c539e076604ba5694 -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `ship-change-skill-reader-map` · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md), [proposal.md](proposal.md), [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-9). Plan base: `7896195f` on `main`
`f87627a4` (train 140); the local `origin/main` is at `7f88c314` (train 141), which touches none of the
files below.

After the owner's plan approval, the plan files are not edited except for ticks. The plan files are
`proposal.md`, `tasks.md`, `release.md` and `.openspec.yaml`. Each task's box is ticked in this
`tasks.md` when the task is done, and the loop reads the ticks here. A tick does not make the approval
stale; any other edit of a plan file does (ADR 0052 decision 3). Result notes go to `evidence.md` and
`proof/`, never into this file.

Work only in this change's worktree, on its branch. Outside `openspec/changes/ship-change-skill-reader-map/`
the files edited are exactly these four:

- `plugins/openspec/hooks/test-map-documents.test.mjs` (H-1, H-2);
- `plugins/openspec/hooks/guard.test.mjs` (H-3 to H-5);
- `scripts/test-map.json` (H-6);
- `plugins/openspec/hooks/test-suite.test.mjs` (H-7).

The mutations of tasks 1.6 and 2.6 also edit `plugins/openspec/hooks/deliver-check-archive-fixtures.mjs`
and `plugins/openspec/hooks/archive-links.test.mjs` for a while and restore them. No test file or
script is added or moved, so no map key is added for one. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (`packs: []`). Each
edit below is named by its file and its function, constant, key or test name, never by a line number.

Test runs:

- Every run goes through `scripts/test-suite.mjs`, never a bare `node --test`. It is written with its
  prefix, `env TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 ...`, and runs on the fake
  git (no `DEVKIT_SUITE_GIT`). It runs as a background command of the tool, never with a shell `&`.
- A named run (1.3, 1.5, 1.6, 2.3, 2.4, 2.5, 2.6) starts only while `pgrep -af "[s]cripts/test-suite.mjs"`
  prints no other run. Its proof file records the 1-minute load: `cut -d' ' -f1 /proc/loadavg` on
  Linux, the first number of `sysctl -n vm.loadavg` on macOS.
- Every run that executes a test file, a named run or a gate, starts only after the conducting session
  has told the coordinator `WAITING SLOT` and the coordinator has granted the slot, and never while
  `/var/tmp/devkit-suite/whole-suite.lock` exists. The session sends `SLOT FREE` when its runs are done
  or when a gate goes red. Tasks 1.7 and 2.10 name the slot before each gate.
- A mutation is an edit made with the edit tool and undone with the edit tool, never with `git
  checkout`, `git reset` or `git stash`. After the undo, `git diff --stat` shows the same lines as before
  the mutation.

Proof files go under `openspec/changes/ship-change-skill-reader-map/proof/`. Each one keeps the command,
`git rev-parse HEAD`, the load, and the extracted lines only: the `selected` lines, the line that starts
with `suite:`, each failing test's name with its assertion line, and the exit line (`# exit <n>`). No
raw log goes there. Before any commit, `grep -rn "/home/\|/Users/" openspec/changes/ship-change-skill-reader-map/proof/`
prints nothing. Scratch output lives in the session's scratchpad, never in the tree. End every task
with `git status --short`.

## The how

Each predicate below is a rule in words with its test rows, odd inputs included. It is never a code
block: the implementer writes the code. A synthetic file in a test is a string; the texts below are
those strings, `\n` being a line break in the string.

**H-1 `skillHelpers(root, skill)`** (`plugins/openspec/hooks/test-map-documents.test.mjs`, a new function
placed just above `skillReaders`). It returns the exported helpers that read `skill`, as sorted strings
`<module>#<name>`. The rule, in order:

1. The read forms of a skill are the three forms `skillReaders` builds today from the skill's folder
   name: the path `skills/<name>/SKILL.md` not followed by a name character, the parts `'<name>',
   'SKILL.md'` in matching quotes, and a call whose only argument is `'<name>'`. They move into one new
   function, `skillForms(skill)`, which both functions use.
2. The modules are every file under `<root>/plugins` and `<root>/scripts` whose name ends `.mjs` and
   does not end `.test.mjs`, found with the file's `filesUnder` (which skips `node_modules`).
3. A module's statements: a line that starts, at its first character, with `export `, `import `,
   `const `, `let `, `var `, `function `, `async ` or `class ` starts a statement. The statement's text
   runs to the line before the next such line, or to the end of the file. A line that starts with `}`
   or a space starts nothing.
4. An exported helper is a statement whose first line is `export` and then `function`, `async
   function` or `function*`, followed by a name; or `export const` or `export let` and a name followed
   by `=`. The name is the helper's.
5. A helper reads the skill directly when its text matches a read form of step 1. It reads the skill
   through another when its text holds a call of a found helper's name: that name, not preceded by a
   letter, a digit, `_` or `$`, then optional spaces and `(`. The search repeats until a pass finds no
   new helper.

The comment above `skillHelpers` states the invariant and the limits (AC-4). Out of reach are a read
built at run time (a path a helper builds from a name or a root it is given), a helper that reads the
skill through an unexported function of its module, a re-export (`export { x } from`), and an exported
constant that holds the skill's text or path. It also says that a test calling its own function of a
found helper's name counts as a reader, which only over-selects.

**H-2 `skillReaders(root, skill, tests)`**, same file. Its forms are `skillForms(skill)` plus, for each
distinct name in `skillHelpers(root, skill)`, the call form of step 5 of H-1. The line that adds the
hardcoded `shipSkill` form for the `ship-change` folder is removed, and with it the last sentence of the
comment above the function (`for ship-change, also a call shipSkill( ...`). That sentence now says a
call of a helper `skillHelpers` finds. The header's second `Invariant:` line gains "directly or through
an exported helper of a module under plugins/ or scripts/". `THIS_FILE` stays excluded.

Existing test E-1, `specs-strict-map-every-spec AC-4 skillReaders and skillKeyProblems: each read form
of a skill is found, a near name is not, and a reader the key leaves out is named`. Its invariant is
that every form of a skill read is found and no near name is; its layer is the pure `skillReaders` over
synthetic texts; its suite is `test-map-documents`. Its `shipRoot` gains one more file,
`plugins/openspec/hooks/x-helpers.mjs`, holding `export const shipSkill = () =>
readFileSync(join(ROOT, 'skills', 'ship-change', 'SKILL.md'), 'utf8');\n`. The comment above that block
becomes "An exported helper shipSkill() of a module reads the ship-change skill and no other." Its
assertions are unchanged. Existing test E-2, `specs-strict-map-every-spec AC-4 the ship-change skill key
lists guard.test.mjs and every suite test that reads the skill, but the excluded ones`, is not edited.
Its assertion `the shipSkill( form is found on the real tree` now holds through the derivation.

The three new tests come after E-2, the last test of the file. Each name is in single quotes and holds
no apostrophe. `SHIP_X` is `plugins/p/skills/ship-change/SKILL.md`, and `at(name)` is
`plugins/p/hooks/<name>`. The synthetic root of T-1 and T-2 is one `makeRoot({ tests })` holding these
files:

- `at('a-fixtures.mjs')`: `import { readFileSync } from 'node:fs';\n` then `export const shipSkill = () =>
  readFileSync(join(ROOT, 'plugins', 'openspec', 'skills', 'ship-change', 'SKILL.md'), 'utf8');\n` then
  `export const shipRow = (step) => shipSkill().split('\n').find((line) => line.includes(step));\n`
  then `export function shipLines() {\n  return [shipRow('a')];\n}\n` then `const hidden = () =>
  readFileSync('skills/ship-change/SKILL.md', 'utf8');\n` then `export const viaHidden = () =>
  hidden();\n` then `export const otherSkill = () => readFileSync('skills/other/SKILL.md', 'utf8');\n`
  then `export const near = () => myshipSkill();\n`. The `'\n'` inside `shipRow` is the two characters
  backslash and `n` in the synthetic file.
- `scripts/b.mjs`: `export async function shipText() {\n  return readFileSync(new
  URL('../plugins/openspec/skills/ship-change/SKILL.md', import.meta.url), 'utf8');\n}\n`.
- `at('c.test.mjs')`: `export const inTest = () => readFileSync('skills/ship-change/SKILL.md', 'utf8');\n`.
- `docs/d.mjs`: `export const outside = () => readFileSync('skills/ship-change/SKILL.md', 'utf8');\n`.
- the tests of T-2, listed in its row.

| Id | Test name | Rows it asserts |
|---|---|---|
| T-1 | `ship-change-skill-reader-map AC-1 skillHelpers: an exported helper of a module under plugins or scripts that reads the skill, directly or through another found helper, is found, and an unexported one, a helper of another skill, a test file and a module elsewhere are not` | `skillHelpers(root, SHIP_X)` equals, in this order, `at('a-fixtures.mjs')#shipLines`, `#shipRow`, `#shipSkill` and `scripts/b.mjs#shipText` (the parts form, a call of a found helper twice over, a block body, `async`, the path form under `scripts/`). It holds no `#hidden` or `#viaHidden` (unexported, and called only through one), no `#otherSkill`, no `#near`, no `#inTest` (a test file) and no `#outside` (outside `plugins/` and `scripts/`). `skillHelpers(root, 'plugins/p/skills/other/SKILL.md')` equals `[at('a-fixtures.mjs') + '#otherSkill']`. Over a root that holds only `at('e.test.mjs')`, `skillHelpers` returns `[]` |
| T-2 | `ship-change-skill-reader-map AC-1 skillReaders: a test that calls a found helper, by its name or through a namespace, reads the skill, and one that only imports it, calls a near name, an unexported function or a helper of another skill does not` | over the root above with these tests: `at('s1-row.test.mjs')` `shipRow('a');\n`, `at('s2-namespace.test.mjs')` `const lines = FIX.shipLines();\n`, `at('s3-spaced.test.mjs')` `await shipText ( );\n`, `at('n1-import-only.test.mjs')` `import { shipSkill, shipRow } from './a-fixtures.mjs';\n`, `at('n2-near-name.test.mjs')` `shipRowX('a');\nmyshipRow('a');\n`, `at('n3-unexported.test.mjs')` `hidden();\nviaHidden();\n` and `at('n4-other-skill.test.mjs')` `otherSkill();\n`. `skillReaders(root, SHIP_X, <those seven>)` equals the three `s` paths, sorted. `skillReaders(root, 'plugins/p/skills/other/SKILL.md', <those seven>)` equals `[at('n4-other-skill.test.mjs')]` |
| T-3 | `ship-change-skill-reader-map AC-1 skillHelpers on the tree finds shipSkill of deliver-check-archive-fixtures.mjs` | `skillHelpers(REPO_ROOT, SHIP)` includes `plugins/openspec/hooks/deliver-check-archive-fixtures.mjs#shipSkill` (an inclusion, never an equality, so a new helper needs no edit here). `skillReaders(REPO_ROOT, SHIP, suiteFiles(REPO_ROOT))` includes `plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`, which holds no other read form of the skill and is found only through the helper |

**H-3 The read forms of a live document** (`plugins/openspec/hooks/guard.test.mjs`, new constants in the
new block). A read is a call prefix followed directly by a document part.

- The prefixes. (p1) `join(` and a root constant (`rootConstants`) and `,`. (p2) A reader function
  (`readerFunctions`) and `(`. Both are the forms `readsLiveDocument` uses, with a word boundary before
  them and optional spaces. (p3) The new `INLINE_ROOT_JOIN`: `join(` or `resolve(` after a word
  boundary, then an argument run on one line. The run holds no parenthesis except up to two nested
  levels, as in `ROOT_CONSTANT`. It ends with three `'..'` segments, each in matching quotes of either
  kind and each after a comma, and then a comma and optional spaces.
  (p4, review round 1) A reader function built on p3 and `(`: a `const`, `let` or `var` name given a
  one-line arrow function, whose line holds `INLINE_ROOT_JOIN` followed by a parameter (a name or
  `...name`, not a quoted part). It is found in the reached texts, as p2 is.
- The document part (`LIVE_DOCUMENT`). Each quoted part is in single or double quotes, its opening and
  closing quotes match, and parts are joined by a comma and optional spaces. `<name>` holds no quote,
  no `/` and no line break. The part ends at its closing quote.
  - (d1) `'openspec'` and `'roadmap.md'` or `'config.yaml'` gives `openspec/roadmap.md` or
    `openspec/config.yaml`.
  - (d2) `'openspec/roadmap.md'` or `'openspec/config.yaml'` gives the same.
  - (d3) `'docs'`, `'adr'`, `'<name>'` gives `docs/adr/<name>`.
  - (d4) `'docs/adr'`, `'<name>'` gives `docs/adr/<name>`.
  - (d5) `'docs/adr/<name>'` gives `docs/adr/<name>`.
- A `docs/adr/<name>` read counts only when `exists('docs/adr/<name>')` is true. The ADR folder alone,
  a name held in a variable and a name not on disk are no read (AC-4).

**H-4 `liveDocumentReads(sources, tests, exists)` and `liveKeyProblems({ reads, files, slow })`**, same
block.

- `liveDocumentReads` returns a plain object whose keys are document paths and whose values are their
  readers, sorted and without duplicates. For each test of `tests` it builds the reached set as
  `liveReaders` does: the test, plus each fixtures module (`FIXTURES_MODULE`) that the test imports by
  a relative specifier (`importedPaths`), directly or through another, when that module is a key of
  `sources`. The roots and the reader functions come from the reached texts, again as in
  `liveReaders`. Only the test's own text is searched for p1 to p3 followed by d1 to d5.
- `liveKeyProblems` takes each document of `reads` and each of its readers, both in sorted order. A
  reader in `slow` of a document under `docs/adr/` is skipped, because the `test-map-hub-links` pin
  keeps slow tests out of a document key. Any other reader is a problem unless `files[document]` is an
  array that holds it. The problem reads `<reader> reads <document> and files["<document>"] of
  scripts/test-map.json leaves it out`. It returns the problems sorted.

**H-5 The block in `guard.test.mjs`.** The new block goes after the test `split-parts-guard-reach AC-4
liveReaders: a root or a reader declared in the part or in a fixtures module it imports, directly or
through another, counts, and one declared in a module it does not import does not` and before the
comment line that starts `// Invariant: the map key of every fixtures module of every suite folder`. The
block only adds lines. No existing line is edited, the import lines included: `existsSync`,
`readFileSync`, `join`, `posix`, `suiteFiles`, `repoRoot` and `here` are already in scope. The block
opens with three comment lines. The `Invariant:` line says that every suite test reading
`openspec/roadmap.md`, `openspec/config.yaml` or an ADR file through H-3's forms is listed in that
document's key of `scripts/test-map.json`, slow readers of an ADR aside (ship-change-skill-reader-map
AC-2, AC-3). The `Layer:` line names `scripts/test-map.json` `files` and `slow`, read against the source
texts of the suite tests and their fixtures modules, and ends `Suite: guard.` The limits line names
what is out of reach. That is a read built at run time: a folder listing, a name held in a variable,
and a path a product module or a helper builds from a root it is given, such as
`GUARD.readLiveSetting(repoRoot)`. It also names a document named only inside a helper body of a
fixtures module, and a call that spans lines (AC-4). The fixture names of T-4a to T-4c start with `x-`.
No file of `docs/adr/` has such a name, and T-4a asserts it. They name no real document, call no
temporary-folder helper and hold no bracketed ADR slug, so no other scanner reads them.

The block adds one test, as requirements.md (assumption 2) states: T-4, `ship-change-skill-reader-map
AC-2 AC-3 AC-4 live document keys: every suite test that reads openspec/roadmap.md, openspec/config.yaml
or an ADR is listed under that document key, slow readers of an ADR aside, and each read form finds what
it names and nothing else`. Its four parts run in the order below, and each assertion's message starts
with its part and row (`T-4a`, `T-4c r3`, ...), so a failing run names the part that failed.
`ADR_X(n)` is `docs/adr/x-<n>.md`, and `hook(name)` is `plugins/openspec/hooks/<name>`. In T-4a and T-4b,
`sources` maps `hook('x-<case>.test.mjs')` to the text given, and `tests` is those keys.

| Part | Rows it asserts, in order |
|---|---|
| T-4a | `exists` is true for exactly `ADR_X('0001-a')`, `ADR_X('0002-b')` and `ADR_X('0003-c')`, and none of the three is a file under `repoRoot`. The sources are these. `x-root-segments`: `const REPO_ROOT = join(HERE, '..', '..', '..');\nreadFileSync(join(REPO_ROOT, 'openspec', 'config.yaml'), 'utf8');` (p1, d1). `x-reader-slash`: `const ROOT = join(HERE, '..', '..', '..');\nconst readRepo = (...p) => readFileSync(join(ROOT, ...p), 'utf8');\nreadRepo("openspec/roadmap.md");` (p2, d2, double quotes). `x-inline-adr`: `readFileSync(join(HERE, '..', '..', '..', 'docs', 'adr', 'x-0001-a.md'), 'utf8');` (p3, d3). `x-inline-nested`: `readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "openspec", "config.yaml"), 'utf8');` (p3 with two nested levels). `x-imported`: `import { repoText } from './x-live-fixtures.mjs';\nrepoText('docs/adr', 'x-0002-b.md');\nrepoText('docs/adr/x-0003-c.md');` (d4, d5, through a module). The module `hook('x-live-fixtures.mjs')`, a key of `sources` but not of `tests`: `export const REPO = join(HERE, '..', '..', '..');\nexport const repoText = (...p) => readFileSync(join(REPO, ...p), 'utf8');`. The result equals `{ 'openspec/config.yaml': [x-inline-nested, x-root-segments], 'openspec/roadmap.md': [x-reader-slash], [ADR_X('0001-a')]: [x-inline-adr], [ADR_X('0002-b')]: [x-imported], [ADR_X('0003-c')]: [x-imported] }`, each value a sorted `hook(...)` path |
| T-4b | `exists` as in T-4a. The sources are these. `x-adr-gone`: `readFileSync(join(HERE, '..', '..', '..', 'docs', 'adr', 'x-0009-gone.md'), 'utf8');`. `x-adr-folder`: `const REPO_ROOT = join(HERE, '..', '..', '..');\nreaddirSync(join(REPO_ROOT, 'docs', 'adr'));`. `x-adr-variable`: `const REPO_ROOT = join(HERE, '..', '..', '..');\nfor (const name of names) readFileSync(join(REPO_ROOT, 'docs', 'adr', name), 'utf8');`. `x-two-up`: `readFileSync(join(HERE, '..', '..', 'openspec', 'config.yaml'), 'utf8');`. `x-other-root`: `const root = makeProject();\nreadFileSync(join(root, 'openspec', 'config.yaml'), 'utf8');`. `x-longer-name`: `const REPO_ROOT = join(HERE, '..', '..', '..');\nreadFileSync(join(REPO_ROOT, 'openspec', 'roadmap.mdx'), 'utf8');`. `x-plain-string`: `const key = 'openspec/config.yaml';\nconst adr = 'docs/adr/x-0001-a.md';`. The result equals `{}` |
| T-4c | `A` is `hook('x-a.test.mjs')`, `B` is `hook('x-b.test.mjs')`, `S` is `hook('x-slow.test.mjs')` and `D` is `ADR_X('0001-a')`. (r1) reads `{ 'openspec/config.yaml': [A, S] }`, files `{ 'openspec/config.yaml': [A] }`, slow `[S]`: exactly `` `${S} reads openspec/config.yaml and files["openspec/config.yaml"] of scripts/test-map.json leaves it out` ``. (r2) reads `{ [D]: [A, S] }`, files `{ [D]: [A] }`, slow `[S]`: `[]`. (r3) reads `{ [D]: [A] }`, files `{}`, slow `[]`: exactly the message for `A` and `D`. (r4) reads `{ 'openspec/roadmap.md': [A] }`, files `{ 'openspec/roadmap.md': [A, B] }`: `[]` (a key may list more). (r5) reads `{ [D]: [S] }`, files `{}`, slow `[S]`: `[]`. (r6) reads `{ 'openspec/roadmap.md': [A, S] }`, files `{}`, slow `[S]`: the messages for `A` then `S` |
| T-4d | The sources are every path of `suiteFiles(repoRoot)`, plus every fixtures module reached from them through `importedPaths` (a path that matches `FIXTURES_MODULE` and exists under `repoRoot`, followed through further imports), read from disk. `tests` is `suiteFiles(repoRoot)`, `exists` is `existsSync(join(repoRoot, path))`, and the map is `JSON.parse` of `scripts/test-map.json`. `liveKeyProblems({ reads, files: map.files, slow: map.slow })` equals `[]`. Its message is the problems joined by `; `, then `: list each reader under its document key of scripts/test-map.json; a slow test that reads an ADR stays out of the key, and an ADR only slow tests read is an EXCLUDED entry of test-map-documents.test.mjs`. Then, in turn: `reads['openspec/config.yaml']` includes `hook('compozy-driver.test.mjs')` (the inline form), `hook('specs-strict.test.mjs')` (a root join) and `hook('roadmap-board.test.mjs')` (a reader call); `reads['docs/adr/0046-train-head-gate.md']` includes `hook('train-head-gate.test.mjs')` (the slash ADR form, named by the read); and `reads['openspec/roadmap.md']` includes `hook('change-loop-remote-state-budget.test.mjs')` (a split part stays covered) |

**H-6 The map** (`scripts/test-map.json`, `files["openspec/config.yaml"]`). Four entries are added in
byte order. `plugins/openspec/hooks/compozy-driver.test.mjs` goes after `change-loop-remote-state-locate`,
`plugins/openspec/hooks/git-fake.test.mjs` after `delivery-models-archive`,
`plugins/openspec/hooks/roadmap-board.test.mjs` after `release-tags`, and
`plugins/openspec/hooks/specs-strict.test.mjs` after `roadmap-loop-upfront-board`. The last entry stays
`train-head-gate.test.mjs`, so no comma moves, and `git diff --numstat -- scripts/test-map.json` gives
`4	0	scripts/test-map.json`. The list then holds 18 entries. None of the four is in `slow`. These are
all the gaps the H-3 forms find on the tree at `7896195f`, measured with a read-only scratch run of the
same forms over `suiteFiles`:

- `openspec/config.yaml`: 17 readers, and the key of 14 misses the four above. `release-note.test.mjs`
  stays listed, though H-3 does not find it, because a key may list more.
- `openspec/roadmap.md`: 4 readers, all listed.
- 18 ADR files are read. Each of the 11 that have a key lists every fast reader found. The 7 without a
  key (0011, 0012, 0013, 0014, 0015, 0016, 0027) are read only by slow tests, and `EXCLUDED` of
  `test-map-documents.test.mjs` lists each of them.
- With p4 (review round 1, measured after 3.3): 18 readers of `openspec/config.yaml`, as p4 finds
  `release-note.test.mjs`, and 19 ADR files are read, the new one being ADR 0048, which
  `refused-commit.test.mjs` reads. No key misses a reader and the map does not change.

The ship-change skill key is not edited: H-1 finds `shipSkill` alone on the tree, and its callers are
already listed.

**H-7 The two pins of `plugins/openspec/hooks/test-suite.test.mjs`.** Each test's invariant is that the
live files' keys keep every live reader. The layer is the data of `scripts/test-map.json`, and the
suite is `test-suite`. Both assert inclusion, not equality.

- In the test `test-map-hub-links AC-1 AC-2 AC-3 AC-4 the repository's map links no slow test to a
  document, keeps the named documents' readers and the hubs' dropped links out, and has no empty list`,
  the array `readers['openspec/config.yaml']` gains `'compozy-driver'`, `'git-fake'`,
  `'roadmap-board'` and `'specs-strict'` at its end. The comment above it gains "and the four readers
  ship-change-skill-reader-map found (its proof/red-phase2-map.txt)".
- The constant `CONFIG_LIVE_READERS`, read by `fast-suite AC-8 the repository's map lists the scanners,
  the live files' readers and every agent file`, gains the same four stems at its end. Its comment gains
  the same words.

`partsOf` and `suiteStem` resolve each stem to one suite file, since none of them is in `SPLIT_PARTS`.
The other pins by key name hold as they are, checked with `git grep` on the base:

- `LIVE_FILES` of the hub-links test.
- `map.files['openspec/roadmap.md']` of `fast-suite AC-8`.
- The synthetic `'openspec/config.yaml'` keys of `test-suite.test.mjs` and `git-fake.test.mjs`, which
  build their own maps.
- `test-map-adr-amendments`, which pins `docs/adr/0017-a-change-state-is-derived-in-one-place.md` to
  `[roadmap-board.test.mjs]`, a key H-6 does not edit.

**H-8 Selection.** These selections were measured with `selectTests`, `sharedUses` and `suiteFiles` of
`scripts/test-suite.mjs` in a read-only script, on the base map. No test file was run. The own files of
phase 1 are `test-map-documents.test.mjs` and the change folder. They select 7 files in both tiers:
`git-seam`, `guard`, `specs-strict` (by the change folder's key `openspec/changes/`),
`test-map-documents`, `test-suite`, `test-tmp` and `unnumbered-adr-citations`, each `.test.mjs`. The own
files of the evidence gate add `guard.test.mjs`, `test-suite.test.mjs` and `scripts/test-map.json`.
They select the same seven plus `test-map-skills.test.mjs` (by the key `scripts/test-map.json`): 8 files
in both tiers, none of them slow.

**H-9 Estimate, risks, assumptions.** Estimate: optimistic 3 h, likely 4.5 h, pessimistic 6.5 h, of
which about 1 h is runs.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1, H-2 and T-1 to T-3 with E-1 (1.2, 1.4) | 1.2 | Testing | MEDIUM |
| phase 1 red, green and mutations (1.3, 1.5, 1.6) | 0.6 | Testing | LOW |
| H-3 to H-5 and T-4 (2.2, 2.4) | 1.3 | Testing | MEDIUM |
| H-6 map and H-7 pins (2.5) | 0.3 | Core | LOW |
| phase 2 red, green and mutations (2.3, 2.5, 2.6) | 0.8 | Testing | LOW |
| greps, scope, slot, base merge, gates (1.7, 1.8, 2.7 to 2.11) | 0.6 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| The siblings `tick-leftover-code-removal` and `guard-other-modes-crash` land first and move `guard.test.mjs`, or add a live read | MEDIUM × LOW | the block is placed by test names, not by lines, and edits no existing line; task 2.10 merges `origin/main` before the evidence gate and runs 2.5's named run again; a gap the merge brings is added to the key, and `proposal.md` and this file are edited in the same commit (CLAUDE.md) |
| The statement rule of H-1 misses a helper in another style | LOW × LOW | the limits are stated (AC-4); T-1 covers an arrow, a block function, `async` and `scripts/` |
| A fixture string of the new tests trips another scanner (document reads, the skill guard, the temporary-folder scan, unnumbered ADR citations) | LOW × MEDIUM | the H-5 fixture rules; T-4 asserts the `x-` ADR names are not on disk; the evidence gate selects `test-map-documents`, `test-tmp` and `unnumbered-adr-citations` |
| A test's own function named like a found helper counts as a reader | LOW × LOW | that only over-selects, and the H-1 comment says so |
| The machine is loaded, or a train's whole suite runs | MEDIUM × LOW | the run rules above and the slot; no criterion here is a time |

Assumptions: the suite runs on the fake git by default (ADR 0041). `--own-files` reads the uncommitted
paths (ADR 0036), so the gates see the edits before any commit. A change that edits only suite tests
and the map releases no pack, as `split-parts-guard-reach` did (`packs: []`). `scripts/check.py` reads
no line length of `.mjs` files. Dependencies: `specs-strict-map-every-spec` and `split-parts-guard-reach`,
both on the base.

### Test table

| AC | Variant | Proof |
|---|---|---|
| AC-1 | a test that calls a helper reading the skill directly, not in the key, fails naming it | task 1.6 MA-6 (the real key misses a new caller, E-2 names it); T-2 `s3` |
| AC-1 | a test that calls a helper reading through another exported helper | T-1 (`shipRow`, `shipLines`), T-2 (`s1`, `s2`); MA-2; MA-6 (`shipLines` calls `shipSkill`) |
| AC-1 | a new helper is found without editing the test | task 1.6 MA-6 on the real tree |
| AC-1 | no unexported helper, test file, module elsewhere or near name counts | T-1, T-2; MA-3, MA-4, MA-5 |
| AC-1 | the hardcoded form is gone and the tree still passes | task 1.4 grep; T-3, E-2 green (1.5); MA-1 |
| AC-2 | `openspec/config.yaml`, a fast reader outside the families missing | task 2.3 (the base map: T-4d names the four, `proof/red-phase2-map.txt`); T-4c r1 |
| AC-2 | `openspec/config.yaml`, a slow reader missing | task 2.6 MM-2; T-4c r1 (`S`); MB-9 |
| AC-2 | `openspec/roadmap.md`, a reader missing | task 2.6 MM-4 (slow, outside the families); T-4c r6 |
| AC-2 | an ADR file, a fast reader missing | task 2.6 MM-3; T-4c r3 |
| AC-2 | an ADR file, a slow reader not required | T-4c r2, r5; MB-8 |
| AC-2 | the forms p1 to p3 and d1 to d5 | T-4a (one source per form, all asserted by its one equality); MB-1 to MB-6 |
| AC-2 | no read from an ADR not on disk, a folder, a variable, two folders up, another root, a longer name, a plain string | T-4b (one source per case, all asserted by its one equality); MB-7, MB-10 |
| AC-2 | the message names the test and the key | T-4c r1, r3; the failing lines kept in `proof/red-phase2-map.txt` and `proof/mutations-phase2.txt` |
| AC-3 | every current reader is in its key | T-4 green after H-6 (2.5); the H-7 pins green (2.5); the evidence gate |
| AC-3 | `roadmap-board` and `specs-strict` in particular | T-4d's inclusions; the H-7 pins |
| AC-4 | the limit stated in both new comments | task 1.4 and 2.2 greps (`built at run time`) |
| AC-4 | the limit stated in `proposal.md` | the **Limit (AC-4)** item of `proposal.md` |

## 1. The skill's helpers, derived (phase 1)

- [x] 1.1 Conductor: when `origin/main` has moved past `7f88c314` in the loop's own fetch, merge it into the branch before the implementer starts. A merge that touches one of the four files above, `deliver-check-archive-fixtures.mjs` or `plugins/openspec/skills/ship-change/SKILL.md` redoes the H-6 and H-8 measures before any code; a figure that changes is a plan revision (ADR 0052 decision 3). Check: `git status --short` shows no unmerged path.
- [x] 1.2 In `plugins/openspec/hooks/test-map-documents.test.mjs`, write T-1, T-2 and T-3 after E-2, and the E-1 edit of H-2 (its `shipRoot` module and comment line), and nothing else yet (AC-1). Check: `node --check plugins/openspec/hooks/test-map-documents.test.mjs` exits 0; `grep -c "^test('ship-change-skill-reader-map AC-1 " plugins/openspec/hooks/test-map-documents.test.mjs` prints `3`, which counts the three new test names and nothing else.
- [x] 1.3 The red half (AC-1): `env TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^(ship-change-skill-reader-map|specs-strict-map-every-spec) AC-" plugins/openspec/hooks/test-map-documents.test.mjs`, saved as `proof/red-phase1.txt`. It is expected to fail; it is no gate, and its evidence row reads "pass: red on the base as the plan expects" with the numbers. Check: `# exit 1`, a line starting `suite: 1 files, 5 tests, 2 pass, 3 fail`, and the three failing tests are T-1 to T-3 (`skillHelpers` is not defined).
- [x] 1.4 Write `skillForms`, `skillHelpers` and the `skillReaders` edit of H-1 and H-2, with their comments and the header's `Invariant:` words (AC-1, AC-4). Check: `node --check` of the file exits 0; `grep -n "folder === 'ship-change'" plugins/openspec/hooks/test-map-documents.test.mjs` prints nothing; `grep -c "built at run time" plugins/openspec/hooks/test-map-documents.test.mjs` prints `2` (the header's `Limits:` line and the `skillHelpers` comment; it printed `1` at the base).
- [x] 1.5 The green half (AC-1): the 1.3 command again, saved as `proof/green-phase1.txt`. Check: `# exit 0` and a line starting `suite: 1 files, 5 tests, 5 pass, 0 fail`.
- [x] 1.6 The mutations (AC-1). For each one, edit, run the 1.3 command, then undo, saving each run as one section of `proof/mutations-phase1.txt` headed with its edit. Each run is expected to fail; none is a gate, and each evidence row reads "pass: red under <id> as the plan expects". MA-1: `skillReaders` leaves out the helper call forms, and T-2, T-3, E-1 and E-2 fail. MA-2: `skillHelpers` stops after the direct pass, and T-1 and T-2 fail. MA-3: every statement counts as a helper, exported or not, and T-1 and T-2 fail (`hidden`). MA-4: the `.test.mjs` files are scanned as modules, and T-1 fails (`inTest`). MA-5: `docs` joins `plugins` and `scripts` as a folder of modules, and T-1 fails (`outside`). MA-6, on the real tree: after the `shipSkill` line of `plugins/openspec/hooks/deliver-check-archive-fixtures.mjs`, add the line `export const shipLines = () => shipSkill().split('\n');`, and at the end of `plugins/openspec/hooks/archive-links.test.mjs` add the line `shipLines();`. The test file runs in neither run. Only E-2 fails, and its message holds `plugins/openspec/hooks/archive-links.test.mjs reads the skill and the key leaves it out`. Check: each section shows `# exit 1` and exactly the failing tests named; after the last undo, `git status --short -- plugins/openspec/hooks/deliver-check-archive-fixtures.mjs plugins/openspec/hooks/archive-links.test.mjs` prints nothing, and the 1.5 command passes again.
- [x] 1.7 Conductor: tell the coordinator `WAITING SLOT` and wait for the slot. Check: the slot is granted.
- [x] 1.8 Gate: `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --direct --concurrency=3` green, then its second part as its own literal command line, `python3 scripts/check.py`, which prints `all checks passed` (AC-1, AC-4). Each part is its own `pass` row in `evidence.md`. The first part's `tier: direct` line, its `selected` lines (the 7 files of H-8), its `suite:` line and its exit line are saved as `proof/gate-phase1.txt`.

## 2. The live documents' readers, and their keys (phase 2)

- [x] 2.1 Before any edit of `guard.test.mjs`, `git grep -n "ship-change-skill-reader-map AC-2\|liveDocumentReads\|liveKeyProblems\|INLINE_ROOT_JOIN\|LIVE_DOCUMENT" -- plugins scripts` prints nothing, so the new names are free, and the result goes to `proof/greps.txt`. Check: the grep printed nothing.
- [x] 2.2 In `plugins/openspec/hooks/guard.test.mjs`, write the H-5 block's comment lines, `INLINE_ROOT_JOIN` and `LIVE_DOCUMENT` as declared constants, and the test T-4 with its four parts. `liveDocumentReads` and `liveKeyProblems` get no body yet: each throws `new Error('not written')` (AC-2, AC-4). Check: `node --check plugins/openspec/hooks/guard.test.mjs` exits 0; `grep -c "^test('ship-change-skill-reader-map AC-" plugins/openspec/hooks/guard.test.mjs` prints `1`, which counts the one new test name and nothing else; `grep -c "built at run time" plugins/openspec/hooks/guard.test.mjs` prints `1` (`0` at the base); `git diff -U0 -- plugins/openspec/hooks/guard.test.mjs | grep -c "^-[^-]"` prints `0`, so no existing line is edited.
- [x] 2.3 The red halves (AC-2, AC-3), each saved as its own file. (a) `env TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^ship-change-skill-reader-map AC-" plugins/openspec/hooks/guard.test.mjs`, as `proof/red-phase2-tests.txt`. Check: `# exit 1`, a line starting `suite: 1 files, 1 tests, 0 pass, 1 fail`, and the error is `not written`. (b) Write the bodies of `liveDocumentReads` and `liveKeyProblems` as H-3 and H-4 state, then the same command, as `proof/red-phase2-map.txt`. Check: `# exit 1`, a line starting `suite: 1 files, 1 tests, 0 pass, 1 fail`, and the failing assertion is T-4d's first one, so T-4a to T-4c passed. Its message names exactly four problems, one for each of `compozy-driver`, `git-fake`, `roadmap-board` and `specs-strict` (each `plugins/openspec/hooks/<stem>.test.mjs reads openspec/config.yaml and files["openspec/config.yaml"] of scripts/test-map.json leaves it out`). This is the measure of H-6 made by the test itself. Neither run is a gate, and each evidence row reads "pass: red on the base as the plan expects". A fifth problem, or a missing one, stops the task: the session escalates before any map edit.
- [x] 2.4 Check that H-5 holds after 2.3: `git diff -U0 -- plugins/openspec/hooks/guard.test.mjs | grep -c "^-[^-]"` prints `0`, and `git diff --stat` names, outside the change folder, only `test-map-documents.test.mjs` and `guard.test.mjs`. Check: those two outputs.
- [x] 2.5 Edit `scripts/test-map.json` as H-6 states and `plugins/openspec/hooks/test-suite.test.mjs` as H-7 states (AC-3). Then run the 2.3 command, and `env TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^(test-map-hub-links AC-1 AC-2 AC-3 AC-4 the repository.s map links|fast-suite AC-8 the repository.s map lists)" plugins/openspec/hooks/test-suite.test.mjs`, one after the other, as two sections of `proof/green-phase2.txt`. Check: `git diff --numstat -- scripts/test-map.json` prints `4	0	scripts/test-map.json`; `node -e "const m = require('./scripts/test-map.json'); const l = m.files['openspec/config.yaml']; console.log(l.length, l.every((x, i) => i === 0 || l[i - 1] < x))"` prints `18 true`; the first section shows `# exit 0` and a line starting `suite: 1 files, 1 tests, 1 pass, 0 fail`; the second shows `# exit 0` and a line starting `suite: 1 files, 2 tests, 2 pass, 0 fail`.
- [x] 2.6 The mutations (AC-2). For each one, edit, run the first 2.5 command, then undo, saving each run as one section of `proof/mutations-phase2.txt` headed with its edit. Each run is expected to fail; none is a gate, and each evidence row reads "pass: red under <id> as the plan expects".
  - MB-1: p3 is left out of the prefixes. T-4a fails.
  - MB-2: d1 is left out. T-4a fails.
  - MB-3: d2 is left out. T-4a fails.
  - MB-4: d3 is left out. T-4a fails.
  - MB-5: d4 is left out. T-4a fails.
  - MB-6: d5 is left out. T-4a fails.
  - MB-7: the `exists` check is left out. T-4b fails.
  - MB-8: the slow exception for an ADR is left out. T-4c fails (r2).
  - MB-9: the slow exception also skips the live files. T-4c fails (r1).
  - MB-10: d1 and d2 no longer need the closing quote right after the file name. T-4b fails (`roadmap.mdx`).
  - MM-2: remove `plugins/openspec/hooks/stage-models-spend.test.mjs`, a slow test, from `files["openspec/config.yaml"]`. T-4d fails, and its message names that test and that key.
  - MM-3: remove the key `docs/adr/0046-train-head-gate.md` and its list. T-4d fails, and its message names `plugins/openspec/hooks/train-head-gate.test.mjs` and that key.
  - MM-4: remove `plugins/openspec/hooks/change-loop-post-merge.test.mjs`, a slow test outside the families, from `files["openspec/roadmap.md"]`. T-4d fails, and its message names that test and that key.

  Check: each section shows `# exit 1`, and its failing assertion's message starts with the part named (the parts run in order, so the first part a mutation breaks is the one reported). After the last undo, `git diff --numstat -- scripts/test-map.json` prints `4	0	scripts/test-map.json` again, and the 2.5 commands pass again.
- [x] 2.7 The greps of the project's Existing tests rule, saved with their commands under `proof/greps.txt`: `git grep -n "shipSkill" -- plugins scripts`, and `git grep -nE "files\[['\"]openspec/(config\.yaml|roadmap\.md)['\"]\]|CONFIG_LIVE_READERS|LIVE_FILES" -- plugins scripts`. Check, for the first grep: the hits are the declaration in `deliver-check-archive-fixtures.mjs`, the imports and calls in `deliver-check-archive-review-fix.test.mjs` and `deliver-check-archive-summary.test.mjs`, and lines of `test-map-documents.test.mjs`: the E-1 rows and comment, the E-2 assertion message, the T-1 fixture `a-fixtures.mjs`, the T-2 fixture `n1-import-only`, and the T-3 name and assertion. The T-3 name, a new test name, is among the expected hits. Check, for the second grep: no hit asserts the exact list of a live key, and the hits of `test-suite.test.mjs` are the H-7 pins and `LIVE_FILES`.
- [x] 2.8 The scope: `git diff --name-only origin/main` and `git status --short`, saved as `proof/scope.txt`. Check: outside `openspec/changes/ship-change-skill-reader-map/`, the paths are exactly the four of the preamble; `grep -rn "/home/\|/Users/" openspec/changes/ship-change-skill-reader-map/proof/` prints nothing.
- [x] 2.9 Check that no fixture trips the documents scanner: `env TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-map-documents.test.mjs`, saved as a section of `proof/green-phase2.txt`. Check: `# exit 0`, a line starting `suite: 1 files, 15 tests, 15 pass, 0 fail` (12 tests at the base plus T-1 to T-3).
- [x] 2.10 Conductor: tell the coordinator `WAITING SLOT`, wait for the slot, and merge `origin/main` right before the gate when the base moved (the siblings `tick-leftover-code-removal` and `guard-other-modes-crash` among it). A conflict in `guard.test.mjs` goes to the tdd-implementer at once and keeps both sides. After a merge, run the first command of 2.5 again into `proof/green-phase2.txt`. A gap that the merge brings is added to its key, and `proposal.md` and this file are edited in the same commit. Check: the slot is granted, `git status --short` shows no unmerged path, and the rerun shows `# exit 0`.
- [x] 2.11 Gate: `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --concurrency=3` green, then its second part as its own literal command line, `python3 scripts/check.py`, which prints `all checks passed` (AC-1 to AC-4). This is the evidence gate. Each part is its own `pass` row in `evidence.md`. The first part's `selected` lines (the 8 files of H-8), its `suite:` line and its exit line are saved as `proof/gate-evidence.txt`. That file is made again after every base merge that stales the evidence.

## 3. Review round 1 fixes

Every run goes through the run rules above (slot, `--concurrency=3`, extracted lines only).

- [x] 3.1 Test rows first (AC-1, AC-2, AC-4). In `plugins/openspec/hooks/guard.test.mjs`, T-4 gains these sources. T-4a: `x-inline-reader` (`const repoFile = (path) => readFileSync(join(HERE, '..', '..', '..', path), 'utf8');` then a `repoFile('docs/adr/x-0001-a.md')` call, p4), `x-inline-resolve` (a `resolve(HERE, '..', '..', '..', ...)` read, p3) and `x-two-hop` (a reader declared two fixtures modules away). T-4b, each a static form that is not read and is stated as a limit: a `new URL('../../../openspec/config.yaml', ...)` read, a template string path, a `'../../..'` single segment, a folder constant and `'adr/<name>.md'` as one segment. In `plugins/openspec/hooks/test-map-documents.test.mjs`, the T-1 modules and expected list gain an `export let` reader, an `export function*` reader and an exported non-reader directly before an unexported reader. Check: `node --check` of both files exits 0.
- [x] 3.2 The red half: the 2.3 command and the 1.3 command, saved as `proof/red-phase3.txt`. Check: the guard run fails in T-4a on the `x-inline-reader` row only; the skill-test run passes, because its new rows pin behaviour the code already has (each is proved by its mutation in 3.4).
- [x] 3.3 Write p4 in `plugins/openspec/hooks/guard.test.mjs`, and state the new limits in both comments: the static forms of T-4b in the guard's comment; a local `export { name }` list, `export default`, a path held in an unexported constant and a caller through an import alias in the skill guard's comment. Check: the 2.3 and 1.3 commands exit 0, saved as `proof/green-phase3.txt`; `git diff --numstat -- scripts/test-map.json` against the branch prints nothing, so p4 finds no new gap.
- [x] 3.4 The mutations, saved as `proof/mutations-phase3.txt`, each red and each undone: MB-11 p4 left out (T-4a), MB-12 the `resolve` arm left out (T-4a), MB-13 the fixtures closure cut to direct imports (T-4a), MA-7 the `export let` arm left out (T-1), MA-8 the `function*` arm left out (T-1), MA-9 `const` left out of the statement starts (T-1).
- [ ] 3.5 Conductor: the slot, then the evidence gate of 2.11 again, saved over `proof/gate-evidence.txt`, and `python3 scripts/check.py`.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- The pr-verifier writes `evidence.md` from the proof files and the test table above. The gate parts
  are each their own `pass` row, and each red run's row reads as its task says.
- The pull request body lists AC-1 to AC-4 with their proof, and `release.md` (`packs: []`) is read by
  the delivery: no version, no `CHANGELOG.md` entry, no ADR number.
- The archive ticks both lines of `openspec/roadmaps/suite.md` that this change delivers:
  `ship-change-skill-reader-map` and `live-reader-guard-outside-families`.
- The retro notes the possible cleanup of moving the live-read derivation out of `guard.test.mjs` into
  a module (requirements.md, assumption 2). It is not a roadmap line.
- The retro also proposes a follow-up on `delivery.live`: 11 of the 18 readers of
  `openspec/config.yaml` are outside it, which the Review trigger of ADR 0044 names (7 of 14 before
  this change). It notes the review nits left open: a comment above a declaration belongs to the
  statement before it, and `liveDocumentReads` repeats the walk of `liveReaders`.
- No whole suite and no real-git run in this change: the train runs the whole suite on real git at the
  merge.
