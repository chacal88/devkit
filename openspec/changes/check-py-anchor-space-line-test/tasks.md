<!-- devkit-stage tasks result=passed attempt=2 commit=8b10f9bbe2e78b933d325ea6e561c489665b847c -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `check-py-anchor-space-line-test` · Date: 2026-12-13 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [proposal.md](proposal.md), [release.md](release.md)).

After the owner's plan approval, the plan files (`proposal.md`, `tasks.md`, `release.md`) are not
edited but for ticks: each task's box is ticked in this file when the task is done, the loop reads the
ticks here, and a tick does not make the approval stale, while any other edit of a plan file does
(ADR 0052 decision 3).

In this file a home folder's owner is written `<name>` or `<login>`, never a real name: the plan files
live under `openspec/changes/`, which `scripts/check.py` reads.

## How

Every edit is named by its function, constant, key or test name. Each item names the invariant, the
layer that owns it and the suite it lives in (CLAUDE.md working rule). Tasks 1.1 to 1.8 are the
implementer's and run no test; every task that runs a test (1.9 to 1.12, 2.3) is the conducting
session's, under the slot the coordinator grants.

- H-1 Anchor line (AC-1 to AC-3). `plugins/openspec/hooks/guard.test.mjs`, the test `check.py panel
  parity: a deliver-check.mjs that ends at the locateChange anchor is a NOT_IDS problem, named`.
  Invariant: a `deliver-check.mjs` whose anchor is followed by nothing but blank lines, a line of
  spaces among them, is the named `NOT_IDS` problem, never `copy of NOT_IDS differs` and never a
  crash. Layer: `scripts/check.py#check_panel_parity`, run as a process through `parityProblem`.
  Suite: guard. Exactly two lines of the test change:
  - the comment, the test body's first line, becomes
    `  // V1: the anchor is the last line, no line break after it. V2: one final line break and nothing else. V3: two line breaks and nothing else. V4: a line break and a line of spaces, nothing else.`
  - the loop list, the line that opens the `for (const edit of` loop, becomes
    `  for (const edit of [cut, (t) => cut(t) + '\n', (t) => cut(t) + '\n\n', (t) => cut(t) + '\n   ']) {`
  Why V4 is red without `.strip()`: V4 gives `after == ['   ']`, a truthy string, so the `elif`
  compares the names of `after[0]` (none) with `NOT_IDS` and reports
  `copy of NOT_IDS differs from plugins/openspec/hooks/deliver-check.mjs#locateChange`; V1 to V3 give
  only empty strings and stay named.
- H-2 `dashed-home-boundary-gaps` (AC-4). Invariant: a dashed home folder name (`-Users-<name>`,
  `-home-<name>`) after a literal backslash-n, `[`, `{`, `,`, `|` or `*`, or with a name that starts with
  a digit, in a file under `openspec/changes/`, fails `scripts/check.py` with its path and line; the
  `<name>` form after the same boundaries passes. Layer: `scripts/check.py#HOME_SLUG`, read by
  `check_changes_home_path`, run as a process on a scratch root. Suite: check-home-path.
  - `HOME_SLUG` becomes this one line (the boundary class gains `\[`, `{`, `,`, `|`, `*`, and a `\\n`
    alternative, a backslash followed by `n`, comes after `^`):

    ```
    HOME_SLUG = re.compile(r"(?:(?:^|\\n|[ \t\"'`=:(/\[{,|*])|(?<=[a-z0-9]-))-(?:users|home)-[a-z0-9]", re.I)
    ```

  - its comment's list of name starts becomes "the line's start, a literal backslash-n (a line break
    written inside a JSON or log string), a space, a tab, a quote, a backtick, =, a colon, (, /, [, {,
    a comma, | or *", and keeps its sentence on a slug inside a slug and its three negatives.
  - `plugins/openspec/hooks/check-home-path.test.mjs`: after the test `archive-project-slug-scrub N-5
    a bare dashed home word passes the check`, new tests built from `NAME`, as the file's comment asks,
    each through `assertRefusedLine` (or `assertPassedLine` for N-1):
    `dashed-home-boundary-gaps B-1 a dashed slug after a literal backslash-n fails the check` (the line
    `see`, a backslash, `n`, then `-Users-` and the name and `-x`);
    `dashed-home-boundary-gaps B-2 a dashed slug after an opening bracket fails the check` (`see [`
    then the slug and `]`);
    `dashed-home-boundary-gaps B-3 a dashed slug after an opening brace fails the check` (`see {` then
    the slug and `}`);
    `dashed-home-boundary-gaps B-4 a dashed slug after a comma fails the check` (`a,` then the slug);
    `dashed-home-boundary-gaps B-5 a dashed slug after a pipe fails the check` (`a|` then the slug);
    `dashed-home-boundary-gaps B-6 a dashed slug after an asterisk fails the check` (`see *` then the
    slug);
    `dashed-home-boundary-gaps B-7 a dashed slug whose name starts with a digit fails the check` (`see `
    then `-Users-` followed by the digit `1`, `NAME` and `-x`);
    `dashed-home-boundary-gaps N-1 a dashed slug written with <name> after each new boundary passes the check`
    (the B-1 to B-6 lines with `<name>` in place of the name, each through `assertPassedLine`).
  - the header's run line, the file's first line, adds `dashed-home-boundary-gaps` to its
    `--test-name-pattern` alternatives.
  - A scratch evaluation at the plan base found, for each of the seven parts (the `\\n` alternative,
    the five class characters and the `0-9` of the name class), that removing it leaves exactly its own
    B case unmatched, and that the new pattern refuses no line under `openspec/changes/` that the old
    one passed. B-7 is green at the base too: the digit is already in the name class, and the case pins it.
- H-3 `dashed-home-login-outside-changes` (AC-5). Invariant: the spec's machines example and the
  fixtures of the machines tests hold a neutral home path, and the tests keep their verdicts. Layer:
  spec text and `roadmap-loop.mjs#parseMachines` with the command replies, as before. Suite:
  roadmap-loop-upfront-check and specs-strict.
  - `openspec/specs/roadmap-coordination/spec.md`, the requirement "The person's machines setting",
    its scenarios "An entry that lacks a field", "Not a list" and "Read entries": each of the four
    occurrences of `/home/<login>/repos/devkit` gets the user name `me` in place of the login, so the
    path reads `/home/` then `me/repos/devkit` (written in two parts here, since `scripts/check.py`
    reads this file; `me` is the user name `docs/openspec-flow.md` already uses in its example of this
    setting). No other text of the spec changes.
  - `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`, the tests `remote AC-7 machines:
    unset, empty, [] and a placeholder read as unset` (the `entry` constant) and `remote AC-7 machines:
    an entry without a field is refused naming it, and nothing is written` (the `bad(...)` argument of
    the `machines-unreadable` case and the `incomplete` constant): the same rewrite, three strings. No
    assertion changes: `parseMachines` checks only that `folder` is absolute, and the replies name the
    entry's host, never its folder.
