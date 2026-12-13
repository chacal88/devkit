Verdict: rejected
Commit: 747adca9971c0ca58ba246282357b9174a4bf138

## Coverage analysis — ship-change-skill-reader-map (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/guard.test.mjs:2913 — [5] Static one-line reads escape the live guard and no stated limit names them: `readFileSync(new URL('../../../openspec/config.yaml', import.meta.url))`, a template `${REPO_ROOT}/openspec/config.yaml`, a root built with `'../../..'` as one segment, and `'adr/<name>.md'` as one segment all give no read in a probe of liveDocumentReads, so a test doing this and missing from the key turns nothing red (none on the tree today); write in: the T-4a/T-4b rows of this test (cover the form, or pin it as a non-read and name it in the Limits comment and proposal.md).
- [nit] plugins/openspec/hooks/guard.test.mjs:2927 — [4] The fixtures-to-fixtures closure of liveDocumentReads is unpinned: cut to direct imports only, the probe loses 0 of 49 reads on the tree and no T-4a row imports through two modules, so a reader function declared two modules away would be dropped silently; write in: an x-two-hop row of T-4a in guard.test.mjs.
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:116 — [4] STATEMENT_START's split at an unexported declaration is unpinned: the only unexported reader of HELPER_MODULES (`const hidden`) follows an export that is already a helper, so dropping `const` from the pattern keeps T-1/T-2 green while a non-reading export above an unexported reader would be counted; write in: HELPER_MODULES, an exported non-reader directly before an unexported reader.
- [nit] plugins/openspec/hooks/guard.test.mjs:2913 — [3] The `resolve(` arm of INLINE_ROOT_JOIN is unpinned: every inline row of T-4a/T-4b uses join, and removing `|resolve` loses no read on the tree; write in: one `resolve(HERE, '..', '..', '..', ...)` row of T-4a.
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:117 — [3] The `export let` and `function*` forms of EXPORTED_HELPER, both listed in H-1 step 4, have no fixture row, so dropping either keeps the suite green and a skill helper written that way is missed; write in: HELPER_MODULES and the T-1 expected list.
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:158 — [3] A caller through an alias (`import { shipSkill as s }` then `s()`), or a helper exported by a later `export { f }` or `export default`, is not counted and is not among the stated limits (only re-export `from` is); none on the tree today; write in: a near row of the skillReaders test plus the limits comment.
- [praise] plugins/openspec/hooks/guard.test.mjs, test `ship-change-skill-reader-map AC-2 AC-3 AC-4 live document keys` — The real-tree assertion is guarded against passing vacuously by the named inclusions, and the recorded mutations (MA-1 to MA-6, MB-1 to MB-10, MM-2 to MM-4) each turn the named part red.

In-scope surfaces: the suite's own guards (`plugins/openspec/hooks/guard.test.mjs`, `test-map-documents.test.mjs`, `test-suite.test.mjs`) and `scripts/test-map.json`. No product code changes.

Blocking gaps (8-10 without a plan): 0

Seams checked:
- `skillReaders` -> `skillHelpers`: caught by the T-2 `skillReaders` test and the existing E-1/E-2 (recorded MA-1).
- second and later passes of `skillHelpers`: caught by T-1/T-2 (MA-2).
- real tree -> skill key: caught by E-2 (MA-6).
- real tree -> live document keys: caught by T-4d (MM-2 to MM-4).
- the four new `openspec/config.yaml` entries: caught by T-4d and by the `CONFIG_LIVE_READERS` and `test-map-hub-links` pins of `test-suite.test.mjs`.
- only the test's own text is searched: caught by T-4d (probe: searching the fixtures texts too adds `delivery-train-next.test.mjs`, which the config key does not list).
- transitive fixtures closure of `liveDocumentReads`: gap (F2).
- `resolve(` inline arm: gap (F4).

Mutation runs: 0. No test file or suite was run, as the round asked; the gate results given for this head were used. The probe figures in F1, F2 and F4 come from a scratch script outside the tree that evaluates the predicates of `guard.test.mjs` over the tree's source texts and runs no test.

Note, not scored: in `skillHelpers` a statement runs to the next declaration, so the leading comment of the next declaration belongs to the one above it; a comment holding `shipSkill()` there would make that export a helper. It only over-selects, and E-2 would report it, not hide it.

### Well covered
- A helper reading the skill directly or through another helper, and its callers by name or namespace: the `skillHelpers` and `skillReaders` tests of `ship-change-skill-reader-map AC-1`.
- The slow-reader rule for ADR keys against the live files: T-4c r1, r2, r5, r6.
- A name not on disk, a folder, a variable, two folders up, another root, a longer name and a plain string are not reads: T-4b.

### Summary
- 6 findings (0 blocking, 1 important, 5 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
