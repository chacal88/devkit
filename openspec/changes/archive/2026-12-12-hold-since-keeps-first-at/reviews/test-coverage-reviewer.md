Verdict: approved
Commit: 5a3b2f796cdb4f0bd0d2d6124b1472c62048bf0d

## Coverage analysis — hold-since-keeps-first-at (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1807 — [3] itemTurnCmd's liveClaim(other) condition on the carried mark has no test: with it dropped, this session's own stale claim taken again with no hold would keep its mark and a later record would keep the old since; the 'stale claim' case in the D-1 item-turn test uses another session, so it stays green. Write in: plugins/openspec/hooks/roadmap-loop-sessions.test.mjs, one more turn() assert in 'hold-since D-1 item-turn' with a stale claim of local_a that holds a mark.
- [nit] plugins/openspec/hooks/roadmap-loop-conductor.test.mjs:2404 — implementation-coupled: 'hold-since D-2 readRun' asserts the key order of a read hold (deepEqual on Object.keys(r.holds.a)) after the line above already compares its content; a harmless reorder in readConductor would turn it red.

In-scope surfaces: devkit-openspec hooks (`roadmap-loop.mjs`, `run-file.mjs`, `change-loop.mjs`); `docs/openspec-flow.md` (prose, no test owed)
Blocking gaps (8-10 without a plan): 0
Seams checked (by reading; mutation runs: 0, the saved `proof/start-mutation.txt` is the session's own):
- `tickCmd` claim carries the mark -> `hold-since AC-1 tick` (claim `held` and `state --change` since over two rounds) and `tick-join hold-since: the same held line, read`
- `tickCmd` read before claim (base merge) -> `tick-join hold-since: a held line that cannot be read` (hold and since unchanged, no claim)
- `itemTurnCmd` claim: from the hold -> `hold-since AC-1 item-turn`; hold before own claim, own live claim, no mark -> `hold-since D-1 item-turn`; own stale claim -> gap, F1 (the session half of that condition is unreachable after the early return above it)
- `helperEnd` held branch -> `AC-1 AC-4 helperEnd` (each kind, `since`, `at`), `AC-2 helperEnd` (other kind, other dependency), `D-1 helperEnd` (not earlier than now); `after` params and recheckAt stay pinned by the existing conductor helperEnd test
- `helperEnd` drops the mark on work handed -> `AC-2 helperEnd: work handed` (agent and grill)
- `helperNext` opening line -> `AC-2 helper-next` (red without the line, `proof/start-mutation.txt`); made unconditional, a held opening would spend the mark first, which `AC-1 helper-next` and `AC-1 tick` read as a lost since
- `claimOf` / `readConductor` -> `D-2 readRun` (each type condition of `held` and of `since`), and the end-to-end tests read the persisted file
- `changeState` since, else at -> the three `changeState` tests in `change-state-since.test.mjs`, and `state --change` end to end
- `wakeDue` key unchanged -> `AC-4 wakeDue`

Producer check: the `after` fixtures use a bare id string, which is what `classifyLines` (`waitsFor`) and the session facts emit, so the fixtures describe a reachable state.

No test file or suite was run in this review; results are the saved ones (own-files gate at 6d6ce062: 88 files, 5839 tests, 0 fail).

### Well covered
- The first time surviving repeated tick and drive cycles: `hold-since AC-1 tick`, read through `state --change` from the persisted run file.
- A printed `start` ending the hold's time: `hold-since AC-2 helper-next` with its twin `hold-since AC-1 helper-next`.
- Older run files and malformed values: `hold-since AC-3 changeState` and `hold-since D-2 readRun`.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
