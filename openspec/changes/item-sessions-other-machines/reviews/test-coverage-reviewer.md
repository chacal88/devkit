Verdict: rejected
Commit: 6b905d359dd1690965d09e201c2c82d0fb605f08

## Coverage analysis — item-sessions-other-machines (origin/main...HEAD)

### Findings
- [blocking] plugins/openspec/hooks/machine-probe.mjs:134 — [8] Roadmap name (and load limit) forwarded to the other machine: every remote test uses `default` and 80, the defaults, so hardcoding them (or dropping `--roadmap`) at machine-probe.mjs:134 or :137, or at roadmap-loop.mjs:1572, :1858 or :2017 (orderRemote), turns no test red; failure: in a named roadmap the order is written into roadmap-run.json there while the item session's `item-turn --roadmap <name>` reads roadmap-run-<name>.json and waits for ever - write in: plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs, `node:test` case `remote-items AC-3 conduct: a named roadmap`: run and conduct of a named roadmap with a load limit other than 80 through `localSsh`, asserting the probe argv of `item-facts` and `item-order` and that `runFilePath(t.other, <name>)` holds the order
- [important] plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs:1012 — [5] The restart end-to-end test seeds only a live old claim on the other machine; with that claim stale or released, far `wakeDue` yields `local_old|free@...` (`remoteFactsOf` ignores the returned `marker`), so by reading (not run) `conduct` prints a wake to the new session beside its order, and no test covers it - write in: the same file, a variant of this case with no live claim there, asserting `out.actions` in full
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1834 — [3] `item-order` guards no test would miss: writing `run.places` unconditionally (over an ended run's own places) or pushing the id into `queue` again on a repeat (line 1827) stays green - write in: roadmap-loop-remote-items.test.mjs, assert `places` after the ended-run order and `queue` after the repeat order
- [nit] plugins/openspec/hooks/machine-probe.mjs:99 — [4] Error paths with no assertion: an installed loop that crashes (`<verb> failed in <folder>: ...`), and an `item-order` answer that exits 0 without `ordered` (roadmap-loop.mjs:1845, which would print an unwritten order if the check went) - write in: roadmap-loop-remote-items.test.mjs, reuse `probeAgainst` and a garbled `farSsh`
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1858 — [4] No `run` or `conduct` test has two listed machines, so reading one host's answer for another's items (or one silent host silencing both) stays green; only `orderReady` r3 is tested per host, at unit level - write in: roadmap-loop-remote-items.test.mjs with a two-entry `machines` setting
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:653 — [3] The board's remote item in a stopping run is untested: showing `has a session on {machine}` instead of `waits: the run is stopping` stays green - write in: roadmap-loop-remote-items.test.mjs, the board case with `stopping: true`
- [praise] plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs — The tests run the real probe and verbs against a second clone and assert the run files of both sides, with negatives for each place rule, r1 to r5 and w1 to w3, and the failed and refused order writes

In-scope surfaces: devkit-openspec hooks (`roadmap-loop.mjs`, `run-file.mjs`, `machine-probe.mjs`, `change-loop.mjs` messages), their `node:test` files and the test map, the `devkit` skill text. Remit: code, tests, spec delta, design, tasks and the phase 1 red proof; ADRs, approval, readiness, gate outputs, evidence and prose documentation belong to other reviewers.

Blocking gaps (8-10 without a plan): 1

Mutation runs: 0 (no test suite was run, as the round asks; every answer below comes from reading).

Seams checked:

- `run` to probe to `item-facts` (pack verdict, hooks folder, one call per host): caught by `AC-1 run: a listed claim...`, `AC-4 run: a silent machine...`, `AC-1 run: two remote items on one host...`
- Start input (`target`, `host`, `cwd`, `--remote`, remote hooks, title): caught by `AC-1 run`, `AC-5 run`, `AC-6 run and started`
- Run-file `remote` record written and read back: caught by `AC-1 run`, `AC-2 readRun`
- Roadmap name and load limit forwarded across machines: gap (F1)
- `conduct` to `item-facts` to `orderReady`/`wakeDue`: caught by `AC-7 conduct: loaded here...`, `AC-4 conduct: a silent machine...`, `AC-3 conduct: a wake key there...`
- `conduct` to `orderRemote` to `item-order`, with rollback on failure: caught by `AC-3 conduct: a ready remote item's order...`, `AC-3 conduct: a write that fails...`, `AC-3 conduct: an order write refused...`
- Restart of a remote item: caught by `AC-8 run: a remote item started again...` and the end-to-end case, live-claim variant only (F2)
- `item-turn --remote`: caught by the two `AC-3 item-turn` cases
- Renames and board rows naming the host: caught by `AC-6 conduct` and `AC-1 board` (stopping variant: F6)

### Well covered

- Item place classification and its rule order: `AC-1 place`, `AC-2 place`, `AC-9 place` cases.
- Probe refusals (pack missing, pack version, invalid argument, run typed there) with the other machine's file left byte for byte: `AC-4 probe`, `AC-3 item-order`, `AC-4 item-facts and item-order`.

### Summary
- 6 findings (1 blocking, 1 important, 4 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
