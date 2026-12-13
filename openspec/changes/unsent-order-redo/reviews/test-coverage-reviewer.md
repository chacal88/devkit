Verdict: approved
Commit: 41ee5d764b4647f940c8220a904d811f870e7985

## Coverage analysis — unsent-order-redo (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1984 — [3] No test puts an unreadable line together with a load over the limit: if the step 7 `orderReady` call lost the `readError` fact, `conduct` would say `roadmap-held` for a line it cannot read and no test would go red; write in roadmap-loop-sessions.test.mjs beside `sessions T-45 unreadable line: conduct ...` (load 95, `x` open and failing, `a` ready: `lines` is the held line of `a` and then the unreadable line of `x`).
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:816 — The order redo is pinned on both sides of the bound, by time that does not parse, claimed and earlier-session orders, its own place (two redos in one call, which catches a wrong `pending` count) and each condition of a first order, plus `conduct` end to end with one record per item.
- [praise] plugins/openspec/hooks/change-loop-declared-rounds.test.mjs — The seam the first real run broke (a request file that made `declare review-round` refuse) is now covered by running the real `request` and then the real `declare`, and the joined stale-rejection test was shown red under one mutation of each half (proof/joined.txt).

In-scope surfaces: devkit-openspec hooks (`run-file.mjs`, `roadmap-loop.mjs`, `standing-answers.mjs`), the `devkit` and `ship-change` skills, `docs/openspec-flow.md`, `scripts/test-map.json`.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; mutation runs: 0; no test, suite or gate was run in this review):

- `orderReady` redo condition (unclaimed, current session, past the bound): caught by `sessions T-44 order redo` (under and past the bound, unparseable time, claimed, earlier session).
- `own` entry in the place count and `pending += 1 - own`: caught by the T-44 place test; counting a stale own order as taking a place back is caught by `sessions T-17 orderReady condition 8: a pending order fills the place, a stale pending order frees it`.
- `wakeDue` using the extracted `pastRedo`: caught by the `sessions T-43 wake bound` tests.
- `conduct` passing `readError` only for an open change, to order and wake, and printing the line: caught by the T-45 `conduct` tests (both error classes, not open, another error exits 3).
- `conduct` step 7 held line with `readError`: gap (F1).
- `item-turn` wait, readable line, own live claim, change not open: caught by the four T-45 `item-turn` tests.
- `delegationOf` mapping, and its use in `helperEnd` and `request`: caught by the `dispute-delegation AC-4` tests; a delegated gate other than the dispute that stopped writing its request file is caught by the existing approval `record-delegated` test that reads `requests/1-approval.answer.md`.
- Delegated dispute `request` writing no file, then `declare review-round`: caught by the declared-rounds test and the joined test.
- Skill texts: phrase pins in the skills test.

### Well covered

See F2 and F3. The cross-process path (the run's session: `record-delegated`, `declare`, `tick-recorded`) rests on the recorded real run at the resolution deadlock (proof/real-delegated.txt); evidence.md states that AC-1 to AC-3 have no real run, that the code review's stale-rejection case has none, and that the suite ran on the fake git.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
