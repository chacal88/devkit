<!-- devkit-stage tasks result=passed attempt=1 commit=110482ee479227c1d3c672fec549d37664c554b5 -->
# Tasks

Change: `test-map-document-keys` · Date: 2026-12-08 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`, `proposal.md`, `release.md`). Script: `devkit-lite` (no `design.md`: the how is
below, H-1 to H-9). Plan base: `110482ee` on `main` `3784d582` (train 105).

Work only in the change's own worktree, on branch `test-map-document-keys`. The only files edited
outside `openspec/changes/test-map-document-keys/` are the new
`plugins/openspec/hooks/test-map-documents.test.mjs` and `scripts/test-map.json`, and the conductor
commits the two together (CLAUDE.md working rule: a change that adds a test under the suite's folders
edits the map in the same commit). No code of `scripts/test-suite.mjs` changes; no existing test file,
document, `CONTRIBUTING.md` or `CLAUDE.md` is edited. No task bumps a version, edits a `CHANGELOG.md`
line or a CI pin, or writes an ADR: `release.md` carries the release (`packs: []`). No whole-suite run.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.9, 1.10 |
| AC-2 | 1.1, 1.3, 1.4, 1.9, 1.10 |
| AC-3 | 1.4 |
| AC-4 | 1.1, 1.3, 1.9, 1.10 |
| AC-5 | 1.1, 1.2, 1.5, 1.9, 1.10 |
| AC-6 | 1.6, 1.9, 1.10 |

## The how

- H-1 The gap, at the plan base. Rule S6 of `selectTests` (`scripts/test-suite.mjs:198`) gives a `.md`
  path outside `plugins/` that no `files` key covers (S4 comes first, `:190`) no test. Of the 64
  Markdown files under `docs/`, 27 are read by a suite test in one of the two forms of H-3; 15 of those
  have an exact key and these 12 have none (readers by file and line; `slow` = in `map.slow`):

  | Document | Readers | Resolution |
  | --- | --- | --- |
  | `docs/adr/0011-the-change-coordinator-is-the-owners-session.md` | `change-loop-compozy:350,1080`, `roadmap-loop-followups:130,646` (slow) | exclusion |
  | `docs/adr/0012-the-reviews-check-follows-the-change-script.md` | `project-loop-documents:45` (slow) | exclusion |
  | `docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md` | `roadmap-loop-followups:123,607,645` (slow) | exclusion |
  | `docs/adr/0014-each-roadmap-change-runs-in-a-session-of-its-own.md` | `change-loop-remote-state-locate:375`, `stage-models-spend:214` (slow) | exclusion |
  | `docs/adr/0015-a-project-slice-is-a-change-delivered-in-one-pull-request.md` | `project-loop-documents:38` (slow) | exclusion |
  | `docs/adr/0016-stage-roles-write-their-own-files.md` | `change-loop-compozy:1050` (slow) | exclusion |
  | `docs/adr/0019-the-delivery-loop-tags-the-release-it-merged.md` | `release-tags:603` (slow) | exclusion |
  | `docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md` | `train-head-gate:747` (fast) | key |
  | `docs/adr/0027-the-archive-check-lets-the-release-pin-lines-pass-unnamed.md` | `deliver-check-archive-summary:563` (slow) | exclusion |
  | `docs/adr/0046-train-head-gate.md` | `train-head-gate:905` (fast) | key |
  | `docs/compozy-kit.md` | `change-loop-declared-ends:1077,1133` (slow) | exclusion |
  | `docs/coordination-design.md` | `change-loop-compozy:337,1028,1039`, `change-loop-declared-ends:1063`, `change-loop-remote-state-budget:370`, `delivery-models-archive:462`, `project-loop-documents:29`, `roadmap-loop-followups:111,658`, `stage-models-spend:272` (all slow) | exclusion |

  Every reader is a suite file under `plugins/openspec/hooks/`. A document key lists no slow test (the
  `test-map-hub-links AC-1 AC-2 AC-3 AC-4` case of `plugins/openspec/hooks/test-suite.test.mjs:1510`,
  through `slowDocumentLinks`, `:1477`; `CONTRIBUTING.md`, the map paragraph: "a document no fast test
  reads has no key unless it would then select the whole suite"), so the ten slow-only documents get an
  exclusion entry and no key.
- H-2 The map, `scripts/test-map.json` (sorted keys and sorted lists, one item per line, as every list
  of the file):
  1. `files` gets `"docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md"` between the keys of
     ADR 0021 and ADR 0026, and `"docs/adr/0046-train-head-gate.md"` between the keys of ADR 0026 and
     ADR 0048, each listing `["plugins/openspec/hooks/train-head-gate.test.mjs"]` (not in `slow`). No
     `direct` entry: under `--direct` rule S4 takes the key's `files` list (`scripts/test-suite.mjs:192`).
  2. The lists of the keys `scripts/test-map.json` and `scripts/test-suite.mjs` get
     `plugins/openspec/hooks/test-map-documents.test.mjs`, just before
     `plugins/openspec/hooks/test-map-skills.test.mjs`. That link is what the map's own rules need: M6
     refuses a suite test linked to nothing; M3 refuses a suite test as a key, so the test gets no key of
     its own; M5 covers scripts, not tests. The excluded documents get no key.
  3. `scanners` and `slow` are not edited (`scanners` is pinned exactly by `test-suite.test.mjs:2382`).
- H-3 The reads, function `documentReads(root)` of the new test: the Markdown files under
  `<root>/docs` (a walk, `node_modules` skipped, relative paths with `/`, sorted) and the `*.test.mjs`
  files under `<root>/plugins` and `<root>/scripts` (same walk), minus the new test file itself
  (`THIS_FILE`: its exclusion constant names the ten documents). A test file reads a document when its
  text holds the document's path literally, or when a match of the argument form (a quoted `docs`, then
  quoted segments separated by commas, the last ending in `.md`, single or double quotes) joined with `/`
  is that document's path. Only documents that exist under `<root>/docs` count, so a fixture path a test
  writes into a temporary folder (`docs/guide.md`, `docs/page.md`) is no read, and a match spanning a
  list of names (`SHIPPED_ROOTS` of `change-loop-declared-ends.test.mjs:1227`) resolves to no file. A
  comment that names the path counts as a read. Returns a `Map` from document path to its sorted readers.
  Out of reach, stated in the header: a read built at run time (a folder listing, a name prefix, a path
  held in a variable), such as `guard.test.mjs`'s listing of `docs/adr/`.
- H-4 The checker, the pure function `documentKeyProblems({ reads, map, excluded, suite })`, returning
  `{ unkeyed, stale }`, each a list of `{ path, why }` sorted by path:
  - `unkeyed`, for each read document not in `excluded`: no own key of `map.files` gives
    `NO_KEY = 'no exact key of files'` (a folder key such as `docs/adr/` does not count); a key whose
    value is not an array or is empty gives `EMPTY_LIST = 'an empty list selects no test'`.
  - `stale`, for each entry of `excluded`, the first that holds: an own key of `map.files` gives
    `STALE_KEYED = 'has a key of files'`; no reader in `reads` gives `STALE_UNREAD = 'is read by no test'`
    (an entry naming a file not on disk lands here too); a reader that is in `suite` and not in `map.slow`
    gives `STALE_FAST = 'is read by a fast test: <readers>'`. A reader outside the suite folders is
    neither fast nor slow and leaves the entry valid.
- H-5 The exclusion constant `EXCLUDED`, an object from document path to reason, holding exactly the ten
  documents H-1 resolves by exclusion; each reason names the slow readers, for example
  `'read only by slow tests: project-loop-documents'`. A second constant, `REPORTED_AT_BASE`, holds the
  12 paths of H-1 (the measure at `110482ee`, held as a constant: a test never reads git history).
- H-6 The test file. First line `// node scripts/test-suite.mjs plugins/openspec/hooks/test-map-documents.test.mjs`;
  header comments naming the invariant (every document under `docs/` a test reads has an exact `files`
  key listing a test, or an entry of `EXCLUDED` with its reason, and no entry of `EXCLUDED` is stale),
  the layer (the data of `scripts/test-map.json` read against the test files and documents on disk),
  the suite (this file, in a process of its own), the rules it leans on (S6 sends an unkeyed document
  to no test; the hub-links rule keeps slow tests out of a document key) and the limits of H-3. Imports:
  `node:test`, `node:assert/strict`, `node:fs`, `node:path`, `node:url`, `tmpFolder` from
  `./test-tmp.mjs` (the one way a test makes a temporary folder), and `readTestMap`, `suiteFiles` from
  `../../../scripts/test-suite.mjs`. No `skip` option. Cases, each named
  `test-map-document-keys <AC ids> T-<n> ...`, on synthetic roots made with `tmpFolder('devkit-test-map-documents-')`
  (documents under `docs/`, fixture tests under `plugins/openspec/hooks/`, the suite folder, unless the
  case says otherwise), with document names that exist in no real tree (`docs/x-a.md`, `docs/sub/x-b.md`):
  - T-1 (AC-2) a read document with no key is reported `{ path, why: NO_KEY }`; the same document with an
    exact key listing a test is not reported.
  - T-2 (AC-2) a read document whose key has an empty list is reported with `EMPTY_LIST`.
  - T-3 (AC-2) a read document covered only by a folder key (`docs/`) is reported with `NO_KEY`.
  - T-4 (AC-2) an unkeyed read document that is an entry of `excluded`, read only by a test in `map.slow`
    (the case first asserts the document is among the reads), is reported neither as unkeyed nor as
    stale.
  - T-5 (AC-4) an `excluded` entry that has an exact key is stale with `STALE_KEYED`, and is not unkeyed.
  - T-6 (AC-4) an `excluded` entry no test reads is stale with `STALE_UNREAD`; so is an entry naming a
    document that is not on disk.
  - T-7 (AC-4) an `excluded` entry read by a suite test not in `map.slow` is stale with `STALE_FAST`,
    the reason naming that test; the same entry read only by a test outside the suite folders
    (`scripts/x.test.mjs`) is not stale.
  - T-8 (AC-2) `documentReads` finds the literal form, the argument form with a sub folder
    (`'docs', 'sub', 'x-b.md'`) and without one (`'docs', 'x-a.md'`), in single and in double quotes.
  - T-9 (AC-2) `documentReads` finds no read for: a path, in either form, of a document not on disk; a
    read built from a variable (`join('docs', name)`); a test file under a `node_modules` folder; a test
    file at the path `THIS_FILE`. A root with no `docs/` folder gives an empty map.
  - T-10 (AC-1, AC-4, AC-5) the real repository: with `readTestMap(REPO_ROOT)` (no error), `suiteFiles(REPO_ROOT)`
    and `documentReads(REPO_ROOT)`, `documentKeyProblems` returns `{ unkeyed: [], stale: [] }`, its
    message naming each path with its reason and what to do (add an exact key listing the fast readers,
    else an `EXCLUDED` entry with its reason); every path of `REPORTED_AT_BASE` is read and is either an
    exact key or an `EXCLUDED` entry; the keys of ADR 0022 and ADR 0046 each deep-equal
    `['plugins/openspec/hooks/train-head-gate.test.mjs']` and that test is among the document's readers;
    `Object.keys(EXCLUDED)` deep-equals the ten paths of H-1, each reason a non-empty string; and
    `docs/coordination-design.md` (read only in the argument form) is among the reads, so that form
    works on the real tree.
