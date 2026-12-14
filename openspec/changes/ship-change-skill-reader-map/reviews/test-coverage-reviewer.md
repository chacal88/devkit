Verdict: approved
Commit: 4ee2c7663b81a860052aedc17665b018d8da2982

## Coverage analysis — ship-change-skill-reader-map (origin/main...HEAD, round 3)

### Findings
- [important] plugins/openspec/hooks/guard.test.mjs:2913 — [5] Static one-line reads (new URL, template string, '../../..' as one segment, 'adr/<name>.md' as one segment) escaped the live guard and no stated limit named them. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/guard.test.mjs:2930 — [4] The fixtures-to-fixtures closure of liveDocumentReads was unpinned: no T-4a row imported through two modules. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:116 — [4] STATEMENT_START's split at an unexported declaration was unpinned: dropping const from the pattern kept T-1 and T-2 green. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/guard.test.mjs:2915 — [3] The resolve( arm of INLINE_ROOT_JOIN was unpinned: every inline row used join. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:117 — [3] The export let and function* forms of EXPORTED_HELPER had no fixture row, so dropping either kept the suite green. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:158 — [3] A caller through an import alias, a later export { f } or export default was not counted and was not among the stated limits. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/guard.test.mjs:2917 — [4] The ...name arm of INLINE_READER was unpinned: the only p4 row passed (path), so removing the arm stayed green; the x-inline-rest row of T-4a now goes red (mutation no-rest in proof/mutations-phase4.txt). · fixed in abe2348b49177f3382aa5b1f58b6c82cb4d54296
- [nit] plugins/openspec/hooks/guard.test.mjs:2917 — [2] The other INLINE_READER shapes were unpinned (bare parameter, async, let, var, never a quoted part); the x-inline-let and x-inline-var rows of T-4a and x-inline-quoted-part of T-4b now pin each, and each mutation is recorded red. · fixed in abe2348b49177f3382aa5b1f58b6c82cb4d54296
- [praise] openspec/changes/ship-change-skill-reader-map/proof/mutations-phase3.txt — Each round-1 gap got a row proved by its own mutation (MB-11 to MB-13, MA-7 to MA-9), and the static non-read forms are pinned in T-4b and named as limits.
- [praise] openspec/changes/ship-change-skill-reader-map/proof/mutations-phase4.txt — Six mutations, one per variant of the inline reader form, each fail on the expected assertion (T-4a or T-4b) and are restored byte-identical.

In-scope surfaces: the suite's own guards (`plugins/openspec/hooks/guard.test.mjs`, `test-map-documents.test.mjs`, `test-suite.test.mjs`) and `scripts/test-map.json`. No product code changes.

Blocking gaps (8-10 without a plan): 0

Seams checked (round 3: F7, F8 and the lines changed since 19e8e498):
- `...name` arm of `INLINE_READER` -> caught by T-4a row `x-inline-rest`.
- `let`, `async` and bare parameter -> caught by T-4a row `x-inline-let`.
- `var` -> caught by T-4a row `x-inline-var`.
- 'never a quoted part' -> caught by T-4b row `x-inline-quoted-part`.
- merge `03fe0e3e` -> `git show --remerge-diff` is empty, so it holds no hand-written conflict resolution.

Mutation runs: 0 by this reviewer. No test file or suite was run, as the round asked. The results used are the recorded ones: the evidence gate at abe2348b (8 files, 580 tests, 580 pass) and the six mutations of `proof/mutations-phase4.txt`, which agree with a reading of the regex against the new rows.

### Well covered
- Each variant of the inline reader form (`const`, `let`, `var`, `async`, bare and `...` parameter, no quoted part): T-4a and T-4b of `ship-change-skill-reader-map AC-2 AC-3 AC-4`.
- A reader left out of a live document key: T-4c and T-4d of the same test.
- A skill read through an exported helper: the `ship-change-skill-reader-map AC-1` tests of `test-map-documents.test.mjs`.

### Summary
- 8 findings (0 blocking, 1 important, 7 nit) + 2 praise; open: none; fixed: F1, F2, F3, F4, F5, F6, F7, F8; refuted: none
