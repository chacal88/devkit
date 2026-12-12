Verdict: approved
Commit: 16eb5f685501a9255b60b27960e60d3ac520a77c

## Coverage analysis — split-parts-guard-reach (round 3, 4b5943b8..HEAD)

### Findings
- [important] plugins/openspec/hooks/guard.test.mjs:2694 — [6] A bare import below line 1 was unpinned (dropping the `m` flag of RELATIVE_SPECIFIER failed no split test); T-5 now has that case, and the saved mutation tc-F1 in proof/derivations-review-fix.txt exits 1. · fixed in 7b53e2b8
- [important] plugins/openspec/hooks/guard.test.mjs:2728 — [5] The `resolve(` half of ROOT_CONSTANT had no case; T-9 now has a positive `resolve` root, and the saved mutation tc-F2 exits 1. · fixed in 7b53e2b8
- [important] plugins/openspec/hooks/guard.test.mjs:2747 — [5] The `async` and bare-parameter arrow forms of readerFunctions were unpinned; T-11 now has one positive case each, and the saved mutations `async` and `bare parameter` exit 1. · fixed in 7b53e2b8
- [nit] plugins/openspec/hooks/guard.test.mjs:2592 — [4] No case gives readerFunctions two roots at once: keeping only the first of `roots.map(escapeRegExp).join('|')` leaves the split tests green, so a part with its own root plus an imported one could lose a reader; write in T-11 or T-16, a two-root case.
- [nit] plugins/openspec/hooks/guard.test.mjs:2618 — [3] The rule that only the part's own text is searched for the read has no negative: searching every reached module's text leaves T-16 green; write in T-16, a fixtures module holding a live read and an importing part that calls none.
- [nit] plugins/openspec/hooks/guard.test.mjs:2545 — [2] Some pattern conditions still have no case: the `\b` of `from`, the `^` of the bare `import` and the `\b` of `import` in RELATIVE_SPECIFIER, and the `^` branch of FIXTURES_MODULE (a module named plain fixtures.mjs).
- [nit] plugins/openspec/hooks/guard.test.mjs:2605 — [3] A reader whose name starts with `$` is still not counted, because of the leading `\b` on the call in readsLiveDocument; no test states it, evidence.md Known limits does; a follow-up is enough.
- [nit] plugins/openspec/hooks/guard.test.mjs:2764 — [2] implementation-coupled: the two new cases (lines 2764 and 2781) assert the exact list ['tmp', 'readLive'], which pins the run-on false positive `tmp`, so a later fix that stops the run-on turns them red; the contract is that `readLive` is in the result.
- [praise] plugins/openspec/hooks/guard.test.mjs:2764 — The round 2 fix has one case per pattern on fixed input, a saved red run (16 pass, 2 fail, each giving ['tmp']) and one mutation per lookahead, each turning exactly its own test red.

In-scope surfaces: repository guard tests (`plugins/openspec/hooks/guard.test.mjs`, suite `guard`), test selection map (`scripts/test-map.json`, unchanged since 4b5943b8).
Blocking gaps (8-10 without a plan): 0

Seams checked (round 3: previous findings and the lines changed since 4b5943b8):
- lookahead of the assignment pattern in `readerFunctions` -> caught by T-11, the reader declared after a run-on arrow (`proof/mutations-review-fix-2.txt`, 17 pass, 1 fail)
- lookahead of the declaration pattern -> caught by T-12, the reader declared after a run-on declaration (same file, 17 pass, 1 fail)
- derived live-reader set on the tree with the wider name list -> caught by `split-parts-loose-ends AC-4 live readers` (equality with the four files of delivery.live)
- two roots at once, own-text-only search, remaining anchors, `$` reader -> gap (F4 to F7, nits, lines unchanged)

Mutation runs by this reviewer: 0. No test suite and no `--own-files` run was made. The saved runs under `proof/` were read: the red run of the two new cases, the unmutated and two mutated runs of the fix, the lone run of `guard.test.mjs` (337 of 337) and the gate at fb9341f0 (7 files, 546 tests, 546 pass).

No new blocking or important gap in the lines changed since round 2.

### Well covered
- A run-on match no longer hides a later declaration, in both patterns: T-11 and T-12, each red before cc27eb89.
- AC-4 on today's tree: the derived set is pinned to the four live readers.

### Summary
- 8 findings (0 blocking, 3 important, 5 nit) + 1 praise; open: F4, F5, F6, F7, F8; fixed: F1, F2, F3; refuted: none