- H-7 Red runs, by scratch edits under the slot, each restored after its run and each edited file's
  sha256 compared with the one taken before the edit (both in the proof file). T-10 asserts the
  `{ unkeyed: [], stale: [] }` step first. (a) Red first, the checker absent: the bodies of
  `documentReads` and `documentKeyProblems` replaced by returns of an empty map and of empty lists, the
  file run alone: T-1 to T-8 and T-10 (its `REPORTED_AT_BASE` step) fail; T-9, all negatives, passes. (b) AC-3, the rule removed: in `documentKeyProblems` only (not in
  `documentReads`), the loop over the read documents that fills `unkeyed` skips every document (a
  `continue` as its first statement): T-1, T-2 and T-3 fail, every other case passes. (c) AC-5, the
  base: `EXCLUDED` emptied in the test file and the two keys of H-2 step 1 removed from
  `scripts/test-map.json`, the file run alone on T-10: T-10 fails at its first step and its message
  names exactly the 12 paths of H-1, each with `NO_KEY`. The scratch edits never reach a commit.
- H-9 The tests that pin the map, searched by path, by `files`, `slow`, `direct`, `scanners`, document
  key and list contents (`grep` of `test-map.json`, `readTestMap`, `map.files`, `map.direct`,
  `map.scanners` in every suite folder; `scripts/check.py` reads no map; no document states a count of
  map keys or of suite files). Each stays green unedited with H-2's edits:
  - `test-suite.test.mjs:1442` `selective-tests-by-map-2 AC-9 AC-2 T-16`: `mapProblems` of the
    repository's map is empty: the new keys exist (M1), list a suite test (M2), are no suite test (M3)
    and no `shared` key (M4); the new test is linked (M6).
  - `test-suite.test.mjs:1510` `test-map-hub-links AC-1 AC-2 AC-3 AC-4`: the two new document keys list
    no slow test and are not empty; the named documents' readers and the hubs' dropped links do not
    involve them. `:1617` (`AC-3`, `AC-4`) and `:1669` (`fast-suite AC-8`, the six hub keys) read only the
    hub keys, which H-2 does not touch.
  - `test-suite.test.mjs:1450` (the `scripts/test-suite.mjs` entry holds `test-suite.test.mjs` and not
    `ship-entry.test.mjs`) and `git-seam.test.mjs:506` (`git-seam-tests M-1`, the same entry holds
    `git-fake.test.mjs`): `includes` checks, kept.
  - `test-suite.test.mjs:2377` (`scanners` deep-equal, the live files' readers, the agent folder key) and
    `:2567` (`map.direct` deep-equal): `scanners` and `direct` are not edited.
  - `test-suite.test.mjs:1458`, `:2601`, `:2627` and `:2657` (`train-head-selection-nits T-2`,
    `test-map-named-roadmaps`, `test-map-adr-amendments`): read keys H-2 does not touch.
  - `test-map-skills.test.mjs`: only `SKILL.md` keys and the tests listing it alone.
  - `guard.test.mjs:2527` (`delivery.live` files mapped), `:2555` (fixtures modules' keys) and `:2581`
    (split parts reading a live document): the new test reads neither `openspec/roadmap.md` nor
    `openspec/config.yaml` and imports no fixtures module.
- H-8 Runs. Every suite run waits for the coordinator's slot, runs as a background command of the
  tool, never with a shell `&`, never while `/var/tmp/devkit-suite/whole-suite.lock` exists, with
  `env TMPDIR=/var/tmp/devkit-suite` before the command on macOS; the `evidence.md` row keeps the
  command as written here and names the prefix in its result column. Each run's output is saved under
  `openspec/changes/test-map-document-keys/proof/`, headed with `uptime` and the command, home paths
  written `$HOME`. The implementer writes no proof and runs no test file; every check reads the
  working tree (`git status --short`, `git diff origin/main`).

### Gate selection

The change's own files outside its folder are `scripts/test-map.json` (S4: its key lists
`test-map-documents`, `test-map-skills` and `test-suite`, no `direct` entry) and
`plugins/openspec/hooks/test-map-documents.test.mjs` (S1, and S8: the five `scanners`, `git-seam`,
`guard`, `test-suite`, `test-tmp` and `unnumbered-adr-citations`): seven files. The `--direct` tier
selects the same seven (neither own file has a `direct` entry), so the change has one product state and
one selective gate, the last phase's gate, which is the evidence gate:
`node scripts/test-suite.mjs --own-files` with `python3 scripts/check.py`. The hub-links pin of AC-6
runs inside it (`test-suite.test.mjs`).

### Estimate and risks

Optimistic 2 h, likely 3 h, pessimistic 5 h (the test file 1.5 h, the map 0.25 h, runs and proof 1 h).

| Risk | P x I | Mitigation |
| --- | --- | --- |
| A sibling merged into `main` adds a document read before this change's evidence | MEDIUM x LOW | merge `origin/main` before the evidence run; T-10 names the new path; resolve it in this change by H-1's rule |
| The argument form matches across a list of names and hits a real document | LOW x LOW | only paths on disk count; a hit is resolved as a read (key or entry); T-9 pins the miss on a fixture path |
| A fast test later names an excluded document in a comment | LOW x LOW | `STALE_FAST` reports it; the fix is a key listing that test, which the hub-links rule allows |
| The check runs at a change's gates only when the map or the test is an own file (it is no scanner) | MEDIUM x LOW | the train's whole suite runs it; joining `scanners` needs an edit of the pin at `test-suite.test.mjs:2382`, outside AC-6, named in the retro as a follow-up candidate |

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | every read document is keyed or excluded on the real tree | T-10, the `{ unkeyed: [], stale: [] }` step |
| AC-1 | the new test passes | run 1.3 (`proof/green-alone.txt`) and gate 1.9, 1.10 |
| AC-2 | unkeyed and unlisted: reported with its path (no key) | T-1 (asserts path and `NO_KEY`) |
| AC-2 | green when keyed | T-1, second step |
| AC-2 | green when listed | T-4 |
| AC-2 | a key with an empty list counts as absent | T-2 (asserts `EMPTY_LIST`) |
| AC-2 | a folder key counts as absent | T-3 |
| AC-2 | the read is found in the literal form | T-8 |
| AC-2 | the read is found in the argument form, with and without a sub folder, each quote style | T-8 (asserts each of the four) |
| AC-2 | a path not on disk, a run-time read, `node_modules` and `THIS_FILE` give no read | T-9 (asserts each of them) |
| AC-3 | with the rule removed the AC-2 cases fail | run 1.4 (b), `proof/mutation.txt` (T-1, T-2, T-3 red) |
| AC-3 | with the checker absent the cases fail (red first) | run 1.4 (a), `proof/red-first.txt` |
| AC-4 | stale: the entry has a key | T-5 |
| AC-4 | stale: the entry is read by no test | T-6 (asserts the unread entry and the entry not on disk) |
| AC-4 | stale: the entry is read by a fast test | T-7, first step |
| AC-4 | an entry read only outside the suite is not stale | T-7, second step |
| AC-4 | no entry is stale on the real tree | T-10 |
| AC-5 | the 12 reported at the base are listed in the plan | H-1 table and `proposal.md` |
| AC-5 | the 12 are what the test reports before the map edit | run 1.5 (c), `proof/red-base.txt` |
| AC-5 | each ends keyed or excluded | T-10 (`REPORTED_AT_BASE` step, the two keys, the ten entries) |
| AC-6 | `scripts/test-suite.mjs` and every other test untouched | task 1.6 (`proof/diff-check.txt`) |
| AC-6 | the hub-links pin still passes | gate 1.9 (`test-suite.test.mjs` selected); run 1.3 runs only the new file |

## 1. The check and the map

- [x] 1.1 Write `plugins/openspec/hooks/test-map-documents.test.mjs` as H-3 to H-6 state: `documentReads`, `documentKeyProblems`, the constants `THIS_FILE`, `NO_KEY`, `EMPTY_LIST`, `STALE_KEYED`, `STALE_UNREAD`, `STALE_FAST`, `EXCLUDED` (the ten documents of H-1) and `REPORTED_AT_BASE` (the 12), and the cases T-1 to T-10; check: `node --check plugins/openspec/hooks/test-map-documents.test.mjs` exits 0 and `git status --short` shows the file untracked (AC-1, AC-2, AC-4, AC-5).
- [x] 1.2 Edit `scripts/test-map.json` as H-2 states (two document keys, the new test in two lists, nothing else); check: `python3 -c "import json;json.load(open('scripts/test-map.json'))"` exits 0 and `git diff --numstat origin/main -- scripts/test-map.json` shows 0 deleted lines (AC-1, AC-5).
- [x] 1.3 Conductor: right after 1.2, run the new file alone under H-8, `node scripts/test-suite.mjs plugins/openspec/hooks/test-map-documents.test.mjs`: every case passes, saved as `proof/green-alone.txt` (conventions: a new test runs alone right after the map edit) (AC-1, AC-2, AC-4).
- [x] 1.4 Conductor: red runs (a) and (b) of H-7, each with `node scripts/test-suite.mjs plugins/openspec/hooks/test-map-documents.test.mjs` under H-8, the file restored after each and its sha256 equal to the one before: (a) fails on the cases H-7 names, saved as `proof/red-first.txt`; (b) fails on T-1, T-2 and T-3 only, saved as `proof/mutation.txt` (AC-2, AC-3).
- [x] 1.5 Conductor: red run (c) of H-7, `node scripts/test-suite.mjs --test-name-pattern="T-10" plugins/openspec/hooks/test-map-documents.test.mjs` under H-8 on the scratch edits of the test file and the map, both restored after with their sha256 equal: T-10 fails naming exactly the 12 paths of H-1, saved as `proof/red-base.txt` (AC-5).
- [x] 1.6 No behaviour change: `git diff origin/main -- scripts/test-suite.mjs` prints nothing, `git diff --name-status origin/main` lists only `scripts/test-map.json` (M), the new test file (A) and files under `openspec/changes/test-map-document-keys/`, and no other `*.test.mjs` file; output saved as `proof/diff-check.txt` (AC-6).
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files`, run under H-8 (AC-1, AC-2, AC-4, AC-5, AC-6); output saved as `proof/gate-own-files.txt`; its own `pass` row in `evidence.md` with its `selected` lines (the seven files of the gate selection) and its `suite:` line, made again after any later base merge that stales the evidence.
- [x] 1.10 Gate: `python3 scripts/check.py` green (AC-6); its own `pass` row in `evidence.md`.

## Workflow follow-up

- Archive the change after the review bench approves it and the train merges it.
- Retro: name the follow-up candidate of joining the new test to `scanners` (the pin at `test-suite.test.mjs:2382`).
