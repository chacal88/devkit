<!-- devkit-stage proposal result=passed attempt=1 commit=7896195fd318c0531662f53c539e076604ba5694 -->
# Proposal

Change: `ship-change-skill-reader-map` · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md); the two lines `ship-change-skill-reader-map` and
`live-reader-guard-outside-families` of `openspec/roadmaps/suite.md`; [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-9). Plan base: the
branch at `7896195f`, opened on `main` at `f87627a4` (train 140). The local `origin/main` is at
`7f88c314` (train 141). `git diff --stat f87627a4 origin/main` names none of this change's files. The
one suite file it changes, `roadmap-loop-sessions.test.mjs`, adds no read of a live document or of
the skill. No fetch was made for this plan.

## Why

Two guards of the suite's map work from a narrower view than the tests they guard. The `ship-change`
skill guard of `plugins/openspec/hooks/test-map-documents.test.mjs` (`skillReaders`) knows one exported
helper, `shipSkill()`, by a hardcoded name. A new helper that reads the skill, or one that calls
`shipSkill()`, gives skill readers that the key does not list, and no test says so. The live-reader
guard of `plugins/openspec/hooks/guard.test.mjs` checks only the split test families. Applied to every
suite test, its derivation finds 19 readers of a live document, and `files["openspec/config.yaml"]` of
`scripts/test-map.json` misses some of them. An edit of the config then selects none of those tests.

## What Changes

- `plugins/openspec/hooks/test-map-documents.test.mjs`: a new `skillHelpers(root, skill)` derives the
  exported helpers that read a skill. It scans every non-test `.mjs` module under `plugins/` and
  `scripts/`, and finds a helper that reads the skill directly or calls a helper already found.
  `skillReaders` counts a call of any helper found, in place of the hardcoded `shipSkill(` form. Three
  new tests come in (T-1 to T-3). The `shipSkill` rows of the existing test
  `specs-strict-map-every-spec AC-4 skillReaders and skillKeyProblems: ...` gain the module that
  declares the helper. On the tree the derivation finds `shipSkill` alone, so the skill's key is not
  edited (H-1, H-2).
- `plugins/openspec/hooks/guard.test.mjs`: one new block, added after the test `split-parts-guard-reach
  AC-4 liveReaders: ...` and before the comment that opens the `fixtures-test-map-importers` block. No
  existing line is edited, the import lines included. The block reuses `rootConstants`,
  `readerFunctions`, `importedPaths`, `FIXTURES_MODULE` and `escapeRegExp`. It adds an inline form (a
  `join(` or `resolve(` call three folders up), a read form that names its document, `liveDocumentReads`
  and `liveKeyProblems`, and one test, T-4, as requirements.md's assumption 2 says. Its last part
  reads the real tree and covers every suite test, so the tests outside the split families are covered. The split guard and `delivery.live` are unchanged
  (H-3 to H-5).
- `scripts/test-map.json`: `files["openspec/config.yaml"]` gains
  `plugins/openspec/hooks/compozy-driver.test.mjs`, `plugins/openspec/hooks/git-fake.test.mjs`,
  `plugins/openspec/hooks/roadmap-board.test.mjs` and `plugins/openspec/hooks/specs-strict.test.mjs`, in
  byte order: 4 lines added, none removed. These are the only gaps the H-3 forms find on the tree. The
  `openspec/roadmap.md` key lists its 4 readers. Each fast test that reads an ADR file is in that file's
  key. The 7 ADR files that only slow tests read have no key, and `EXCLUDED` of
  `test-map-documents.test.mjs` lists each of them (H-6).
- `plugins/openspec/hooks/test-suite.test.mjs`: two pins list the readers of `openspec/config.yaml`.
  They are `readers['openspec/config.yaml']` of `test-map-hub-links AC-1 AC-2 AC-3 AC-4 the
  repository's map links no slow test ...` and `CONFIG_LIVE_READERS` of `fast-suite AC-8 the
  repository's map lists the scanners, ...`. Each gains the four stems, and the comment above each one
  names this change as their source (H-7).