- H-4 `removed-reader-prose-nits` (AC-6). Invariant: the scan names every "the conductor's" and
  "conductor reads" outside the two live forms, and the map's `docs/openspec-flow.md` key keeps this
  test. Layer: the pure readers `trailingComment`, `commentBlocks` and `proseHits` of
  `plugins/openspec/hooks/removed-reader-prose.test.mjs`, and `scripts/test-map.json` read by the
  `test-map-hub-links` test. Suites: removed-reader-prose and test-suite.
  - `PHRASES`, the excuse of `the conductor's`: `(folded, at) => folded.startsWith("the conductor's tick", at)`
    becomes `(folded, at) => /^the conductor's tick\b/.test(folded.slice(at))`.
  - the header's "Limits of the comment reader" sentence adds: a `//` with no whitespace before it is
    not read as a comment, and a line inside a template literal that starts with `/*` is read as the
    start of a block comment. Comment only.
  - new tests, after `removed-reader-prose AC-1 a string literal of a script is not read`:
    `removed-reader-prose-nits R-1 the excuse of the conductor's tick ends at a word boundary, so the conductor's ticket is a hit`
    (`// the conductor's ticket` through `scriptHits` and the same text through `docHits`, each one hit
    holding `the conductor's ticket`);
    `removed-reader-prose-nits R-2 an escaped quote keeps a string open, so a // inside it is no comment and the trailing comment after it is read`
    (the script line `const Q = "a \" // the conductor's reason"; // ok` gives no hit, and the line
    `const Q = "a \" b"; // the conductor's reason` gives one hit holding `the conductor's reason`;
    written in the test as JavaScript literals whose text is those lines);
    `removed-reader-prose-nits R-3 a block holding roadmap conductor reads and a bare conductor reads is one hit`
    (`// the roadmap conductor reads it, and the conductor reads it` through `scriptHits` and through
    `docHits`, each one hit holding `the conductor reads it`).
    A scratch evaluation of copies of the readers at the plan base gave: R-1 one hit with the new excuse
    and none with the old; R-2 no hit and one hit with the backslash skip, one hit and no hit without it;
    R-3 one hit, and none under the R-3 mutation of task 1.11.
  - `plugins/openspec/hooks/test-suite.test.mjs`, the test `test-map-hub-links AC-1 AC-2 AC-3 AC-4 the
    repository's map links no slow test to a document, keeps the named documents' readers and the hubs'
    dropped links out, and has no empty list`: the `readers` entry `'docs/openspec-flow.md'` becomes
    `['guard', 'review-round', 'status-line', 'removed-reader-prose']`. `scripts/test-map.json` already
    lists the file under that key.
- H-5 `conducted-parity-malformed-first` (AC-7). Invariant: the guard's file-only `conductedOf` and the
  loop's `isConducted(readRun(file))` agree on a run whose first item is malformed and whose second is
  whole (conducted). Layer: `guard.mjs#conductedOf` (`wholeItem`), `run-file.mjs#readRun` (its
  `readSessions` keeps whole items) and `run-file.mjs#isConducted`. Suite: guard.
  - the test `roadmap-loop-sessions-nits T3 conductedOf and isConducted agree on an item that is no
    object, a key that is no change id and a malformed item beside a whole one`: its `agreeOnRunFiles`
    list gains `['a malformed item before a whole one', { items: { a: { ...entry, marker: 'abc' }, b: entry } }, true]`.
    The test's name does not change.
  - Why the loop-side mutation sits in `readSessions`: `isConducted` counts the items `readRun` kept,
    and `readSessions` is where those items are read; a first-item-only read there is what would make
    the loop's predicate read only the first item.
