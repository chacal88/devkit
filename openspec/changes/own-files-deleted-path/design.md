<!-- devkit-stage design result=passed attempt=2 commit=5292b090dcff077f393848517ff376f8790cb3c4 -->
# Design

Change: `own-files-deleted-path` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, `release.md`, `specs/test-suite/spec.md`; the record
`docs/adr/own-files-deleted-path.md`, cited `ADR [own-files-deleted-path]`). Base: `origin/main` at
`2f9ea4b7` (train 56).

## Context

See `proposal.md` (Why). The selection lives in `scripts/test-suite.mjs`:

- `selectTests({ own, map, suite, exists, uses, tier })` (line 132) is pure: it classes each own path by
  S1 to S7, adds S8, and returns `{ kind: 'files', files }`, `{ kind: 'whole', reason }` or
  `{ kind: 'none', count }`. A deleted path that no key covers falls to S7 and is pushed to `uncovered`;
  a path under a key with an empty list is pushed there by S4 (line 152).
- `selectOwn(root, map, files, tier)` (line 661) loads `plugins/openspec/hooks/deliver-check.mjs` from
  `root`, takes the own paths from `branchOwnPaths` (`{ base, paths }`, where `base` is the base branch
  whose `refs/remotes/origin/<base>` it already found) and calls `selectTests`.
- `selectionLines(selection, tier)` (line 678) renders the `tier:` and `selected` lines; `main` prints
  them before the first `start` line.
- `readTestMap(root)` (line 210) reads and parses the current map; `coveringKey(files, path)` (line 115)
  is the exact-key-then-longest-folder-key lookup.
- The runner itself spawns git directly only in `trackedSuitePaths` (the M5 list), the exception ADR
  0041 decision 1 names. The seam is `execGit` and `spawnGit` of
  `plugins/openspec/hooks/guard.mjs`; `deliver-check.mjs` imports them from `./guard.mjs`. The fake
  git (`scripts/git-fake.mjs`) already has forms for `show <rev>:<path>` (`cmdShow`, line 2121) and
  `grep` with `-I -l -z -F -e` and one revision (`cmdGrep`, line 2820); its differential test
  `plugins/openspec/hooks/git-fake.test.mjs` has no case for `-l -z` together with a revision, nor for
  a `refs/remotes/...` revision in `show` or `grep`.
- The suite's runner tests build synthetic trees with `tree()` in
  `plugins/openspec/hooks/test-suite.test.mjs` (a copy of the runner, a symbolic link to the real
  `deliver-check.mjs`, real git, `origin/main` at the base commit, branch `feature`), and
  `runnerTree()` in `git-fake.test.mjs` does the same. Neither tree holds `guard.mjs`, and a map of
  such a tree that does not cover a module under the suite folders is refused (M5).

