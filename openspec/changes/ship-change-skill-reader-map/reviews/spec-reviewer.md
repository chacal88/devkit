Verdict: rejected
Commit: 747adca9971c0ca58ba246282357b9174a4bf138

## Spec review — ship-change-skill-reader-map

### Findings
- [important] plugins/openspec/hooks/guard.test.mjs (INLINE_ROOT_JOIN, liveDocumentReads); requirements.md AC-2 and AC-4 — Partial coverage of AC-2: static reads outside H-3's forms are not seen and are not among the stated limits, e.g. the fast refused-commit.test.mjs reads ADR 0048 through `repoFile` (a reader function built on an inline three-up join, line 219; literal call at line 670), so dropping it from that key leaves T-4 green; a folder constant (`join(ADR_DIR, '0048-x.md')`), `'../../..'` as one segment and `new URL('../../../openspec/config.yaml', ...)` are missed too (all four checked with the block's own functions), while AC-4 names only run-time-built reads and release.md says the test finds every suite test that reads these documents.
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs (EXPORTED_HELPER, comment above skillHelpers); AC-1 and AC-4 — A helper exported by a later `export { name }` list (no `from`) or by `export default function` is not found, and the stated limits name only the re-export `export { x } from`; no skill reader on the tree uses either form today.

In-scope specs: openspec/changes/ship-change-skill-reader-map/requirements.md (AC-1 to AC-4; the change sets `skip_specs: true`), openspec/specs/test-suite/spec.md (read end to end; no requirement of it changes or is affected). ADR cross-check: ADR 0036 decision 1 (the committed map), on the side of the map's data.

### Coverage

| Requirement | Status |
|-------------|--------|
| AC-1: a caller of an exported skill helper, direct or through another, missing from the key fails; a new helper is found with no test edit | covered |
| AC-2: a suite test outside the split families that reads a live document and is missing from its key fails, naming test and key | partial (F1) |
| AC-3: every reader AC-2 finds is in its key; green on the tree | covered |
| AC-4: the limit on run-time-built reads is stated in the new comment and in proposal.md | covered |
| test-suite spec: all requirements | unaffected (no runner behaviour changes) |

### Checks made

- No test file or suite was run. The block's derivation functions were extracted to the scratch folder and run read-only over the tree: `liveKeyProblems` returns no problem at this head, and a text search of the suite tests found no statically written repository read of `openspec/roadmap.md` or `openspec/config.yaml` that is both unseen and unlisted.
- `scripts/test-map.json` gains exactly the four `openspec/config.yaml` entries; the two pin edits in `test-suite.test.mjs` match them.
- No scope creep: the files outside the change folder are the four the plan names, and each edit derives from AC-1 to AC-4.
- The gate results are the recorded ones (evidence gate 579 of 579, `scripts/check.py` passed).

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
