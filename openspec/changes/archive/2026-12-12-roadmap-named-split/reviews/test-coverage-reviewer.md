Verdict: approved
Commit: 79dc9321f24742fc7f8b22bc7db45f0b752cf38f

## Coverage analysis — roadmap-named-split (5d51b1f9..79dc9321)

### Findings
- [nit] plugins/openspec/hooks/test-suite.test.mjs:2723 — [2] The 'both sides of each narrowed entry' loop mutates a copy of the map after line 2721 already asserted no problem, so it can only fail if roadmapNamedPlacementProblems is wrong (the synthetic test at 2693 covers that); the real map is protected by line 2721 and the selection asserts, not by this loop.
- [praise] plugins/openspec/hooks/test-suite.test.mjs:2715 — The new pin asserts the real map against explicit per-key decisions, checks direct and full tier selection, and ties the fixtures key to its actual importers, so a dropped or extra part in the map goes red.

In-scope surfaces: the devkit-openspec test suite (six `roadmap-named*.test.mjs` parts, `roadmap-named-fixtures.mjs`, `test-suite.test.mjs`) and `scripts/test-map.json`. No product script changed.

Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs: 0):
- moved tests still exist and run -> caught: names lists identical (284 and 284, `proof/same-test-names.txt`) and whole suite 6192 tests, 6188 pass, 0 fail (saved proof, not re-run here).
- each part keeps what it needs from the old preamble -> checked here by a line-level comparison with the base file: every non-blank old line outside headers, imports and `Layer:` comments is in a new file, and each part is an order-preserving subsequence of the old file apart from header, import, `Layer:` and two heading lines; the old file had no env mutation, hooks or module-level `let` for a part to lose.
- part -> `files` key -> caught by `the map places each part of roadmap-named.test.mjs as decided` (test-suite.test.mjs:2721 and the full-tier selection asserts).
- part -> `direct` entry -> caught by the same test and by `fast-suite AC-8 the repository's map gives each hook script its direct entry`.
- part kept out of `slow` -> caught by the same test (problem `slow holds ...`).
- fixtures key -> importers -> caught by `the fixtures key lists exactly its importers`.
- the new pin is red on the old map (`proof/red-pin.txt`, exit 1) and green after the edit (`proof/green-pin.txt`, 30 of 30).
- placement decisions, not only their pin: recomputed here from each part's imports followed through the fixtures modules; for all seven script keys the parts in `files` equal the recomputed set.

Not a gap of this change: `ship-change/SKILL.md` does not select `guard.test.mjs`, which reads it. The base file did not read the skill either, so this is inherited debt; `tasks.md` H-5 already names it as a follow-up.

Accepted narrowing: `delivery-row.mjs` now selects no part at the own-files gate, since parts reach it only through a product module (stated in `tasks.md` H-6); the whole suite on the train still runs them.

### Well covered
- Map placement of the six parts, on both the kept and the left-out side of each exact key (`roadmap-named-split AC-3 AC-4`).
- The problem function's six fault kinds, each with its own synthetic assertion (`roadmap-named-split AC-4 roadmapNamedPlacementProblems ...`).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