Searches made for this plan (CLAUDE.md working rules; the coordinator's brief):

- Tests that pin the `--own-files` output or the `selectTests` result, by literal text and by field
  and key names: `plugins/openspec/hooks/test-suite.test.mjs` holds 61 `pick(`/`selectTests(` calls, 53
  `kind: '...'` deep-equals, 24 `selectedLines(` reads and two full-stdout pins (lines 1433 and 1898);
  `plugins/openspec/hooks/git-fake.test.mjs` line 1942 matches the train-branch whole-suite line. No
  other file under `plugins/` or `scripts/` reads `selectTests`, `selectionLines`, `readTestMap` or a
  `selected ` line. None of these tests has an own path that is absent from disk other than a suite
  test file (S2, T-3 of `selective-tests-by-map-2` and the S8 rows at lines 1934 and 2113), and every `pick` call passes no base
  reader, so every one keeps its result (D-1: the new fields appear only when a deleted path took a
  rule; D-2: no base reader means today's rule).
- Tests that pin the documents this plan edits: `selective-tests-by-map-2 AC-5 T-30` (line 1682) and `fast-suite AC-3 the config and
  the documents ...` (line 2214) in `test-suite.test.mjs` read `CONTRIBUTING.md` for `--own-files`,
  `scripts/test-map.json`, `--direct` and `` `direct` ``, which stay; `release-note.test.mjs` line 1130
  pins the `- Amended by <cited> (<file>)` shape of an ADR header, which D-7's line follows; no test
  reads the header comment of `scripts/test-suite.mjs` or ADR 0036's header.
- Existing helpers for the two reads: `textAt(root, rev, path)` and `baseTip(root, base)` in
  `deliver-check.mjs` are private, and `citedAt` there is a `grep -q`. Exporting them would make
  `deliver-check.mjs` an own file of this change, and its map entry selects 61 test files at the
  evidence gate (15 in the direct tier). D-3 writes one reader in the runner on the seam instead.

## Goals / Non-Goals

**Goals:**
- The rule of `ADR [own-files-deleted-path]` decisions 1 to 5 in `selectTests`, with the base reads
  injected so the rule stays a pure function the tests drive with stubs.
- One reader of `origin/<base>` (`baseReader`) on the ADR 0041 seam, answered by the fake git as by
  real git.
- One test per condition and label of the rule, negatives included (D-8).

**Non-Goals:**
- Moving `trackedSuitePaths` onto the seam (ADR 0041 decision 1 keeps the runner's own calls as an
  exception; this change adds calls, it does not move old ones).
- Any change to `deliver-check.mjs`, `guard.mjs`, `scripts/test-map.json` or `scripts/git-fake.mjs`
  (the last one only if the differential case of D-6 shows a gap, task 1.2).
- The `ADRs:` list of `openspec/config.yaml` (an own file there selects every live-document reader,
  slow ones included; the list already lacks ADR 0047, which the delivery of that change did not add;
  left to the owner, see Open Questions).
- Any figure the documents state (minutes, file counts): nothing here is measured again.

## Decisions

### D-1 The rule inside `selectTests`

Signature: `selectTests({ own, map, suite, exists, uses, tier = 'full', base = null })`. `base` is
`null` or a reader `{ ref, map(), named(path) }` (D-3). With `base === null` every path takes today's
rule; `selectOwn` always passes a reader.

The rule DP applies to a path when `base !== null && !exists(path)` at exactly two places, so S1, S2,
S3, S5 and S6 and a non-empty S4 key keep their result (ADR decision 1):

- S4 when the covering key's list (after D-R2's narrowing) is empty (a current key with an empty list
  is no entry);
- S7.

DP for one `path`:

1. **Base entry (ADR decision 2).** `read = base.map()`. When `read.map` is an object whose `files` is
   an object, `key = coveringKey(read.map.files, path)` (the same lookup as S4). When `key !== null`,
   the list is `read.map.direct[path]` when `tier === 'direct'`, `key === path`, `read.map.direct` is
   an object and that value is an array; else `read.map.files[key]`. A value that is no array is no
   entry. `kept` is the list's string items that are in `suite`. When `kept` is not empty, each item is
   added with `add(file, path)` and `{ path, rule: 'entry', key, ref: base.ref }` is pushed to
   `deleted`. A direct entry whose tests are all gone counts as nothing found (ADR decision 3 reads
   "its entry's tests are all gone" of the entry the tier uses), and the name search follows.
2. **Name search (ADR decision 3).** Skipped once a search has failed in this run. Else
   `found = base.named(path)`. `found.error` sets `failure = found.error` and the path is unresolved.
   Else `kept` is `found.tests` filtered to `suite`; when not empty each is added and
   `{ path, rule: 'named', ref: base.ref }` is pushed to `deleted`; when empty the path is unresolved.
3. **Unresolved (ADR decision 4).** The path is pushed to `uncovered` (so the reason lists it at its
   sorted place, beside S4-empty and S7 paths on disk) and to `unresolved`.

S8 runs after DP as after any rule. The return:

- `uncovered` not empty: `{ kind: 'whole', reason }`, where `reason` is
  `no entry of scripts/test-map.json covers <uncovered joined by ", ">`, then, when `unresolved` is not
  empty, ` (deleted, and git failed searching <ref> for <unresolved>: <failure>)` when `failure` is
  set, else ` (deleted, and no entry or test at <ref> names: <unresolved>)`. Once a search fails, every
  later deleted path the base entry does not resolve is unresolved and is named in the failure form.
- else `picked` empty: `{ kind: 'none', count }` (cannot happen with a resolved deleted path).
- else `{ kind: 'files', files }`.
- Both `whole` and `files` get `deleted` (in path order) only when it is not empty, so every existing
  deep-equal of a result keeps holding.

The ADR's "the base map cannot be read or is not JSON" both come from `map()` as `{ error }`; DP does
not print them (the requirement prints one line per resolved path, and the name search line says which
rule took it).

### D-2 The lines

`selectionLines(selection, tier)` gets one helper, `deletedLines(selection)`:
`deleted <path>: the entry <key> of scripts/test-map.json at <ref>` for `rule: 'entry'`, and
`deleted <path>: named by tests at <ref>` for `rule: 'named'`. Order: the `tier: direct` line when the
tier is direct, then the `deleted` lines, then the `selected the whole suite: <reason>` line or the
`selected <test> by <paths>` lines. A deleted path that selected a test is in that test's `by` list as
any own path is. `ref` is `origin/<base>` with the base branch name `branchOwnPaths` returned.

### D-3 The reader: `baseReader(root, base, seam)` in `scripts/test-suite.mjs`

Exported (the tests call it on fixture repositories). `seam` is `{ execGit, spawnGit }`. It returns
`{ ref: 'origin/<base>', map(), named(path) }`; the revision given to git is
`refs/remotes/origin/<base>`, the ref `branchOwnPaths` already resolved.

- `map()`: memoized, at most one git call per run.
  `execGit(['-C', root, 'show', 'refs/remotes/origin/<base>:scripts/test-map.json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 })`
  then `parseTestMap(text)` (D-4). A thrown error gives
  `{ error: 'cannot read at origin/<base>: <first line of its stderr or message>' }`.
- `named(path)`: one call per deleted path DP reaches.
  `spawnGit(['-C', root, 'grep', '-I', '-l', '-z', '-F', '-e', path, 'refs/remotes/origin/<base>'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 })`.
  The answer is classified in this order (revised after readiness attempt 1, B-2, from the probe
  below):
  1. A spawn error (`result.error`): `{ error: <first line of its message> }`.
  2. Any non-empty line on stderr, whatever the status (0, 1 or over 1): `{ error: <first non-empty
     stderr line, trimmed> }`. Git reports an unreadable object with `error:` lines and goes on, so a
     status of 0 or 1 does not mean the search was complete.
  3. Status 0, empty stderr: split stdout on `\0`, drop empty items, strip the leading
     `refs/remotes/origin/<base>:`, keep the paths under a suite folder (`underSuiteFolder`) that match
     `TEST_FILE` (`*.test.mjs`, which no fixtures module matches), sorted and unique: `{ tests }`.
  4. Status 1, empty stderr and empty stdout: `{ tests: [] }`.
  5. Anything else: `{ error: 'git grep exited <status>' }`.

  The probe (2026-12-05, `git version 2.50.1 (Apple Git-155)`, a scratch repository outside this one
  with `plugins/openspec/hooks/a.test.mjs` holding `// plugins/x/gone.mjs`, a file `notes/old.txt`,
  a binary `bin.dat` holding the path, `refs/remotes/origin/main` at the commit):

  | Command (each `git grep ... refs/remotes/origin/main`, or `git show`) | Status | stdout | stderr |
  |---|---|---|---|
  | `grep -I -l -z -F -e plugins/x/gone.mjs` | 0 | `refs/remotes/origin/main:plugins/openspec/hooks/a.test.mjs` (`bin.dat` skipped by `-I`) | empty |
  | `grep -I -l -z -F -e plugins/none.mjs` | 1 | empty | empty |
  | `show refs/remotes/origin/main:missing.json` | 128 | empty | `fatal: path 'missing.json' does not exist in 'refs/remotes/origin/main'` |
  | the blob of `notes/old.txt` removed from `.git/objects`, then `grep -I -l -z -F -e plugins/x/gone.mjs` | **0** | the `a.test.mjs` hit as above | `error: 'refs/remotes/origin/main:notes/old.txt': unable to read b4345c61...` (twice) |
  | same removal, `grep -I -l -z -F -e plugins/none.mjs` (and without `-I`) | **1** | empty | the same two `error:` lines |
  | `grep -I -l -z -F -e x refs/remotes/origin/nope` | 128 | empty | `fatal: ambiguous argument 'refs/remotes/origin/nope': unknown revision ...` |

  So a missing object gives status 0 or 1 with `error:` lines, never a status over 1: rule 2 above is
  what makes it a failure.
  The search reads the whole base tree with no pathspec, and the suite folders are kept in code: a
  pathspec naming a folder the base lacks is then never a question for real git or the fake.
  `-I` skips binary files; `-F` makes the path literal text, so the full path matches as a substring
  of a line, a comment included, and a basename alone never matches the full path.

`selectOwn` builds it: after it imports `deliver-check.mjs` from `join(root, 'plugins/openspec/hooks/deliver-check.mjs')`, it
imports `guard.mjs` from the folder of that file's real path
(`join(dirname(realpathSync(<that path>)), 'guard.mjs')`), which is where `deliver-check.mjs` imports
it from, so both get the same module and the same runner of the seam. In this repository the real path
is the path itself; in the synthetic trees of the tests, whose `deliver-check.mjs` is a link to the
real one, it is the real hooks folder, so `tree()` and `runnerTree()` need no `guard.mjs` of their
own and their maps no new key. `node:path`'s `dirname` joins the runner's import line. Then
`selectTests({ ..., base: baseReader(root, own.base, seam) })`. No git call is made unless DP runs.

### D-4 One parse of a map text: `parseTestMap(text)`

`readTestMap` today reads and parses; its parse moves to `parseTestMap(text)` (not exported), which
returns `{ map }` or `{ error: 'not JSON: <message>' }`, and both `readTestMap` and `baseReader.map()` call
it. `readTestMap`'s answers are unchanged (`selective-tests-by-map-2 AC-9 T-15` at line 1070 pins them).

### D-5 Documents

- `scripts/test-suite.mjs` header (lines 12 to 17): after "it runs the whole suite when it cannot tell,
  and on a train branch." add: "An own path absent from disk that no entry covers (`ADR [own-files-deleted-path]`)
  first takes the tests the map at the tip of origin/<base> names for it, then the suite tests whose
  text there holds its full path, and gives the whole suite only when both find nothing or git fails;
  each path a rule takes prints a `deleted <path>:` line before the `selected` lines." The comment above
  `selectTests` (lines 124 to 131) names `base` and the rule DP.
- `CONTRIBUTING.md` (the paragraph of `--own-files`, line 58): "S7: any other path, and a path whose
  key has an empty list, selects the whole suite." becomes "S7: any other path, and a path whose key
  has an empty list, selects the whole suite, except a path absent from disk (the old side of a rename
  too): it first selects the tests the map at the tip of `origin/<base>` names for it (its exact key,
  else its longest folder key; with `--direct`, that map's `direct` entry of its exact key), else the
  suite test files whose text at `origin/<base>` holds its full path, in both cases only those still in
  the suite, and selects the whole suite only when both find nothing or git fails in the search
  (ADR [own-files-deleted-path])." After the sentence "The script prints one `selected <test file> by
  <own file>` line per selected file, or `selected the whole suite: <reason>`, or `selected no test
  file: <n> own files, none maps to a test` and exits 0 without running anything; the pull request's
  evidence copies these lines." add: "A deleted path a base rule took prints
  `deleted <path>: the entry <key> of scripts/test-map.json at origin/<base>` or
  `deleted <path>: named by tests at origin/<base>` before them, and a deleted path no rule resolves
  adds ` (deleted, and no entry or test at origin/<base> names: <paths>)` to the reason, or
  ` (deleted, and git failed searching origin/<base> for <paths>: <why>)`."
- `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`: the header gets
  `- Amended by ADR [own-files-deleted-path] (own-files-deleted-path.md)` after the ADR 0037 line; the
  delivery renumbers both tokens (ADR 0034, ADR 0040).
- `docs/adr/own-files-deleted-path.md` is the record as `decisions.md` names it; this plan does not
  edit it.

### D-6 The fake git: one differential case

In `plugins/openspec/hooks/git-fake.test.mjs`, after `git-seam-tests F-1 reads: grep answers as git
does for the magic pathspecs exclude and glob` (line 1329), the test
`own-files-deleted-path F-1 reads: show and grep -I -l -z -F at a remote-tracking ref answer as git does`
(invariant: the fake answers the two forms `baseReader` sends as real git does; layer:
`scripts/git-fake.mjs`; suite: git-fake). In one `world()` (`init(w)`), it writes and commits
`plugins/openspec/hooks/a.test.mjs` holding `// plugins/x/gone.mjs` in a comment,
`plugins/openspec/hooks/b-fixtures.mjs` holding the same path, `plugins/openspec/hooks/c.test.mjs`
holding only `gone.mjs`, `scripts/test-map.json` and a binary `bin.dat` (`abc\0plugins/x/gone.mjs\n`), runs
`update-ref refs/remotes/origin/main HEAD`, and compares with `w.git`:
`show refs/remotes/origin/main:scripts/test-map.json`, `show refs/remotes/origin/main:missing.json`,
`grep -I -l -z -F -e plugins/x/gone.mjs refs/remotes/origin/main`,
`grep -I -l -z -F -e plugins/none.mjs refs/remotes/origin/main` (status 1), each with `-C $R`. If the
fake differs, task 1.2 adds the form to `scripts/git-fake.mjs`; the case is the proof.

### D-7 What the change does not touch

`deliver-check.mjs` (`branchOwnPaths`, `currentBranch`, `TRAIN_BRANCH`), `guard.mjs`, `mapProblems`
(M1 to M8), `parseArgs`, `main`'s flow other than the printed lines, `scripts/test-map.json`,
`scripts/git-fake.mjs` (unless task 1.2), `openspec/config.yaml`, `CLAUDE.md`, `docs/openspec-flow.md`.

### D-8 Tests

Every new test's name starts `own-files-deleted-path`; every one lives in
`plugins/openspec/hooks/test-suite.test.mjs` except DP-24 (D-6, `git-fake.test.mjs`). Each block of new
tests opens with a comment naming its invariant, layer and suite (as the file's sections do). The
`pick` helper (line 847) gains an optional `base` passed through; no existing call changes. A pure
helper `reader({ map, mapError, named = {}, fail })` builds a stub `{ ref: 'origin/main', map(), named() }`
and counts its calls.

Layer A, the pure function `selectTests` (invariant: DP applies only to a deleted path no current
entry covers, takes the base entry, then the name search, then the whole suite, and sets `deleted` only
when a path resolved):

| Test | Condition or label | Cases (each a positive and its negative) | AC |
|---|---|---|---|
| DP-1 | G1 absent from disk | deleted uncovered path with a base entry: `files` + `deleted` entry; the same path on disk: `whole` with today's reason, reader not called | AC-1, AC-4 |
| DP-2 | G2 no current entry | deleted path under a current folder key with tests: S4 result, reader not called; under a current folder key with an empty list: DP takes it | AC-1, AC-4 |
| DP-3 | exclusions S2, S5, S6 | a deleted suite test, a deleted `openspec/` path, a deleted root `README.md`: today's result, reader not called; a deleted `.md` under `plugins/`: DP takes it | AC-4 |
| DP-4 | `base` null | a deleted uncovered path with no reader: today's `whole` | AC-4 |
| DP-5 | base key: exact, folder | exact key beats a folder key; the longer folder key beats the shorter; the line's `key` is the one used | AC-1 |
| DP-6 | kept filter | an entry naming a kept and a gone test selects only the kept one; an entry naming no suite test (all gone) goes to the name search | AC-1, AC-2 |
| DP-7 | direct tier (G-D1 tier, G-D2 exact key, G-D3 direct entry) | direct + exact key + direct entry: only the direct tests; full tier, same map: the files list; direct + folder key: the files list; direct + exact key, no direct entry: the files list; direct entry all gone: name search | AC-1, AC-2 |
| DP-8 | base map unusable | `map()` error (unreadable), `map()` error (not JSON), a map whose `files` is not an object, a value that is no array: each goes to the name search | AC-2 |
| DP-9 | name search kept filter | `named` returns a suite test and a non-suite path: only the suite test; returns nothing: unresolved | AC-2, AC-3 |
| DP-10 | nothing found | the reason with the `(deleted, and no entry or test at origin/main names: ...)` form, `deleted` absent | AC-3 |
| DP-11 | git failure | `named` error: the failure form with the reason text; a later deleted path skips `named` (call count) and is named in the failure form; a path the base entry resolves after the failure still resolves | AC-3 |
| DP-12 | mixed | one resolved + one unresolved deleted + one kept uncovered path: `whole`, the reason names the kept and the unresolved, the parenthesis only the unresolved, `deleted` holds the resolved; one resolved + one kept uncovered: no parenthesis | AC-3 |
| DP-13 | rename | own `[old, new]`, old absent and uncovered, new covered: old by DP, new by S4 | AC-1 |
| DP-14 | S8 after DP | a deleted `x-fixtures.mjs` under `plugins/` resolved by DP also selects the scanners; a deleted module does not | AC-1 |

Layer B, `baseReader` on fixture repositories made with real git in the test's own temporary folder,
given the seam with no runner installed, written in the test as
`{ execGit: (args, options) => execFileSync('git', args, options), spawnGit: (args, options) => spawnSync('git', args, options) }`
(`git-seam-tests S-1` and `S-2` in `git-seam.test.mjs` pin that the seam with no runner is exactly
this). The test file does not import `guard.mjs`: the map's `guard.mjs` key lists the test files that
import it (`CONTRIBUTING.md`, the hub keys), and this keeps `scripts/test-map.json` out of the change
(invariant: it reads the tip of `origin/<base>`, never the working tree or the merge base, and maps
git's answers to `{ map }`, `{ tests }` or `{ error }`):

| Test | Cases | AC |
|---|---|---|
| DP-15 | `map()` returns the base map after `origin/main` moved past the merge base (the tip, not the merge base) and the working tree's map differs; absent at the base: `error`; not JSON at the base: `error` starting `not JSON:` | AC-1, AC-2 |
| DP-16 | `named()`: a suite test holding the path in a comment: found; a test holding only the basename: not; a `-fixtures.mjs` holding it: not; a `*.test.mjs` outside the suite folders holding it: not; a test added only on the branch: not; no hit: `{ tests: [] }` | AC-2 |
| DP-17 | `named()` git failure, the fixture made as the probe of D-3 (commit, no `gc`, the object path from `git rev-parse refs/remotes/origin/main:<file>`, the loose object removed): a search with no other hit (git status 1 with `error:` lines): `{ error }` equal to git's first `error:` line; a search with another hit (git status 0 with `error:` lines): `{ error }` too, not `{ tests }`; a ref that does not exist (status 128, `fatal:`): `{ error }` | AC-3 |

Layer C, the script in a synthetic git tree (`tree()`, `commitOnBranch`, `run`; invariant: the run
prints the `deleted` lines and runs only what the rule selects; the whole suite only when DP resolves
nothing).

**The map file is an own path (readiness attempt 1, B-1).** A branch that drops, moves or adds a key
edits `scripts/test-map.json`, which is then an own path outside `openspec/` and not Markdown; with no
key it gives the whole suite by S7 (`scripts/test-suite.mjs` lines 148 to 159), and check M1 forbids
keeping a key for the deleted file. So every tree and probe tree whose branch edits the map holds, at
the base and on the branch, the key `"scripts/test-map.json": [<the test the case expects to start>]`,
built with the existing `eMap(files)` helper's extra-keys argument (no change to `eMap`, `eFiles` or
`tree()`); the expected `selected` line of that test then names both own paths, sorted, for example
`selected plugins/openspec/hooks/a.test.mjs by plugins/openspec/hooks/mod.mjs, scripts/test-map.json`.
The repository's own map already keys `scripts/test-map.json` (to `test-suite.test.mjs`). A case that
deletes a file and leaves the map alone deletes a file outside the suite folders that no base key
covers (`scripts/gone.py`), so M5 does not ask a key for it and the map is no own path.

| Test | Base map (beside `eMap`'s keys) and branch | Expected lines (after the selected line filter and the `deleted` filter) and starts | AC |
|---|---|---|---|
| DP-18 | base: `mod.mjs: [a]`, `scripts/test-map.json: [a]`; branch deletes `mod.mjs` and drops its key | `deleted plugins/openspec/hooks/mod.mjs: the entry plugins/openspec/hooks/mod.mjs of scripts/test-map.json at origin/main`; `selected plugins/openspec/hooks/a.test.mjs by plugins/openspec/hooks/mod.mjs, scripts/test-map.json`; starts only `a` | AC-1 |
| DP-19 | base: `mod.mjs: [a, b]`, `direct` `mod.mjs: [a]`, `scripts/test-map.json: [a]`; branch deletes `mod.mjs`, drops its key and its `direct` entry; `--own-files --direct` | `tier: direct ...`; the DP-18 `deleted` line; `selected plugins/openspec/hooks/a.test.mjs by plugins/openspec/hooks/mod.mjs, scripts/test-map.json` (the map key has no `direct` entry, so D-R4 gives its `files` list, `[a]`); starts only `a`, not `b` | AC-1 |
| DP-20 | base: `scripts/gone.py` committed, no key covers it, `b` holds `// scripts/gone.py` in a comment; branch deletes `scripts/gone.py` only | `deleted scripts/gone.py: named by tests at origin/main`; `selected plugins/openspec/hooks/b.test.mjs by scripts/gone.py`; starts only `b` | AC-2 |
| DP-21 | as DP-20 with no test naming it | `selected the whole suite: no entry of scripts/test-map.json covers scripts/gone.py (deleted, and no entry or test at origin/main names: scripts/gone.py)`; starts every file | AC-3 |
| DP-22 | as DP-21, then the loose object of `scripts/gone.py`'s base blob removed (D-3's probe) | `selected the whole suite: no entry of scripts/test-map.json covers scripts/gone.py (deleted, and git failed searching origin/main for scripts/gone.py: error: 'refs/remotes/origin/main:scripts/gone.py': unable to read <sha>)` with the blob's sha; starts every file | AC-3 |
| DP-23 | (a) a deleted suite test `c`, the map key `scripts/test-map.json: [a]` at base and branch, and on the branch `c` taken out of every list (`deliver-check.mjs`'s key becomes `[a]`; M1 refuses a list naming a missing file), so the map is an own path; (b) a deleted `openspec/x.md`; (c) a deleted root `NOTES.md`; (d) a deleted `plugins/openspec/hooks/sub/one.mjs` under the current folder key `plugins/openspec/hooks/sub/: [b]`, `sub/two.mjs` kept; (e) the DP-18 tree on `GITHUB_HEAD_REF=train/7` | (a) `selected a by scripts/test-map.json` only; (b) and (c) `selected no test file: 1 own files, none maps to a test`; (d) `selected b by plugins/openspec/hooks/sub/one.mjs`; (e) `selected the whole suite: train/7 is a train branch` alone; no `deleted` line in any | AC-4 |

Layer D, the fake git: DP-24 (D-6). AC-5 is checked by `grep` in task 2.1 and by the review; no test
pins the documents' new text.

Existing tests altered: none (see Context). The `pick` helper gains one optional field.

### D-9 Real-run proof (task 2.2)

`openspec/changes/own-files-deleted-path/proof/deleted-runs.mjs`, written by the conducting session,
builds one scratch tree per case under `/var/tmp/devkit-suite/` (the tree of `tree()`: a copy of this
worktree's `scripts/test-suite.mjs`, `test-suite-ran.mjs`, `test-suite-failed.mjs`, a link to its
`deliver-check.mjs`, three probe tests `a`, `b`, `c` and two modules, real git, `origin/main` at the
base commit, branch `feature`), runs `node <tree>/scripts/test-suite.mjs` with the case's flags and
`env TMPDIR=/var/tmp/devkit-suite`, and writes each case's command, exit code and output to
`proof/deleted-runs.txt`. Every probe tree's map holds, at the base and on the branch, the key
`"scripts/test-map.json": [<the test the case expects to start>]` (D-8, B-1), so a case whose branch
edits the map selects that test by both own paths; `H` below is `plugins/openspec/hooks`. Cases (each
the plan's declared case; every one must be in the file):

| Case | Base map and branch | Expected lines and starts |
|---|---|---|
| P-1 | base `H/mod.mjs: [a]`, map key `[a]`; branch deletes `H/mod.mjs`, drops its key | `deleted H/mod.mjs: the entry H/mod.mjs of scripts/test-map.json at origin/main`; `selected H/a.test.mjs by H/mod.mjs, scripts/test-map.json`; only `a` starts (AC-1) |
| P-2 | base `H/mod.mjs: [a, b]`, `direct` `H/mod.mjs: [a]`, map key `[a]`; branch deletes `H/mod.mjs`, drops its key and `direct` entry; `--own-files --direct` | `tier: direct ...`; the P-1 `deleted` line; `selected H/a.test.mjs by H/mod.mjs, scripts/test-map.json`; only `a` (AC-1) |
| P-3 | base folder key `H/sub/: [a]`, `H/sub/gone.mjs` its only file, map key `[a]`; branch deletes `H/sub/gone.mjs` (the folder goes with it) and drops the folder key (M1) | `deleted H/sub/gone.mjs: the entry H/sub/ of scripts/test-map.json at origin/main`; `selected H/a.test.mjs by H/sub/gone.mjs, scripts/test-map.json`; only `a` (AC-1) |
| P-4 | base `scripts/gone.py`, no key covers it, `b` holds `// scripts/gone.py`; branch deletes `scripts/gone.py` only (the map is not edited) | `deleted scripts/gone.py: named by tests at origin/main`; `selected H/b.test.mjs by scripts/gone.py`; only `b` (AC-2) |
| P-5 | base `H/gone.mjs: [c]`, map key `[b]`, `b` holds `// plugins/openspec/hooks/gone.mjs`; branch deletes `H/gone.mjs` and `c`, drops the `H/gone.mjs` key and takes `c` out of every list | `deleted H/gone.mjs: named by tests at origin/main`; `selected H/b.test.mjs by H/gone.mjs, scripts/test-map.json`; only `b` (`c`, deleted, takes S2; the tree has no `scanners`) (AC-2) |
| P-6 | no `scripts/test-map.json` at the base; `b` holds `// plugins/openspec/hooks/gone.mjs` and `H/gone.mjs` exists; branch deletes `H/gone.mjs` and adds the map with the key `[b]` | `deleted H/gone.mjs: named by tests at origin/main`; `selected H/b.test.mjs by H/gone.mjs, scripts/test-map.json`; only `b` (AC-2) |
| P-7 | as P-6 with `{` as the base map | the P-6 lines (AC-2) |
| P-8 | as P-4 with no test naming `scripts/gone.py` | `selected the whole suite: no entry of scripts/test-map.json covers scripts/gone.py (deleted, and no entry or test at origin/main names: scripts/gone.py)`; every file starts (AC-3) |
| P-9 | as P-8, then the loose object of `scripts/gone.py`'s base blob removed (the probe of D-3) | `selected the whole suite: ... covers scripts/gone.py (deleted, and git failed searching origin/main for scripts/gone.py: error: 'refs/remotes/origin/main:scripts/gone.py': unable to read <sha>)`; every file starts (AC-3) |
| P-10 | P-1's map change and deletion plus the deletion of an unnamed `scripts/gone.py` | `deleted H/mod.mjs: the entry ...` before `selected the whole suite: no entry of scripts/test-map.json covers scripts/gone.py (deleted, and no entry or test at origin/main names: scripts/gone.py)`; `H/mod.mjs` is not in the reason (AC-3) |
| P-11 | the four trees of DP-23 (a) to (d), and P-1's tree on `GITHUB_HEAD_REF=train/7` | DP-23's lines; no `deleted` line (AC-4) |
| P-12 | base `H/mod.mjs: [a]`, map key `[a]`; branch renames `H/mod.mjs` to `H/mod2.mjs` and the key with it | `deleted H/mod.mjs: the entry H/mod.mjs of scripts/test-map.json at origin/main`; `selected H/a.test.mjs by H/mod.mjs, H/mod2.mjs, scripts/test-map.json`; only `a` (AC-1) |

In the expected lines `H` stands for the full folder; the file holds full paths.

Then P-13, the repository's own map: a scratch clone of this worktree at the branch head, in which the
script sets `refs/remotes/origin/main` to that head and runs
`git symbolic-ref refs/remotes/origin/HEAD refs/remotes/origin/main` (a clone's `origin/HEAD` names the
cloned branch, and `stalenessBase` reads `origin/HEAD` before `main`, `deliver-check.mjs` lines 339 to
346; readiness attempt 1, B-3), then a branch that deletes `plugins/openspec/hooks/standing-answers.mjs`
and `plugins/openspec/hooks/standing-answers.test.mjs` and drops the key and its `direct` entry from
`scripts/test-map.json`; `node scripts/test-suite.mjs --own-files` there is stopped with SIGTERM at its
first `start` line, and its lines up to it are recorded. Expected: `deleted
plugins/openspec/hooks/standing-answers.mjs: the entry plugins/openspec/hooks/standing-answers.mjs of
scripts/test-map.json at origin/main`; `selected` lines for `git-seam.test.mjs` and
`roadmap-loop-conductor.test.mjs` whose `by` holds `plugins/openspec/hooks/standing-answers.mjs`; a
`selected plugins/openspec/hooks/test-suite.test.mjs` line whose `by` holds `scripts/test-map.json` (the
repository map's key for it); the S8 scanners (`git-seam`, `guard`, `test-suite`, `test-tmp`) whose `by`
holds `plugins/openspec/hooks/standing-answers.test.mjs`; no `selected the whole suite` line. The run's
exit 143 is expected.

## Risks / Trade-offs

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A stale local `origin/<base>` selects from a stale base map | MEDIUM × LOW | ADR consequence (accepted); the same ref already sets the own files; the train's whole suite backstops |
| The name search misses a test that reaches the file by a basename or a joined path | MEDIUM × MEDIUM | the base entry is read first; the train runs everything (ADR, accepted) |
| A `-F` substring match selects a test that names a longer path holding the deleted one (`a/x.mjs` in `a/x.mjs.bak`) | LOW × LOW | it selects more, never fewer; stated in `CONTRIBUTING.md` as "holds its full path" |
| The fake answers a form differently from real git | LOW × MEDIUM | DP-24's differential case; task 1.2 adds the form when it differs |
| A git version reports an unreadable object differently from the probe of D-3 (git 2.50.1: status 0 or 1 with `error:` lines) | LOW × MEDIUM | D-3 classifies any stderr line as a failure whatever the status, and a status over 1 too, so either shape gives `{ error }`; the fixtures commit with no `gc` and no pack, the object path from `git rev-parse <rev>:<file>`; DP-17 runs on the CI's git as well |
| Loading `guard.mjs` beside the real path of `deliver-check.mjs` breaks where `deliver-check.mjs` is a link to a folder without `guard.mjs` | LOW × LOW | `deliver-check.mjs` itself imports `./guard.mjs` from that folder, so the import already fails there today |
| The whole-tree `git grep` is slow on a large base | LOW × LOW | one call per deleted path that reaches the name search; `-I -l` stops reading a file at its first hit |
| A sibling edits `scripts/test-suite.mjs` or `test-suite.test.mjs` | MEDIUM × LOW | the functions this plan edits are listed in `tasks.md`; a merge of the base before the evidence gate (CLAUDE.md) |

## Migration Plan

No data or format migration. Rollback is a revert of the runner and test edits: S7 then gives the
whole suite for a deleted path again (ADR 0036 decision 2 as it was), which is always a safe superset.

## Implementation plan

Dependency order: the pure rule (`selectTests`, `parseTestMap`) → the reader (`baseReader`) and its
wiring (`selectOwn`, `selectionLines`) → the fake's differential case → documents → proofs.

**Per surface.**
- Runner (`scripts/test-suite.mjs`): D-1 to D-5.
- Tests: `plugins/openspec/hooks/test-suite.test.mjs` (DP-1 to DP-23), `plugins/openspec/hooks/git-fake.test.mjs` (DP-24).
- Documents: `CONTRIBUTING.md`, ADR 0036's header.
- No hook, pack, workflow or CI file.

**File structure.** Modify: `scripts/test-suite.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`,
`plugins/openspec/hooks/git-fake.test.mjs`, `CONTRIBUTING.md`,
`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`; `scripts/git-fake.mjs` only if task
1.2 needs it. Create (conducting session, under the change folder): `proof/deleted-runs.mjs`,
`proof/deleted-runs.txt`, `proof/own-map-run.txt`, `proof/train-head.txt`,
`proof/train-head-run.txt`, the gate outputs. Delete: none.

**Estimate.** Optimistic 3.5 h, likely 5 h, pessimistic 7 h (implementation and verification; revised
after readiness attempt 1 for the map-file keys of every tree and the two classification cases of
DP-17; the pessimistic case is a fake-git gap).

| Component | Hours | Type | Risk |
|---|---|---|---|
| `selectTests` DP, `parseTestMap`, `deletedLines` | 0.75 | Core | LOW |
| `baseReader`, `selectOwn` wiring | 0.5 | Core | MEDIUM |
| DP-1 to DP-14 (pure rows) | 1.0 | Testing | LOW |
| DP-15 to DP-23 (reader and script runs) | 1.25 | Testing | MEDIUM |
| DP-24 and any fake form | 0.25 | Integration | MEDIUM |
| Header, `CONTRIBUTING.md`, ADR 0036 line | 0.25 | Documentation | LOW |
| Real-run proof P-1 to P-13, gates, train head | 1.0 | Testing | MEDIUM |

**Assumptions** (where the plan breaks if reality differs):
- `branchOwnPaths` returns the base branch whose `refs/remotes/origin/<base>` exists whenever it
  returns `paths` (`deliver-check.mjs` lines 366 to 381).
- Node resolves a symbolic link of an imported module to its real path, so `deliver-check.mjs`'s
  `./guard.mjs` is the real folder's (the comment of `tree()`, `test-suite.test.mjs` lines 76 to 79).
- `git grep -l -z` with one revision prints `<rev>:<path>` and a NUL per file, status 1 with no output
  when nothing matches (DP-24 checks it against real git before the code relies on it).
- The four suite folders are the ones `SUITE_FOLDERS` lists (`scripts/test-suite.mjs` line 33).

**Dependencies.** ADR 0025 decision 1 and ADR 0036 decisions 1, 2, 5, 6 (own files, the map, the
train's whole suite); ADR 0037 decision 5 (the direct tier); ADR 0041 decisions 1 to 3 (the seam, the
fake, its refusals); ADR 0046 (the `train head` row); `ADR [own-files-deleted-path]` (`decisions.md`).
No sibling change is in flight on these files on `origin/main` at `2f9ea4b7`.

## Open Questions

- The `ADRs:` list of `openspec/config.yaml` lacks ADR 0047 and will lack this record; whether the
  delivery or a later change adds them does not change this plan (non-goal).
