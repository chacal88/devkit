Verdict: approved
Commit: 0fe30e3e15f8cf2af162fa7fc130b291518c6d1b

## Coverage analysis — board-run-index-nits (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:835-837 — [2] No test pins 'only when one is asked': with `const runIndex = runIndexOf(start)` made eagerly, `collectRoadmap` without `stages`/`outside` reads every run file once more than before and I1-I3 stay green (they compare counts only between calls that ask for facts); cost only, since `readRun` swallows errors; write in roadmap-named-readers.test.mjs: `assert.deepEqual(collected(three, {}).reads, [0, 1])` (value inferred from the plan's [1, 2] probe, not run).
- [praise] plugins/openspec/hooks/roadmap-named-readers.test.mjs:253-279 — Each `stateFactsOf` seam has its own assertion (I1 `stages`, I2 `outside`, I3 one index for both), compares facts that differ per id and by recording run file, and was red at the base, with M4 and M5 each turning only its own loop's test red.
- [praise] plugins/openspec/hooks/roadmap-named-readers.test.mjs:281-299 — R3 asserts both the returned file and zero reads, and N10 asserts both tokens are kept and the first is named; the recorded mutations M1, M2 and M3 turn them red.

In-scope surfaces: devkit-openspec hooks (`roadmap-loop.mjs#collectRoadmap`; comment-only edits in `change-loop.mjs` and `guard.mjs`; tests in `roadmap-named-readers.test.mjs`)

Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs by this review: 0; the change's own M1-M5 were read from `proof/`):

- `stages` loop passes the index -> caught by I1 (read counts and `stateFacts`), M4
- `outside` loop passes the index -> caught by I2 (read counts and `outsideFacts.stateFacts`), M5
- one index shared by both loops -> caught by I3
- a named run file the index lacks, now reached from the board through the `?? readRun(file)` fallback -> `roadmap-board.test.mjs` `T-23 a recorded in no run file` (alpha has no run file; the row's entry must equal the state command's)
- index built only when facts are asked -> gap, nit (F1)
- lookup with an index for an unrecorded line id -> caught by R3
- first of two malformed `after:` tokens -> caught by N10

### Well covered

- The board's state facts are compared with the state command's lookup without an index, and the other `outsideFacts` keys stay pinned by `roadmap-board.test.mjs`, which the gate selected (85 files, 5635 pass, 0 fail at a4fd1512; not re-run here).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