- **Limit (AC-4).** Neither guard sees a read built at run time. That covers a folder listing, a file
  name held in a variable, and a path that a product module or a helper builds from a root or a name it
  is given (`GUARD.readLiveSetting(repoRoot)`, for example). The skill guard also misses three things: a
  helper that reads the skill through an unexported function of its module, a re-export
  (`export { x } from`), and an exported constant that holds the skill's text or path. The live guard
  also misses a document named only inside a helper body of a fixtures module, and a call that spans
  lines. Static forms outside the read forms are not seen either: a `new URL(...)` path, a template
  string, `'../../..'` as one segment, a folder constant, and `'adr/<name>.md'` as one segment. The
  skill guard does not see a local `export { name }` list, `export default`, a path held in an
  unexported constant, or a caller through an import alias. Both new comments state these limits.

Review round 1 added one read form: a reader function built on the inline join, such as `repoFile` of
`refused-commit.test.mjs`. It adds two reads on the tree and no missing key entry.

Non-goals: `delivery.live` does not change and no module is added. The Review trigger of ADR 0044 has
fired: readers of a live document sit outside the conductor's list, as they did before this change;
the retro proposes the follow-up. The derivation is not moved out of
`guard.test.mjs`; that cleanup goes to the retro. A read built at run time stays unguarded. No other map
key is edited. No ADR, no spec and no screen.

## Acceptance criteria

- AC-1: a suite test that calls an exported helper of a non-test module that reads the `ship-change`
  skill, directly or through another exported helper, and is not in the skill's key of
  `scripts/test-map.json`, fails a test that names it; a new helper of that kind is found without
  editing the test (mutation proof).
- AC-2: a suite test outside the split families that reads `openspec/roadmap.md`, `openspec/config.yaml`
  or a `docs/adr` file and is missing from that document's key of `scripts/test-map.json` fails a test
  that names the test and the key; the two live files list slow tests too, and a `docs/adr` key lists
  none.
- AC-3: every current reader found by AC-2 is listed in its key, so the guard is green on the tree
  (`openspec/config.yaml` gains at least `roadmap-board.test.mjs` and `specs-strict.test.mjs`).
- AC-4: the limit on run-time-built reads is stated in the new test's comment and in `proposal.md`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The change adds guards to the suite's own tests and four entries to its map, and no requirement
of a canonical spec changes. `.openspec.yaml` therefore sets `skip_specs: true`, as the earlier
map-guard changes did (`split-parts-guard-reach`, `test-map-documents-scanner`).

## Impact

- Surfaces: the suite's tests and map only. The files are `plugins/openspec/hooks/guard.test.mjs`,
  `test-map-documents.test.mjs`, `test-suite.test.mjs` and `scripts/test-map.json`. No hook, skill,
  agent, schema or doc changes, and `release.md` says `packs: []`.
- Selection: an edit of `openspec/config.yaml` also selects the four tests added to its key, all of
  them fast. This change's own `--own-files` selection is 8 files in both tiers (H-8).
- Dependencies: `specs-strict-map-every-spec` and `split-parts-guard-reach`. The first is on the base:
  the skill key lists `guard.test.mjs`, and `skillReaders` and `skillKeyProblems` exist. The second is
  archived on the base, and its derivation is reused. Sibling changes `tick-leftover-code-removal` and
  `guard-other-modes-crash` edit `guard.mjs` and `guard.test.mjs` and land first. This change touches
  only the insertion point named above, and its base merge before the evidence gate takes them in
  (task 2.10).
- Decisions cited:
  - ADR 0036 decision 1 ("A file committed in the repository maps each script or source file to the
    test files that cover it"), on the side of the map's data.
  - ADR 0036 decision 4, and ADR 0037 decision 5 for the direct tier: the selective gates.
  - ADR 0041: the fake git by default.
  - ADR 0044 decision 13 (the conductor owns the machine's test capacity): `--concurrency=3` and the
    slot.
  - ADR 0034: the release note.
  - ADR 0052: the owner's plan approval.

  The rule that keeps slow tests out of a document key is the `test-map-hub-links` pin of
  `test-suite.test.mjs`, not an ADR. Open decisions inherited: none.
