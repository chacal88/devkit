Verdict: rejected
Commit: 6b905d359dd1690965d09e201c2c82d0fb605f08

## Quality review — item-sessions-other-machines (round 1)

### Findings
- [blocking] plugins/openspec/hooks/roadmap-loop.mjs:1590 — `/devkit roadmap stop` (and `conduct`'s end at line 1975) reads only this clone's claims, but a remote item claims in the far run file: with a remote drive in flight the run is recorded `stopped` at once and said so, the far file never gets `stopping`, and the drive goes on, against the spec's stop requirement (a drive in flight finishes its step and the end is recorded after it) and the flow guide's 'each drive in flight ends at its next helper-next'; no test covers it - fix: before ending a stopping run, count the live claims the listed machines report for its remote items and carry the stop to their run files; if that is out of scope, say in the stop reply, spec delta and docs that remote drives are not stopped and name them (a planner revision).
- [blocking] plugins/openspec/hooks/run-file.mjs:540 — A restarted remote item on a machine with `places: 1` is not ordered while the old session's claim there is live (up to 2 h): `item-facts` counts that claim in `taken`, `free` is 0 and `own` is 0 (the restart dropped the local order), so `item-order`, the only code that deletes the claim (roadmap-loop.mjs:1830), is never called; reproduced with `placesHeld` plus `orderReady` (taken 1, ordered []), and T-39 passes only with a spare place, so the spec scenario 'A closed remote session replaced' does not hold - fix: have `item-facts` report whether an id's claim belongs to a marker other than the one passed (or use the `marker` it already returns, which `remoteFactsOf` ignores) and do not count that claim against `free`; add the places-1 test.
- [important] plugins/openspec/hooks/roadmap-loop.mjs:1822 — `item-order` accepts a run file whose typed run there has ended but leaves `ended`, `session`, `places` and that run's holds in place, so `isConducted` is false on that machine after the write (reproduced): the agent lock takes the legacy path, `runFactsOf` reads the item as not conducted, `places` keeps the old value and an old hold on the id can keep the new session waiting; T-21's negative only checks `ok` - fix: when `run.ended` is set, clear `ended`, `session`, `stopping` and the id's hold and set `places`, then assert `isConducted` on the written file.
- [praise] plugins/openspec/hooks/run-file.mjs:150 — One `machineEntryProblem` check serves both the `machines` setting and the run-file record, and a broken `remote` drops the item instead of turning a remote item into a local one.

### Acceptance and claims
- No live remote run, by the accepted record `docs/adr/item-sessions-other-machines-remote-proof.md`; not raised as a finding.
- The saved `suite:` lines under `proof/` show no failing test at the gates and the train head; the red runs fail as planned. No test suite was run in this review.
- `evidence.md` lists AC-8 restart as proved by T-39 and T-41; F2 is a case they do not cover.
- E-1 (a remote item stops at its first owner gate or train) and E-2 (no placement at `run`) are accepted by the owner and have roadmap lines; not raised.

### Method
- F2 and F3 were reproduced with a small script in the session scratchpad that calls `placesHeld`, `orderReady`, `readRun` and `isConducted` from the worktree; F1 is from reading the code.
- The long files (the new test file, readiness.md, the `selected` lines of the proof files) were opened and sampled, not read line by line.

### Summary
- 3 findings (2 blocking, 1 important, 0 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
