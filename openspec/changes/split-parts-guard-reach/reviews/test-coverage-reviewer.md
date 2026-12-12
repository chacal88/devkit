Verdict: rejected
Commit: 0234d8272fbe28f5440a3606d0d3b15d566eec67

## Coverage analysis — split-parts-guard-reach (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/guard.test.mjs:2677 — [6] A bare import below line 1 is unpinned: T-5 puts `import './m-fixtures.mjs'` at position 0, so dropping the `m` flag of RELATIVE_SPECIFIER (line 2545) stops seeing a bare import on any later line (AC-3, the normal case in a real test file) and no split test fails (probed in memory); write in: T-5, suite guard, a case with a preceding line such as "const a = 1;\nimport './m-fixtures.mjs';".
- [important] plugins/openspec/hooks/guard.test.mjs:2712 — [5] The `resolve(` half of ROOT_CONSTANT (line 2587; H-3 says joined or resolved) has no case: with it removed, `const ROOT = resolve(HERE, '..', '..', '..')` is no root, its live reads are missed silently (AC-4, any root constant) and no split test fails (probed in memory); write in: T-9, suite guard, one positive `resolve` case.
- [important] plugins/openspec/hooks/guard.test.mjs:2725 — [5] Two arrow forms readerFunctions accepts (line 2593) are unpinned, because every arrow fixture is synchronous with a parenthesised parameter list: dropping `(?:async\s*)?` or the bare-parameter branch silently loses `const r = async (p) => join(REPO_ROOT, p)` or `const r = p => join(REPO_ROOT, p)` (AC-4, any reader function) and no split test fails (probed in memory); write in: T-11, suite guard, one positive case each.
- [nit] plugins/openspec/hooks/guard.test.mjs:2794 — [4] No case gives readerFunctions two roots at once: replacing `roots.map(escapeRegExp).join('|')` (line 2592) with the first root only leaves every split test green, so a part with its own root plus an imported one could lose a reader; write in: T-11 or T-16, a two-root case.
- [nit] plugins/openspec/hooks/guard.test.mjs:2613 — [3] H-3's rule that only the part's own text is searched for the read has no negative: searching every reached module's text leaves T-16 and H-4 (b) green (probed in memory); write in: T-16, a fixtures module holding a live read and an importing part that calls none, expected absent from the result.
- [nit] plugins/openspec/hooks/guard.test.mjs:2544 — [2] Some pattern conditions have no case: the `^` and `\.` of FAMILY_MODULE and the `\b`/`^` anchors of RELATIVE_SPECIFIER (recorded in proof/anchor-probe.txt and evidence.md's known limits), and the `^` branch of FIXTURES_MODULE (a module named plain fixtures.mjs), against the project rule of one test per guard condition.
- [nit] plugins/openspec/hooks/guard.test.mjs:2593 — [3] Known design limits no test states: a block-bodied arrow reader (`const r = (p) => {` then the join on the next line) and a reader whose name starts with `$` are not found, so AC-4's "any reader function" holds only for the H-3 shapes; no fixtures module of the split families has either today, a follow-up is enough.
- [praise] plugins/openspec/hooks/guard.test.mjs:2794 — T-16 and the two tree tests protect the real wiring (root or reader declared in the part, imported directly or through a second module, and the delivery.live budget mutant), with a committed red run of 18/18 and one-at-a-time mutations saved under proof/.

In-scope surfaces: repository guard tests (`plugins/openspec/hooks/guard.test.mjs`, suite `guard`), test selection map (`scripts/test-map.json`).
Blocking gaps (8-10 without a plan): 0

Seams checked:
- map entry -> selection of `guard.test.mjs`: caught by T-1 (and `proof/selection-map-only.txt`)
- families from disk -> fixtures-key guard: caught by T-2, T-3, the fixtures-keys tree test and `proof/new-family-on-disk.txt`
- import specifiers -> importers: caught by T-4 to T-7, except a bare import below line 1 (F1)
- families -> parts: caught by T-8 and the live-readers tree test
- parts and fixtures modules -> roots, readers, live reads: caught by T-9 to T-16, except the variants of F2 to F5
- live readers -> `delivery.live`: caught by the live-readers test and its `budget` mutant

No test suite and no `--own-files` run was made; the saved runs under `proof/` were read. Mutation probes: the helper and split-test block of `guard.test.mjs` was evaluated from a scratch script (outside the repository, nothing in the tree written), each mutation applied in memory, with an unmutated pass and one control mutation (`{3}` to `{2}`, which failed T-9) confirming that the probe detects failures (2 probe runs).

The current code is correct on the tree for all the variants above; F1 to F5 are regressions a later edit could introduce without a red test.

### Well covered
- AC-1: T-1 pins the map entry and that `guard.test.mjs` is not slow; both selection tiers are saved before and after.
- AC-2: a missing key, a wrong key and a listed non-importer are asserted with exact strings (T-3).
- AC-3: both quotes in the `from`, bare `import` and `import()` forms, a mismatched quote and `../` resolution (T-4 to T-7).
- AC-4: segment and slash forms, temporary-project, object-key and source-string negatives (T-13 to T-15), direct and transitive declarations (T-16).

### Summary
- 7 findings (0 blocking, 3 important, 4 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6, F7; fixed: none; refuted: none
