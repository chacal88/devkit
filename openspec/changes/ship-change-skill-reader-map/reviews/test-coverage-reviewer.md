Verdict: approved
Commit: 19e8e498a5106c422ec9c7df36be7c97d5933e36

## Coverage analysis — ship-change-skill-reader-map (origin/main...HEAD, round 2)

### Findings
- [important] plugins/openspec/hooks/guard.test.mjs:2913 — [5] Static one-line reads escape the live guard and no stated limit names them: `new URL('../../../openspec/config.yaml', import.meta.url)`, a template `${REPO_ROOT}/openspec/config.yaml`, `'../../..'` as one segment and `'adr/<name>.md'` as one segment give no read, so a test doing this and missing from the key turns nothing red; write in: the T-4a/T-4b rows and the Limits comment. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/guard.test.mjs:2927 — [4] The fixtures-to-fixtures closure of liveDocumentReads is unpinned: no T-4a row imports through two modules, so a reader function declared two modules away would be dropped silently; write in: an x-two-hop row of T-4a. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:116 — [4] STATEMENT_START's split at an unexported declaration is unpinned: dropping `const` from the pattern keeps T-1/T-2 green while a non-reading export above an unexported reader would be counted; write in: HELPER_MODULES, an exported non-reader directly before an unexported reader. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/guard.test.mjs:2913 — [3] The `resolve(` arm of INLINE_ROOT_JOIN is unpinned: every inline row of T-4a/T-4b uses join; write in: one `resolve(HERE, '..', '..', '..', ...)` row of T-4a. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:117 — [3] The `export let` and `function*` forms of EXPORTED_HELPER have no fixture row, so dropping either keeps the suite green and a skill helper written that way is missed; write in: HELPER_MODULES and the T-1 expected list. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:158 — [3] A caller through an import alias, or a helper exported by a later `export { f }` or `export default`, is not counted and is not among the stated limits; write in: the limits comment (and a near row of the skillReaders test). · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/guard.test.mjs:2917 — [4] The `...name` arm of p4 (INLINE_READER) is unpinned: the only p4 row, x-inline-reader, passes `(path)`; with `(?:\.\.\.)?` removed that row is still found while the tree silently loses release-note.test.mjs's read of openspec/config.yaml (`repoText = (...parts) => ...`), which no T-4d inclusion names; write in: a `(...parts) => readFileSync(join(HERE, '..', '..', '..', ...parts))` row of T-4a.
- [nit] plugins/openspec/hooks/guard.test.mjs:2917 — [2] The other p4 shapes are unpinned (unparenthesised parameter, `async`, `let`/`var`, and H-3's 'never a quoted part' rule): no T-4a/T-4b row changes when any of them is altered, and the tree's read count does not either; write in: one T-4a row for `path => ...` and one T-4b row of an arrow whose inline join ends in quoted parts only.
- [praise] openspec/changes/ship-change-skill-reader-map/proof/mutations-phase3.txt — Each round-1 gap got a row that was proved by its own mutation (MB-11 to MB-13, MA-7 to MA-9), each red and restored byte-identical, and the static non-read forms are now pinned in T-4b and named as limits.

In-scope surfaces: the suite's own guards (`plugins/openspec/hooks/guard.test.mjs`, `test-map-documents.test.mjs`, `test-suite.test.mjs`) and `scripts/test-map.json`. No product code changes.

Blocking gaps (8-10 without a plan): 0

Seams checked (round 2: the previous findings and the lines changed since 747adca9):
- p4 `INLINE_READER` -> `liveDocumentReads`: caught by T-4a row `x-inline-reader` (MB-11); its `...name` arm is a gap (F7), its other shapes are gaps (F8).
- `resolve(` inline arm: caught by T-4a row `x-inline-resolve` (MB-12).
- transitive fixtures closure: caught by T-4a row `x-two-hop` (MB-13).
- static non-read forms: pinned by the T-4b rows `x-new-url`, `x-template`, `x-one-segment`, `x-folder-constant`, `x-adr-one-segment`.
- `export let`, `function*` and the split at `const`: caught by T-1 (MA-7, MA-8, MA-9).

Mutation runs: 0 suite runs. No test file or suite was run, as the round asked; the gate results recorded at 013ee277 were used (8 files, 580 tests, 580 pass). The figures in F7 and F8 come from a scratch script outside the tree that evaluates the read predicates of `guard.test.mjs` in memory, altered one at a time, over the tree's source texts and the `x-inline-reader` row; that no other T-4 row exercises those shapes comes from reading the rows.

### Well covered
- A reader function on an inline three-up join, a `resolve` read and a reader two fixtures modules away: T-4a of `ship-change-skill-reader-map AC-2 AC-3 AC-4`.
- The `export let`, `export function*` and unexported-after-export forms of a skill helper: `ship-change-skill-reader-map AC-1 skillHelpers`.

### Summary
- 8 findings (0 blocking, 1 important, 7 nit) + 1 praise; open: F7, F8; fixed: F1, F2, F3, F4, F5, F6; refuted: none
