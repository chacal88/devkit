Verdict: approved
Commit: 4b5943b8b41c83ec71cf1a94c863715711848803

## Coverage analysis — split-parts-guard-reach (round 2, 0234d827..HEAD)

### Findings
- [important] plugins/openspec/hooks/guard.test.mjs:2694 — [6] A bare import below line 1 was unpinned (dropping the `m` flag of RELATIVE_SPECIFIER failed no split test); T-5 now has that case, and the saved mutation tc-F1 in proof/derivations-review-fix.txt exits 1. · fixed in 7b53e2b8
- [important] plugins/openspec/hooks/guard.test.mjs:2728 — [5] The `resolve(` half of ROOT_CONSTANT had no case; T-9 now has a positive `resolve` root, and the saved mutation tc-F2 exits 1. · fixed in 7b53e2b8
- [important] plugins/openspec/hooks/guard.test.mjs:2747 — [5] The `async` and bare-parameter arrow forms of readerFunctions were unpinned; T-11 now has one positive case each, and the saved mutations `async` and `bare parameter` exit 1. · fixed in 7b53e2b8
- [nit] plugins/openspec/hooks/guard.test.mjs:2592 — [4] No case gives readerFunctions two roots at once: keeping only the first of `roots.map(escapeRegExp).join('|')` leaves the split tests green, so a part with its own root plus an imported one could lose a reader; write in T-11 or T-16, a two-root case.
- [nit] plugins/openspec/hooks/guard.test.mjs:2618 — [3] The rule that only the part's own text is searched for the read has no negative: searching every reached module's text leaves T-16 green; write in T-16, a fixtures module holding a live read and an importing part that calls none.
- [nit] plugins/openspec/hooks/guard.test.mjs:2545 — [2] Some pattern conditions still have no case: the `\b` of `from`, the `^` of the bare `import` and the `\b` of `import` in RELATIVE_SPECIFIER, and the `^` branch of FIXTURES_MODULE (a module named plain fixtures.mjs); the `^` and `\.` of FAMILY_MODULE are now pinned (7b53e2b8).
- [nit] plugins/openspec/hooks/guard.test.mjs:2605 — [3] The block-bodied arrow half is fixed (0c78908b, T-11); a reader whose name starts with `$` is still not counted, because of the leading `\b` on the call in readsLiveDocument. No test states it; evidence.md Known limits now does; a follow-up is enough.
- [praise] plugins/openspec/hooks/guard.test.mjs:2830 — T-16 and the two tree tests protect the real wiring; the review fix adds non-fixtures and absent-module negatives, pins the derived set to the four files of delivery.live, and saves a red run and one-at-a-time mutations under proof/.

In-scope surfaces: repository guard tests (`plugins/openspec/hooks/guard.test.mjs`, suite `guard`), test selection map (`scripts/test-map.json`).
Blocking gaps (8-10 without a plan): 0

Seams checked (round 2: previous findings and the lines changed since 0234d827):
- bare import below line 1 -> caught by T-5
- `resolve` root -> caught by T-9
- `async`, bare-parameter, block-bodied, wrapped and call-default arrows -> caught by T-11
- function expression readers -> caught by T-12
- non-fixtures and absent imports in liveReaders -> caught by T-16
- derived live-reader set on the tree -> caught by `split-parts-loose-ends AC-4 live readers` (equality with the four files of delivery.live)
- two roots at once, own-text-only search, remaining anchors -> gap (F4 to F6, nits)

Mutation runs by this reviewer: 0. No test suite and no `--own-files` run was made. The saved runs under `proof/` were read: red run of the new cases (16 pass, 2 fail), the one-at-a-time mutations of the fix (unmutated exit 0, each mutation exit 1), and the gate at 54f33767 (7 files, 546 tests, 546 pass).

No new blocking or important gap in the lines changed since round 1. The forms the widened readerFunctions still misses (for example a `{` followed by a comment on its line) are listed in evidence.md Known limits.

### Well covered
- AC-1: T-1 pins the map entry and that `guard.test.mjs` is not slow.
- AC-2: family names, including the two new negatives, and missing or wrong map keys with exact strings (T-2, T-3).
- AC-3: both quotes in the `from`, bare `import` (now also below line 1) and `import()` forms (T-4 to T-7).
- AC-4: root and reader forms, each new reader form with a positive and a negative (T-9 to T-12), and the tree test pinned to the four live readers.

### Summary
- 7 findings (0 blocking, 3 important, 4 nit) + 1 praise; open: F4, F5, F6, F7; fixed: F1, F2, F3; refuted: none