- H-6 `root-constant-same-line` (AC-8). Invariant: `rootConstants` names each constant declared three
  folders up, wherever its declaration sits on the line, and only it. Layer: the pure `ROOT_CONSTANT`
  pattern of `guard.test.mjs`, used by `liveReaders`. Suite: guard.
  - `ROOT_CONSTANT` becomes this one line (each branch's declaration prefix also takes a comma, a
    second declarator, and the call's arguments are a balanced run of up to two nested parentheses
    instead of `[^\n]*?`, so a match never runs on into a later declaration):

    ```
    const ROOT_CONSTANT = /(?:\b(?:const|let|var)\s+|,\s*)([A-Za-z_$][\w$]*)\s*=\s*(?:join|resolve)\((?:[^()\n]|\((?:[^()\n]|\([^()\n]*\))*\))*?(?:,\s*(['"])\.\.\2){3}\s*\)|(?:\b(?:const|let|var)\s+|,\s*)([A-Za-z_$][\w$]*)\s*=\s*(?:fileURLToPath\()?new URL\((['"])\.\.\/\.\.\/\.\.\/?\4/g;
    ```

  - a one-line comment above it says how a root is found (its own declaration, a second declarator
    included, and a balanced argument run).
  - new tests, after `split-parts-guard-reach AC-4 rootConstants: a constant made from a new URL three
    folders up is a root, and one two folders up is not`:
    `root-constant-same-line R-1 rootConstants: a root declared as a second declarator is found, with join and with new URL`
    (`const HERE = here(), ROOT = join(HERE, '..', '..', '..');` gives `['ROOT']`, and
    `const HERE = here(), BASE = new URL('../../../', import.meta.url);` gives `['BASE']`);
    `root-constant-same-line R-2 rootConstants: a root declared after another declaration on the same line is found, and the earlier constant is not`
    (`const HERE = join(x, 'a'); const ROOT = join(HERE, '..', '..', '..');` gives `['ROOT']`).
  - A scratch evaluation at the plan base gave: the old pattern `[]`, `[]` and `['HERE']` on those three
    lines, the new one `['ROOT']`, `['BASE']` and `['ROOT']`; the eight lines of the two existing
    rootConstants tests give the same result under both; and in each of the 161 `.mjs` files under the
    four suite folders (34 of them with a root) the new pattern finds the same roots as the old one, so
    the `split-parts-loose-ends AC-4 live readers` test keeps its four readers.
- H-7 `fixtures-key-floor-nits` (AC-9). Invariant: the map's `scripts/test-suite.mjs` key keeps
  `guard.test.mjs`; the floor finds the fixtures modules of every suite folder, and its folder list is
  the runner's. Layer: `scripts/test-map.json` `files`, and the pure helpers `fixturesModules`,
  `fixturesKeyFloor` of `guard.test.mjs` with `sharedUses` and `suiteFiles` of `scripts/test-suite.mjs`.
  Suite: guard.
  - the choice of the folder list. `SUITE_FOLDERS` of `scripts/test-suite.mjs` is not exported.
    Exporting it would make `scripts/test-suite.mjs` an own file, whose map key selects 15 tests (9 of
    them slow); the phase gate's selection would grow from 14 to 25 files (10 slow) and the evidence
    gate's from 27 to 29, as computed from `scripts/test-map.json` with the runner's `selectTests` at
    the plan base. The plan takes the other way: `guard.test.mjs` keeps its own copy,
    `SUITE_TEST_FOLDERS` (`plugins/openspec/hooks`, `plugins/openspec/skills/devkit/scripts`,
    `plugins/core/skills/review-change/scripts`, `plugins/compozy/kit/scripts`), pinned against the
    runner's own list by F-4, which reads the `const SUITE_FOLDERS = [...]` literal from the source of
    `scripts/test-suite.mjs`; the runner is not edited, but for the M-20 red run, which an edit puts back.
  - `fixturesModules(names, shared)` gains a third parameter, `folder = 'plugins/openspec/hooks'`,
    which prefixes each name in place of the fixed folder, and tests `FIXTURES_MODULE` on the name's
    last segment; with two arguments it gives what it gives today, so the test
    `fixtures-test-map-importers AC-2 fixturesModules: ...` does not change.
  - a new helper `suiteFixturesModules(root, shared)`: for each folder of `SUITE_TEST_FOLDERS`, the
    names of a recursive listing of that folder under `root` (a missing folder gives none,
    `node_modules` is skipped), through `fixturesModules` with that folder; sorted.
  - the test `fixtures-test-map-importers AC-2 AC-3 fixtures keys: ...` builds its `modules` with
    `suiteFixturesModules(repoRoot, map.shared)` in place of `fixturesModules(readdirSync(here), map.shared)`;
    its assertions do not change (every fixtures module of the tree is in `plugins/openspec/hooks`
    today, none in a subfolder).
  - new tests:
    after `split-parts-guard-reach AC-1 the map key of scripts/test-map.json lists guard.test.mjs, which is no slow test`,
    `fixtures-key-floor-nits F-1 the scripts/test-suite.mjs key of scripts/test-map.json lists guard.test.mjs, which imports the runner`;
    after the fixtures keys test,
    `fixtures-key-floor-nits F-2 suiteFixturesModules: a -fixtures.mjs module in each suite folder is a module, and one outside the suite folders or a shared helper is not`
    (a scratch root from `tmpFolder('devkit-floor-')` with one `<x>-fixtures.mjs` in each of the four
    folders, one under `plugins/panel/`, and `plugins/openspec/hooks/test-fixtures.mjs` given as shared),
    `fixtures-key-floor-nits F-3 fixtures keys: a fixtures module in another suite folder whose key misses its importer fails the floor`
    (a scratch root with `plugins/compozy/kit/scripts/k-fixtures.mjs` and a `k.test.mjs` beside it that
    imports it; `sharedUses` over `suiteFiles` of that root gives the importer, and `fixturesKeyFloor`
    with no key names `has no map key`, and with a key that lists the importer names nothing), and
    `fixtures-key-floor-nits F-4 SUITE_TEST_FOLDERS equals the SUITE_FOLDERS literal of scripts/test-suite.mjs, both ways`
    (reads `scripts/test-suite.mjs` from `repoRoot`, finds the `const SUITE_FOLDERS = [...]` literal at
    a line start, and fails with the message `scripts/test-suite.mjs: no const SUITE_FOLDERS = [...] literal`
    when it is not found; the quoted entries of the literal, sorted, equal `SUITE_TEST_FOLDERS`, sorted,
    and the failure message names the folders missing on each side). A folder the runner gains, with or
    without a test in it yet, fails F-4.
