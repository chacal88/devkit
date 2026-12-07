Verdict: approved
Commit: 075bd01127274d452d16f697f89989ec91d7e2b1

## Coverage analysis — board-read-fits-pane-limit (ffcc6b20...075bd011)

### Findings
- [praise] plugins/openspec/hooks/merge-setup.test.mjs:U1-U19 — Memo seams (key variants, failure/timeout/write non-memoisation, clone-wide vs per-directory) are asserted on real gh call counts, one case per guard.
- [praise] plugins/openspec/hooks/roadmap-board-gh-once.test.mjs:B1-B5 — The --board dispatch seam is pinned end to end: scope open only on status --board, injected gh and OFFLINE_GH unwrapped, board bytes identical with and without the memo.
- [nit] plugins/openspec/hooks/roadmap-board-gh-once.test.mjs:46 — B1's expected key uses the production clonewideGhCall, so B1 alone would not catch an over-wide predicate; U12 and U17-U19 do.
- [nit] plugins/openspec/hooks/merge-setup.test.mjs:U7 — U7 depends on a real 2000 ms sleep against a 300 ms timeout; no test shows an in-scope write leaves a stale memoised read (read-only board path, follow-up only).

In-scope surfaces: plugins/openspec/hooks (merge-setup.mjs, roadmap-loop.mjs), the suite's test-map and DIRECT_ENTRIES.
Blocking gaps (8-10 without a plan): 0

Seams checked: --board dispatch opens the scope -> caught by B3 and B1; other verbs stay outside the scope -> B3, B4; injected gh and OFFLINE_GH not wrapped -> B5; board bytes unchanged -> B2; memo key variants -> U1, U2; failed or timed-out read not remembered -> U6-U9; writes never remembered -> U4, U5, U5b; clone-wide classification -> U12-U19; scope lifecycle -> U11; test-map and DIRECT_ENTRIES wiring -> present. (mutation runs: 0)

### Well covered
- Scope boundaries are asserted on real gh call counts against the fake gh (U5, U5b, U6, U7, U9).
- Clone-wide versus per-directory key is pinned in both directions (U12-U19).
- B1 and B2 run status --board through main with a logging shim, covering the dispatch seam and the board output.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F3, F4; fixed: none; refuted: none
