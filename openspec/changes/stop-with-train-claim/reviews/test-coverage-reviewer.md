Verdict: rejected
Commit: 23d86452436969574dc08e67faf3ed4623b9c7d8

## Coverage analysis — stop-with-train-claim (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/roadmap-loop.mjs:965 — [5] No test stops the typed session of a stopping NAMED run: if the release read `runFilePath(start, current.roadmap)`, then after `devkit-roadmap: alpha stop` the claim in the default run file would stay and hold the train for the idle bound with S1-S11 still green (every new release test prints the unnamed `devkit-roadmap: stop`); write in roadmap-loop-sessions.test.mjs after S1: same `holdingTrain()`, a transcript whose result line is `devkit-roadmap: alpha stop`, assert the default file's `train.claim` is null, as the conductor test 'holding the live train claim ... refused once' already pins for `trainStop`.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:969 — [3] The re-check under the lock is unpinned: dropping `if (mine(run))` inside `updateRun` leaves every test green (the earlier `mine(readRun(file))` filters all fixtures, and M1 edits the shared predicate, not this call), so a claim another session takes between the read and the write (design R-4) would be cleared unnoticed; a test needs a way to change the file between the two reads.
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs (stop-with-train-claim block) — The tests assert the run file the hook leaves (byte-identical where nothing may be written, no file created, hold kept for both wait kinds) and reach the seam through the installed `guard.mjs stop`; S9 and S10 would go red if the release reached an item's, a tick's or a not-stopping session.

In-scope surfaces: devkit-openspec hooks (`roadmap-loop.mjs`, its two test files), `docs/openspec-flow.md` (one sentence, no test reads it), the change's plan, spec delta and proof files.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; mutation runs by this review: 0, no test file run):

- RS1 branch calls the release -> caught by S1 (`train` deep-equals `{ claim: null, hold: null }`) and S11 (`guard.mjs stop`).
- Background-task guard -> S5 (file unchanged with a task, released at the next stop); M2 in `proof/mutations.txt`.
- Own-session check -> S4 (byte-identical file); M1.
- Hold kept -> S2 (`github` and `owner`); M3.
- Read before write (no file created, broken file not rewritten) -> S8 and S7.
- Swallowed lock error -> S6: without the `catch` the outer handler would answer `['allow', 'error']`, which the assertion on `stopping` refuses.
- Release limited to the stopping typed session -> S9 (item session; typed session not stopping) and S10 (tick session).
- Released claim to `trainReady` -> S3 (false before, true after).
- Default run file for a named run -> gap (F1).
- Re-check under the lock -> gap (F2).

The recorded runs support the tests: red 278/283 with the five expected failures, green 283/283, M1-M3 each 127/128, own-files 5518/5518 at `b559a33a`.

### Well covered

- AC-1 to AC-5, and the unchanged stop of tick, item and not-stopping sessions (AC-6): see F3.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