- H-8 `guard-crash-exit-nits` (AC-10). Invariant: a crash of the `bash` mode writes one `devkit guard:`
  line, whatever the internal message; the flow page says a defect may refuse every command or some.
  Layer: the `bash` branch of the dispatch under `isMain()` in `guard.mjs` (its `.catch`), and the
  Troubleshooting table of `docs/openspec-flow.md`. Suite: guard (the page's readers are the gates'
  `docs/openspec-flow.md` selection).
  - the comment above the test `guard bash dispatch: a crash judging a devkit project's train pull
    request from a session outside devkit stays exit 1 (the declared limit)`: `(ADR guard-bash-crash-fails-closed)`
    becomes `(ADR 0058)`. ADR 0058 is `docs/adr/0058-guard-bash-crash-fails-closed.md`, numbered at
    train 121.
  - the Troubleshooting row of `docs/openspec-flow.md` that starts "Every shell command refused with a
    `devkit guard:` line" becomes: first cell "Shell commands refused, every one or only some, with a
    `devkit guard:` line that names an error and no rule"; second cell "The `bash` hook failed on its own
    error in a project that opted in, or where it cannot tell (ADR 0058, as a working Markdown link to `adr/0058-guard-bash-crash-fails-closed.md`)):
    a defect may fail on every command or only on the commands that reach it"; third cell unchanged.
    The row's link, today written without its brackets, becomes a working Markdown link, which
    `python3 scripts/check.py` checks. No test pins the row's old text (grep of the test files at the
    plan base).
  - the tests `guard bash dispatch: a synchronous error in a project that adopted devkit exits 2, under
    devkit and under devkit-lite`, `guard bash dispatch: a crash in a folder with no project root stays
    exit 1` and `guard bash dispatch: a crash in a project that did not adopt devkit stays exit 1, with no
    config.yaml and with another schema`: each `assert.equal(r.err, 'devkit guard: cmd.split is not a function\n', ...)`
    becomes `oneGuardLine(r.err, <what>)`, with the loop's `config` (or `'no project root'`) as `<what>`.
    `oneGuardLine` asserts the `devkit guard: ` prefix, no stack line, and exactly one line ended by its
    newline. The numeric command that provokes the crash stays.
- H-9 Runs. Every suite run takes `env TMPDIR=/var/tmp/as` (`mkdir -p /var/tmp/as` first), runs with
  `--concurrency=3`, as a background command of the tool and never with a shell `&`, and never while
  `/var/tmp/devkit-suite/whole-suite.lock` exists (checked again after the run). A mutation is applied
  with the Edit tool and put back with the Edit tool (the inverse replacement), never with
  `git checkout`, `git restore`, `git reset` or `git stash`, one mutation at a time, each put back
  before the next; after the last one `git diff -- plugins/openspec/hooks/guard.mjs plugins/openspec/hooks/run-file.mjs scripts/test-map.json scripts/test-suite.mjs`
  prints nothing, and `git diff -- scripts/check.py` shows only the H-2 edit.
- H-10 Proof files (CONTRIBUTING.md). A file under `proof/` holds extracted lines only: per run, a line
  `# <command> at <git rev-parse HEAD>`, a line `# mutation: <file>, <function or key>: <old text> -> <new text>`
  for a red run, the failing test names, the `tier:`, `selected` and `suite:` lines where the run prints
  them, and a line `# exit <code>`, with the home folder written `~`. The raw output is saved outside the
  repository (under `/var/tmp/as-raw/`) and extracted from there. After each proof file,
  `grep -rnF "$HOME" openspec/changes/check-py-anchor-space-line-test/proof/` prints nothing.
