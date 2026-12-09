<!-- devkit-stage proposal result=passed attempt=1 commit=110482ee479227c1d3c672fec549d37664c554b5 -->
# Proposal

Change: `test-map-document-keys` · Date: 2026-12-08 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`; declared by the retro of `test-map-adr-amendments`, 2026-12-08).

## Why

`test-map-adr-amendments` mapped only ADR 0017, so an edit of any other document that a test reads
still selects no test at a change's gates: rule S6 of `scripts/test-suite.mjs` sends a Markdown file
outside `plugins/` that no `files` key covers to no test, and the test that reads it first runs on the
train (the review trigger of ADR 0036). Nothing tells a change that it added such a read without a key.
A test of the map closes that: every `docs/**/*.md` file a test reads is a key or is left out on
purpose, with its reason.

## What Changes

- New suite test `plugins/openspec/hooks/test-map-documents.test.mjs`, in the form of
  `plugins/openspec/hooks/test-map-skills.test.mjs`: it finds the documents under `docs/` that a
  `*.test.mjs` file under `plugins/` or `scripts/` reads (a literal `docs/...md` path, or the argument
  form `'docs', '<sub>', '<name>.md'`, counted only when the file exists on disk), and reports, by path,
  each one that has no exact `files` key with a test in `scripts/test-map.json` and is not on the test's
  own exclusion list. It also reports a stale exclusion: an entry that has a key, that no test reads, or
  that a fast suite test reads. Reads built at run time (a folder listing, a name prefix) are out of
  its reach, and its header says so.
- The 12 documents the check reports on `main` today (measured at `110482ee`, 27 of the 64 documents
  under `docs/` read by a test, 15 of them keyed), each resolved here:
  - keyed, listing their one fast reader `plugins/openspec/hooks/train-head-gate.test.mjs`:
    - `docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`
    - `docs/adr/0046-train-head-gate.md`
  - on the exclusion list, read only by slow tests (a document key lists no slow test: the
    `test-map-hub-links` rule, pinned by `plugins/openspec/hooks/test-suite.test.mjs` and stated in
    `CONTRIBUTING.md`):
    - `docs/adr/0011-the-change-coordinator-is-the-owners-session.md`
    - `docs/adr/0012-the-reviews-check-follows-the-change-script.md`
    - `docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md`
    - `docs/adr/0014-each-roadmap-change-runs-in-a-session-of-its-own.md`
    - `docs/adr/0015-a-project-slice-is-a-change-delivered-in-one-pull-request.md`
    - `docs/adr/0016-stage-roles-write-their-own-files.md`
    - `docs/adr/0019-the-delivery-loop-tags-the-release-it-merged.md`
    - `docs/adr/0027-the-archive-check-lets-the-release-pin-lines-pass-unnamed.md`
    - `docs/compozy-kit.md`
    - `docs/coordination-design.md`
- `scripts/test-map.json`: the two keys above, and the new test added to the lists of the keys
  `scripts/test-map.json` and `scripts/test-suite.mjs` (the file reads the map and imports the
  script's readers, as `test-map-skills.test.mjs` does), so rule M6 finds it linked.
- No code of `scripts/test-suite.mjs` changes, no existing test file is edited, no document is edited.

Non-goals: making a slow reader fast or keying a slow-only document to an unrelated test; documents
outside `docs/`; reads built at run time; checking that a key lists every fast reader (only that the
key exists with a test); any change of rules S1 to S8; adding the new test to the map's `scanners`
(that list is pinned exactly by `test-suite.test.mjs`, and AC-6 keeps every other test untouched).

## Acceptance criteria

- AC-1: On main with this change, every document a test reads is an exact key of `files` in `scripts/test-map.json` or is an entry of the exclusion list, and the new test passes.
- AC-2: A document read by a test and in neither place is reported by the test with its path (red with a document unkeyed and unlisted, green when keyed or listed); a key with an empty list counts as absent.
- AC-3: The check is red when its rule is removed: with the checker neutralised the test of AC-2 fails, shown once by a scratch edit.
- AC-4: An exclusion entry that has a key, is read by no test, or is read by a fast test is reported as stale.
- AC-5: The 12 documents the test reported on main before any map edit are listed in the plan, and each ends with a key or an exclusion entry in this change.
- AC-6: No behaviour changes: `scripts/test-suite.mjs` and every other test are untouched, and the hub-links pin (a document key lists no slow test) still passes.

## Capabilities

### New Capabilities

### Modified Capabilities

None: the change adds a repository test and two map keys; no pack behaviour and no requirement of
`openspec/specs/test-suite/spec.md` changes, so `.openspec.yaml` sets `skip_specs: true`, as the
sibling map changes `test-map-skill-files` and `test-map-adr-amendments` did.

## Impact

- Repository tooling only: the new `plugins/openspec/hooks/test-map-documents.test.mjs` and
  `scripts/test-map.json` (data). No pack's behaviour changes: `release.md` says `packs: []` (ADR 0034).
- A later change whose own files include ADR 0022 or ADR 0046 runs `train-head-gate.test.mjs` at its
  gates instead of no test; a change that edits the map runs the new check.
- Dependencies: `test-map-adr-amendments`, merged and archived (its ADR 0017 key is on `main`).
- Exit criteria: `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` green;
  `openspec validate test-map-document-keys --type change --strict` passes.
- Decisions cited: ADR 0036 (the map, rule S6, the review trigger), ADR 0037 decision 5 (the direct
  tier and the scanners of S8), ADR 0026 (suite tests under `plugins/`, one process per file), ADR 0034
  (the release at merge); ADR 0022 and ADR 0046 are mapped, read only.
- Open decisions inherited: none.
