Verdict: rejected
Commit: d9019d3212f6147ca0426fcb190c0899a3b7b3cd

## Coverage analysis — item-sessions-other-machines, round 2 (6b905d35..d9019d32)

### Findings
- [blocking] plugins/openspec/hooks/machine-probe.mjs:135 — [8] Roadmap name and load limit forwarded to the other machine: every remote test used `default` and 80, so hardcoding or dropping them turned no test red; write in: roadmap-loop-remote-items.test.mjs, a named roadmap with another load limit. · fixed in 296499ae47cd1f605f193cb35735ae4b94a883a5
- [important] plugins/openspec/hooks/roadmap-loop.mjs#remoteFactsOf — [5] A restarted remote item whose old claim there was stale or released could get a wake beside its order (`marker` was ignored), and only the live-claim variant was tested. · fixed in 1e79d227cc1cceac10359b817133281d6b57bbb4
- [nit] plugins/openspec/hooks/roadmap-loop.mjs#itemOrderCmd — [3] No test asserted `places` after an order over an ended run or `queue` after a repeated order. · fixed in 296499ae47cd1f605f193cb35735ae4b94a883a5
- [nit] plugins/openspec/hooks/machine-probe.mjs#itemVerb — [4] No assertion for an installed loop that crashes, nor for an `item-order` answer that exits 0 without `ordered`. · fixed in 296499ae47cd1f605f193cb35735ae4b94a883a5
- [nit] plugins/openspec/hooks/roadmap-loop.mjs#remoteFactsOf — [4] No `run` or `conduct` test had two listed machines. · fixed in 296499ae47cd1f605f193cb35735ae4b94a883a5
- [nit] plugins/openspec/hooks/roadmap-loop.mjs#remoteWords — [3] The board's row of a remote item in a stopping run was untested. · fixed in 296499ae47cd1f605f193cb35735ae4b94a883a5
- [praise] plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs — The tests run the real probe and verbs against a second clone and assert the run files of both sides, with negatives for each place rule, r1 to r5 and w1 to w3, and the failed and refused writes.
- [important] plugins/openspec/hooks/roadmap-loop.mjs:2208 — [5] A rewrite of a `resend` order that fails is untested: replacing `else rewritten.push(id)` by an unconditional push turns no test red; failure: `item-facts` answers but `item-order` fails, the mark is dropped and a message sent, the other machine stays `stopping` and the order is never written again; write in: roadmap-loop-remote-items.test.mjs, T-61 (`node:test`), a `marked()` case with `farSsh({ orderFails })` asserting no order action, `resend` still true and the `roadmap-order-unwritten` line.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2246 — [4] The `resending` exclusions from `orderReady` (run-file.mjs#orderReady) and from the wakes are untested: `orderedProject` gives this clone's order of a remote item a `claimedAt`, which no conduct path here appears to write, so without the exclusions an order over 30 minutes old and never claimed would get two order actions, or a rewritten one a wake beside it, with the suite green; write in: T-61, a marked order with `claimedAt: null` and an old `at`, asserting `actions` in full.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1632 — [3] The `skipped`/`archived` hold arm of the stop's and start anyway's "over" filter, and start anyway's skip of a lost session (line 3216), have no test: a skipped item on a silent machine would keep the run stopping with the suite green; write in: T-59 and T-64.
- [nit] plugins/openspec/skills/devkit/SKILL.md:309 — [4] Step 8's new `--roadmap <name, or default>` is pinned by no test (roadmap-loop-followups.test.mjs:501 matches only up to `--start-anyway`), so dropping it stays green and a named roadmap's start anyway may not reach that run; write in: that assertion.

In-scope surfaces: devkit-openspec hooks (`roadmap-loop.mjs`, `run-file.mjs`, `machine-probe.mjs`, `change-loop.mjs` messages), their `node:test` files and fixtures, the `devkit` skill text. Re-review: the previous findings and the lines of phase 5 (`296499ae`, `1e79d227`, `d56dcbbe`); main's merged changes are out of scope.

Blocking gaps (8-10 without a plan): 0

Mutation runs: 0 (no test suite was run, as the round asks; every answer comes from reading). `proof/green-5.txt` records 298 of 298 passing, and `proof/red-5.txt` 40 failures before the fixes.

Seams checked:

- Roadmap name and load limit to the four probe verbs: caught by `AC-3 run and conduct: a named roadmap and a load limit of 70`
- Ended file to `afterEnd` to `item-order`/`item-facts`: caught by `AC-3 item-order: an ended run's file...`, `AC-7 item-facts: an ended file...`
- Own share, marker check, no wake beside an order: caught by `AC-8 conduct: with one place there...`, `AC-3 conduct: a restarted item gets its order and no wake`
- `run stop` and `conduct` to `item-stop`: caught by the `AC-11 stop` and `AC-11 item-stop` cases
- `resend` mark, rewrite and clearing: caught by `AC-11 conduct: typed again after a stop...`; failed rewrite and `resending` exclusions: gaps (F8, F9)
- `next --start-anyway` to `item-anyway` to order or wake: caught by the `AC-12` cases and the `wakeDue` unit case
- `conduct --machines`, entry of the setting: caught by `AC-2 conduct: a machine off the setting...`, `roadmap-loop-sessions-nits T1`/`T2`
- Lost mark of a closed session: caught by `AC-8 run: a closed session whose machine cannot take a new one...`
- Failed redo keeps the earlier order: caught by `AC-4 conduct: an order answer that does not confirm...`
- Skill step 8 `--roadmap`: gap (F11)

### Well covered

- `item-anyway`'s place arithmetic: `AC-12 item-anyway: only the ids that load holds...`.
- Stop against a silent machine, a run typed there, another pack and a machine off the setting: `AC-11 stop: a silent machine...`, with the other file unchanged.

### Summary
- 10 findings (1 blocking, 2 important, 7 nit) + 1 praise; open: F8, F9, F10, F11; fixed: F1, F2, F3, F4, F5, F6; refuted: none