- H-11 The selections, computed from `scripts/test-map.json` with the runner's own `selectTests`,
  `sharedUses` and `suiteFiles` at the plan base, for the own files `docs/openspec-flow.md`,
  `openspec/specs/roadmap-coordination/spec.md`, `plugins/openspec/hooks/check-home-path.test.mjs`,
  `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/hooks/removed-reader-prose.test.mjs`,
  `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`,
  `scripts/check.py` and the change's folder (rule S5, no test):
  - `--own-files --direct` (phase gate): 14 files. The five own test files (rule S1); the map's
    `scanners`, which the own test files add (rule S8): `git-seam`, `test-map-documents`, `test-tmp`,
    `unnumbered-adr-citations` (with `guard` and `test-suite`, already own); the `direct` entry of
    `scripts/check.py`, which holds only `check-home-path`, already listed; the
    `docs/openspec-flow.md` key: `review-round` (`plugins/core/skills/review-change/scripts/`),
    `refused-commit`, `status-line`, `train-head-gate` (with `guard` and `removed-reader-prose`); the
    spec's key: `specs-strict`. One of the 14 is slow: `roadmap-loop-upfront-check`.
  - `--own-files` (evidence gate): 27 files, the 14 above plus the full key of `scripts/check.py`,
    which adds `deliver-check-archive-review-fix`, `deliver-check-items`, the eight
    `delivery-train-after-citations`, `delivery-train-after-real-run`, `delivery-train-after`,
    `delivery-train-archives`, `delivery-train-boarding`, `delivery-train-depart-failures`,
    `delivery-train-depart`, `delivery-train-next`, and `release-note`, `validate-type`,
    `version-pin`; 13 of the 27 are slow.
  - No documented time for these selections: CLAUDE.md documents about 3 minutes (`--direct`) and about
    5 minutes (`--own-files`) for a change on `change-loop.mjs` on the fake git, and the predecessor's
    6-file selection took 105.2 s; the evidence gate, with 13 slow files, is expected near the
    5-minute figure.
  - A base merge that edits `scripts/test-map.json`'s keys for these files, its `scanners` or its
    `direct` entry of `scripts/check.py` changes these lists; the gate rows state the lists the run
    printed.

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | V1: the cut text, no line break after the anchor | the H-1 test, first edit (asserts the named problem, exit 1, no `Traceback`/`IndexError`); task 1.9 and gates 1.12 and 2.3 |
| AC-1 | V2: the cut text plus one line break | the H-1 test, second edit (same assertions); task 1.9 and gates 1.12 and 2.3 |
| AC-1 | V3: the cut text plus two line breaks | the H-1 test, third edit (same assertions); task 1.9 and gates 1.12 and 2.3 |
| AC-1 | V4: the cut text plus a line break and a line of spaces | the H-1 test, fourth edit (same assertions); task 1.9 and gates 1.12 and 2.3 |
| AC-1 | passes on the current blank-only condition | task 1.9, with `git diff -- scripts/check.py` holding only the H-2 edit (task 2.2) |
| AC-2 | the condition without `.strip()` goes red | task 1.10, M-1 in `proof/red-anchor.txt` (the failing test is the H-1 test, output holds `copy of NOT_IDS differs`) |
| AC-2 | the line is put back by an edit | task 1.10 (inverse Edit), task 2.2 (`git diff -- scripts/check.py` holds only the H-2 edit) |
| AC-2 | the red run is kept under `proof/` | task 1.10, `proof/red-anchor.txt` in the H-10 form |
| AC-3 | only the anchor test's comment and loop list change | task 2.2 (the hunks of `guard.test.mjs` inside that test) |
| AC-4 | after a literal backslash-n | test B-1; red under M-2 (`proof/red-home.txt`); gates 1.12 and 2.3 |
| AC-4 | after `[` | test B-2; red under M-3; gates 1.12 and 2.3 |
| AC-4 | after `{` | test B-3; red under M-4; gates 1.12 and 2.3 |
| AC-4 | after `,` | test B-4; red under M-5; gates 1.12 and 2.3 |
| AC-4 | after `|` | test B-5; red under M-6; gates 1.12 and 2.3 |
| AC-4 | after `*` | test B-6; red under M-7; gates 1.12 and 2.3 |
| AC-4 | a name that starts with a digit | test B-7; red under M-8; gates 1.12 and 2.3 |
| AC-4 | `python3 scripts/check.py` passes on the tree | the `python3 scripts/check.py` part of gates 1.12 and 2.3 |
| AC-5 | the spec's machines example holds no home path with a login | task 2.2 (grep of the spec) |
| AC-5 | the fixtures of `roadmap-loop-upfront-check.test.mjs` hold none | task 2.2 (grep of the test file) |
| AC-5 | the tests that read them stay green | task 1.9 (`remote AC-7 machines:` by name); gates 1.12 and 2.3 (`roadmap-loop-upfront-check` and `specs-strict` selected) |
| AC-6 | the excuse ends at a word boundary | test R-1; red under M-9 (`proof/red-prose.txt`) |
| AC-6 | the backslash skip of `trailingComment` | test R-2 (asserts both of its lines); red under M-10 |
| AC-6 | a mixed block for "conductor reads" | test R-3; red under M-11 |
| AC-6 | the header names a `//` with no space before it | task 2.2 (the header's diff); comment only, no test |
| AC-6 | the header names a template line that starts a block comment | task 2.2 (the header's diff); comment only, no test |
| AC-6 | dropping the test from the `docs/openspec-flow.md` key fails a test | the `test-map-hub-links` test; red under M-12 |
| AC-7 | `conductedOf` reading only the first item | the T3 test's new case; red under M-13 (`proof/red-guard.txt`) |
| AC-7 | `isConducted(readRun(file))` reading only the first item | the T3 test's new case; red under M-14 |
| AC-8 | a second declarator (join and new URL) | test R-1 of `root-constant-same-line` (asserts both lines); red under M-15 (join) and M-16 (new URL) |
| AC-8 | after another declaration on the same line | test R-2 of `root-constant-same-line`; red under M-17 |
| AC-8 | no suite-folder file changes its roots | the H-6 scratch evaluation (161 files, same roots); the `split-parts-loose-ends AC-4 live readers` test in gates 1.12 and 2.3 |
| AC-9 | dropping `guard.test.mjs` from the `scripts/test-suite.mjs` key fails a test | test F-1; red under M-18 |
| AC-9 | the floor reads the `-fixtures.mjs` modules of every suite folder | tests F-2 and F-3, red under M-19; test F-4, red under M-20 (the runner's literal gains a folder) and M-21 (the copy loses one) |
| AC-10 | the comment cites its record by number | task 2.2 (`grep -n "ADR guard-bash-crash-fails-closed" plugins/openspec/hooks/guard.test.mjs` prints nothing) |
| AC-10 | the Troubleshooting row says a defect may refuse only some commands | task 2.2 (the row's diff); `python3 scripts/check.py` checks its link |
| AC-10 | the crash tests assert one `devkit guard:` line, red when the prefix is removed | the three H-8 tests; red under M-22 |

The mutations M-1 to M-22 are listed in task 1.10 and task 1.11: 22 red runs, 8 in task 1.10 and 14 in task 1.11, all in one slot.

## 1. The package's edits, their red runs and the phase gate (phase 1)

- [x] 1.1 Anchor line (AC-1, AC-3): the two H-1 lines of the anchor test in `plugins/openspec/hooks/guard.test.mjs`. Check (no test run): the diff of that test shows exactly the H-1 comment line and loop line, each one removed and one added.
- [x] 1.2 Dashed home boundaries (AC-4): `HOME_SLUG` and its comment in `scripts/check.py`, the eight new tests and the header's run line in `plugins/openspec/hooks/check-home-path.test.mjs`, as H-2 states. Check (no test run): `git diff -- scripts/check.py` touches only the `HOME_SLUG` line and its comment; the eight test names of H-2 are in the file; `python3 scripts/check.py` exits 0.
- [x] 1.3 Neutral home path (AC-5): the four spec occurrences and the three fixture strings of H-3. Check (no test run): `git grep -nE "/(home|Users)/[A-Za-z0-9]" -- openspec/specs/roadmap-coordination/spec.md plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs | grep -v "me/repos/devkit"` prints nothing (each home path left is the neutral one); `openspec validate --specs --strict` exits 0.
- [x] 1.4 Removed-reader prose (AC-6): the `PHRASES` excuse, the header's limits and the three R tests of `plugins/openspec/hooks/removed-reader-prose.test.mjs`, and the `readers` entry of `docs/openspec-flow.md` in the `test-map-hub-links` test of `plugins/openspec/hooks/test-suite.test.mjs`, as H-4 states. Check (no test run): the three R test names are in the file and the `readers` entry reads as H-4 writes it.
- [x] 1.5 Malformed item first (AC-7): the new T3 case of H-5 in `plugins/openspec/hooks/guard.test.mjs`. Check (no test run): the T3 list holds the line `['a malformed item before a whole one', ...]` and its other three cases are unchanged.
- [x] 1.6 Root constants on one line (AC-8): `ROOT_CONSTANT`, its comment and the two `root-constant-same-line` tests of H-6 in `plugins/openspec/hooks/guard.test.mjs`. Check (no test run): `ROOT_CONSTANT` reads as H-6 writes it and the two test names are in the file.
- [x] 1.7 Fixtures-key floor (AC-9): `SUITE_TEST_FOLDERS`, the `folder` parameter of `fixturesModules`, `suiteFixturesModules`, the `modules` line of the fixtures keys test and the tests F-1 to F-4 of H-7, in `plugins/openspec/hooks/guard.test.mjs`. Check (no test run): `git diff -- scripts/test-suite.mjs scripts/test-map.json` prints nothing (the runner is not edited), and the four F test names are in the file.
- [x] 1.8 Guard crash nits (AC-10): the ADR comment and the three crash tests of H-8 in `plugins/openspec/hooks/guard.test.mjs`, and the Troubleshooting row of `docs/openspec-flow.md`. Check (no test run): `grep -c "cmd.split is not a function" plugins/openspec/hooks/guard.test.mjs` prints 0; `grep -c "ADR guard-bash-crash-fails-closed" plugins/openspec/hooks/guard.test.mjs` prints 0; `python3 scripts/check.py` exits 0.
- [x] 1.9 Conductor: the green run of every new or edited pin (AC-1, AC-4 to AC-10), on the edited tree with no mutation. Check: `env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^(check\.py panel parity: a deliver-check\.mjs that ends at the locateChange anchor|roadmap-loop-sessions-nits T3|root-constant-same-line|split-parts-guard-reach AC-4 rootConstants|split-parts-loose-ends AC-4 live readers|fixtures-key-floor-nits|fixtures-test-map-importers|guard bash dispatch:|dashed-home-boundary-gaps|archive-project-slug-scrub|removed-reader-prose|test-map-hub-links|remote AC-7 machines:)" plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/check-home-path.test.mjs plugins/openspec/hooks/removed-reader-prose.test.mjs plugins/openspec/hooks/test-suite.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs` exits 0 with 0 fail on its `suite:` line; its `suite:` and exit lines are saved as `openspec/changes/check-py-anchor-space-line-test/proof/green.txt` in the H-10 form.
- [x] 1.10 Conductor: the red runs of `scripts/check.py` (AC-2, AC-4), in one slot with 1.11, each mutation put back by an Edit before the next (H-9). M-1 (AC-2): in `check_panel_parity`, `not any(line.strip() for line in after)` -> `not any(line for line in after)`; run `env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^check\.py panel parity: a deliver-check\.mjs that ends at the locateChange anchor" plugins/openspec/hooks/guard.test.mjs`. M-2 to M-8 (AC-4), each on the new `HOME_SLUG`, each run as `env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^dashed-home-boundary-gaps" plugins/openspec/hooks/check-home-path.test.mjs`: M-2 drop the `\\n|` alternative; M-3 drop `\[` from the class; M-4 drop `{`; M-5 drop `,`; M-6 drop `|`; M-7 drop `*`; M-8 `-(?:users|home)-[a-z0-9]` -> `-(?:users|home)-[a-z]`. Check: each run exits non-zero; under M-1 the one failing test is the anchor test and its output holds `copy of NOT_IDS differs from plugins/openspec/hooks/deliver-check.mjs#locateChange` and no `Traceback`; under M-2 to M-8 the one failing test is B-1 to B-7 in that order, and N-1 passes; M-1 is saved as `openspec/changes/check-py-anchor-space-line-test/proof/red-anchor.txt` and M-2 to M-8 as `openspec/changes/check-py-anchor-space-line-test/proof/red-home.txt`, in the H-10 form; after the last one `git diff -- scripts/check.py` shows only the H-2 edit.
- [x] 1.11 Conductor: the red runs of the test-side pins (AC-6 to AC-10), in the same slot, each put back by an Edit before the next (H-9). Runs by name, the file argument the pin's file: AC-6 `--test-name-pattern="^removed-reader-prose-nits" plugins/openspec/hooks/removed-reader-prose.test.mjs` under M-9 (the `PHRASES` excuse of `the conductor's` back to `(folded, at) => folded.startsWith("the conductor's tick", at)`), M-10 (in `trailingComment`, `if (char === '\\') i += 1;` and the `else` before `if (char === quote)` removed, so the branch reads `if (char === quote) quote = null;`) and M-11 (the excuse of `conductor reads` -> `(folded) => folded.includes('roadmap conductor reads')`); `--test-name-pattern="^test-map-hub-links AC-1 AC-2 AC-3 AC-4" plugins/openspec/hooks/test-suite.test.mjs` under M-12 (in `scripts/test-map.json`, `plugins/openspec/hooks/removed-reader-prose.test.mjs` removed from the `docs/openspec-flow.md` key). AC-7 `--test-name-pattern="^roadmap-loop-sessions-nits T3" plugins/openspec/hooks/guard.test.mjs` under M-13 (`guard.mjs#conductedOf`: `Object.entries(parsed.items).some(` -> `Object.entries(parsed.items).slice(0, 1).some(`) and M-14 (`run-file.mjs#readSessions`: `for (const [id, e] of entries(parsed.items))` -> `for (const [id, e] of entries(parsed.items).slice(0, 1))`). AC-8 `--test-name-pattern="^root-constant-same-line" plugins/openspec/hooks/guard.test.mjs` under M-15 (the join branch's prefix `(?:\b(?:const|let|var)\s+|,\s*)` -> `\b(?:const|let|var)\s+`), M-16 (the same in the `new URL` branch) and M-17 (the join branch's balanced run -> `[^\n]*?`). AC-9 `--test-name-pattern="^fixtures-key-floor-nits" plugins/openspec/hooks/guard.test.mjs` under M-18 (in `scripts/test-map.json`, `plugins/openspec/hooks/guard.test.mjs` removed from the `scripts/test-suite.mjs` key), M-19 (`suiteFixturesModules` reads `SUITE_TEST_FOLDERS.slice(0, 1)`) M-20 (in `scripts/test-suite.mjs`, the `SUITE_FOLDERS` literal gains the entry `'plugins/none/scripts'`, a folder that does not exist, so the runner's walk finds nothing more there and the run itself is unchanged) and M-21 (`'plugins/compozy/kit/scripts'` removed from `SUITE_TEST_FOLDERS`). AC-10 `--test-name-pattern="^guard bash dispatch: a (synchronous error in a project that adopted devkit|crash in a folder with no project root|crash in a project that did not adopt devkit)" plugins/openspec/hooks/guard.test.mjs` under M-22 (in `guard.mjs`, the `.catch` of the `bash` dispatch writes `${err?.message ?? err}\n` without the `devkit guard: ` prefix). Every run takes the H-9 prefix and `--concurrency=3`. Check: each run exits non-zero and its failing tests are: M-9 R-1; M-10 R-2; M-11 R-3; M-12 the `test-map-hub-links` test, naming `keeps its reader removed-reader-prose`; M-13 and M-14 T3, naming `a malformed item before a whole one`; M-15 and M-16 R-1 of `root-constant-same-line`; M-17 R-2; M-18 F-1; M-19 F-2 and F-3; M-20 F-4, its message naming `plugins/none/scripts`; M-21 F-4, F-2 and F-3; M-22 the three crash tests; the runs are saved, in the H-10 form, as `openspec/changes/check-py-anchor-space-line-test/proof/red-prose.txt` (M-9 to M-12) and `openspec/changes/check-py-anchor-space-line-test/proof/red-guard.txt` (M-13 to M-22); after the last one `git diff -- plugins/openspec/hooks/guard.mjs plugins/openspec/hooks/run-file.mjs scripts/test-map.json scripts/test-suite.mjs` prints nothing, and the test files read as tasks 1.4 to 1.8 left them.
- [x] 1.12 Gate: `env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --own-files --direct --concurrency=3 && python3 scripts/check.py && openspec validate --specs --strict` green (AC-1, AC-3 to AC-10). Its three parts are each their own literal command and their own `pass` row in `evidence.md`: `env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --own-files --direct --concurrency=3`, `python3 scripts/check.py` and `openspec validate --specs --strict`. The first part selects the 14 files of H-11, `plugins/openspec/hooks/specs-strict.test.mjs` among them; its `tier:` line, `selected` lines, `suite:` line and exit line (no raw log) are saved as `openspec/changes/check-py-anchor-space-line-test/proof/gate-direct.txt` in the H-10 form.

## 2. Scope, base merge and the evidence gate (phase 2)

- [ ] 2.1 Conductor: ask the coordinator for a gate slot, and merge `origin/main` right before the gate when the base moved. A merge that touches a file this change edits, `guard.mjs#conductedOf`, `run-file.mjs#readSessions` or the `.catch` of the `bash` dispatch, or the keys H-11 names in `scripts/test-map.json`, redoes 1.9 and the red runs of 1.10 and 1.11 whose subject it touched, on the merged head; a merge that moves a file the plan names edits `proposal.md` and `tasks.md` in the same commit (CLAUDE.md working rule). Check: the coordinator's slot is granted and `git status --short` shows no unmerged path.
- [ ] 2.2 The scope and the plan (AC-1 to AC-10). Check: `git diff origin/main --stat` lists only `docs/openspec-flow.md`, `openspec/specs/roadmap-coordination/spec.md`, `plugins/openspec/hooks/check-home-path.test.mjs`, `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/hooks/removed-reader-prose.test.mjs`, `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`, `scripts/check.py` and files under `openspec/changes/check-py-anchor-space-line-test/`; `git diff origin/main -- scripts/check.py` holds only the H-2 lines; inside the anchor test, `git diff origin/main -- plugins/openspec/hooks/guard.test.mjs` shows only the H-1 comment line and loop line; the diff of `removed-reader-prose.test.mjs` shows the header's limits sentence of H-4; `git grep -nE "/(home|Users)/[A-Za-z0-9]" -- openspec/specs/roadmap-coordination/spec.md plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs | grep -v "me/repos/devkit"` prints nothing (each home path left is the neutral one); `grep -c "ADR guard-bash-crash-fails-closed" plugins/openspec/hooks/guard.test.mjs` prints 0; `openspec validate check-py-anchor-space-line-test --type change --strict` exits 0.
- [ ] 2.3 Gate: `env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py && openspec validate --specs --strict` green (AC-1, AC-3 to AC-10). Its three parts are each their own literal command and their own `pass` row in `evidence.md`: `env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --own-files --concurrency=3`, `python3 scripts/check.py` and `openspec validate --specs --strict`. The first part selects the 27 files of H-11, `plugins/openspec/hooks/specs-strict.test.mjs` among them; its `selected` lines, `suite:` line and exit line (no raw log) are saved as `openspec/changes/check-py-anchor-space-line-test/proof/gate-evidence.txt` in the H-10 form; made again after every base merge that stales the evidence.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- The pr-verifier writes `evidence.md`: AC-1 from task 1.9 and the gates; AC-2 from `proof/red-anchor.txt`
  and task 2.2; AC-3 from task 2.2; AC-4 from `proof/red-home.txt` and the gates; AC-5 from tasks 1.9
  and 2.2 and the gates; AC-6 from `proof/red-prose.txt`, task 2.2 and the gates; AC-7 to AC-10 from
  `proof/red-guard.txt`, task 2.2 and the gates; each gate part is its own `pass` row.
- No whole suite and no real-git run in this change: the train runs the whole suite on real git at the merge.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
