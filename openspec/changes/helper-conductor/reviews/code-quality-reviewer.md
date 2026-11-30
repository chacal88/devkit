Verdict: rejected
Commit: dbaa2bdc7e71dc72cb6dc1c182b2774440d87de7

## Quality review — helper-conductor (round 1 of 2)

### Findings
- [important] plugins/openspec/hooks/request-file.mjs:writeAnswer — writeAnswer checks existsSync(answerFile) then calls writeFileSync with no exclusive flag. An owner answer and a delegated answer racing for the same request can both pass the check, and the second silently overwrites the first. Fix: writeFileSync(..., { flag: 'wx' }), map EEXIST to RequestError('already-answered'), and add a test.
- [nit] plugins/openspec/hooks/test-slots.mjs:tryTakeSlot — Slot liveness is judged only by process.kill(pid, 0), so a reused pid keeps a dead run's slot. The stored `at` could bound it with an age check.
- [praise] plugins/openspec/hooks/test-slots.mjs — The ledger is taken under a lock, written through a temp file and rename, drops dead pids on read, and gives the train priority through trainWaiting. It has its own test file.
- [nit] plugins/openspec/hooks/change-loop.mjs:readsAsGate — readsAsGate is /^Gate\b(?!:)/, so near-misses such as `gate:` in lower case or `Gate :` are neither flagged nor read as gates. They pass as ordinary tasks. Optional hardening.


### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 1 praise; open: F1, F2, F4; fixed: none; refuted: none
