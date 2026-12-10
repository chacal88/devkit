<!-- devkit-stage proposal result=passed attempt=1 commit=6c52fde84ab603b08f8b545cc84188d3e16d29f8 -->
# Proposal

Change: `test-map-documents-scanner` · Date: 2026-12-10 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`; declared by the retro of `test-map-document-keys`, 2026-12-09). Plan base: `fa134c42` on `main`.

## Why

`plugins/openspec/hooks/test-map-documents.test.mjs` reads every `*.test.mjs` file under `plugins/` and
`scripts/` to find the documents a test reads, but it is not one of the map's `scanners`, so a change
that adds, moves or deletes a test file under `plugins/` does not run it by rule S8 of
`scripts/test-suite.mjs`, and a new document read without a key is first caught on the train. Listing it
under `scanners` makes every such change run the document-key check at its own gates.

## What Changes

- `scripts/test-map.json`: `scanners` gains `plugins/openspec/hooks/test-map-documents.test.mjs`, third
  in the list, in alphabetical order (`git-seam`, `guard`, `test-map-documents`, `test-suite`,
  `test-tmp`, `unnumbered-adr-citations`, all under `plugins/openspec/hooks/`). One line added, none
  removed.
- `plugins/openspec/hooks/test-suite.test.mjs`: the existing pin, test
  `fast-suite AC-8 the repository's map lists the scanners, the live files' readers and every agent file`,
  asserts the six names in that order instead of five; the invariant comment above it, which says
  "the three scanners", says "the six scanners". Two lines added and two removed, no test added.
- No change to `scripts/test-suite.mjs` or to any selection rule; no document, `CONTRIBUTING.md` or
  `CLAUDE.md` edit (`CONTRIBUTING.md` describes `scanners` without listing or counting them).

Non-goals: any change to rule S8 or to `scripts/test-suite.mjs`; a second, duplicate pin in
`test-map-documents.test.mjs` (requirements.md, Out of scope).

## Acceptance criteria

- AC-1: `scanners` in `scripts/test-map.json` names `plugins/openspec/hooks/test-map-documents.test.mjs`, and the edited pin passes.
- AC-2: The pin is red when that entry is dropped from the map (shown once by a scratch edit under the slot).
- AC-3: `node scripts/test-suite.mjs --own-files --direct` on the branch selects the documents test because the map changed; the `selected` line is the proof.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change is test-selection data and its pin, no spec-level behaviour (`skip_specs: true` in
`.openspec.yaml`).

## Impact

- Repository tooling only: `scripts/test-map.json` and `plugins/openspec/hooks/test-suite.test.mjs`.
  No pack's shipped behaviour changes, so `release.md` reads `packs: []`.
- Every later change that adds, moves or deletes a test file or fixtures module under `plugins/` runs
  one more file at its gates: `test-map-documents.test.mjs`, a fast test (not in `slow`).
- Exit criteria: `node scripts/test-suite.mjs --own-files --direct`, `node scripts/test-suite.mjs --own-files`
  and `python3 scripts/check.py` pass, each its own `evidence.md` row;
  `openspec validate test-map-documents-scanner --type change --strict` passes.
- Decisions cited: ADR 0036 (a change runs only the tests its own files map to), ADR 0037 (decision 5:
  the direct tier of the phase gates, with the scanners of rule S8), ADR 0034 (the release note). No
  open decision inherited; no new ADR.
