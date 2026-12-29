Verdict: rejected
Commit: fa41bd966c6cd47059bfd0630ca71a75df82c588

## Coverage analysis — item-sessions-other-machines, round 3 (d9019d32..fa41bd96)

### Findings
- [blocking] plugins/openspec/hooks/machine-probe.mjs:135 — [8] Roadmap name and load limit forwarded to the other machine: every remote test used `default` and 80, so hardcoding or dropping them turned no test red; write in: roadmap-loop-remote-items.test.mjs, a named roadmap with another load limit. · fixed in 296499ae47cd1f605f193cb35735ae4b94a883a5
- [important] plugins/openspec/hooks/roadmap-loop.mjs#remoteFactsOf — [5] A restarted remote item whose old claim there was stale or released could get a wake beside its order (`marker` was ignored), and only the live-claim variant was tested. · fixed in 1e79d227cc1cceac10359b817133281d6b57bbb4
- [nit] plugins/openspec/hooks/roadmap-loop.mjs#itemOrderCmd — [3] No test asserted `places` after an order over an ended run or `queue` after a repeated order. · fixed in 296499ae47cd1f605f193cb35735ae4b94a883a5
- [nit] plugins/openspec/hooks/machine-probe.mjs#itemVerb — [4] No assertion for an installed loop that crashes, nor for an `item-order` answer that exits 0 without `ordered`. · fixed in 296499ae47cd1f605f193cb35735ae4b94a883a5
- [nit] plugins/openspec/hooks/roadmap-loop.mjs#remoteFactsOf — [4] No `run` or `conduct` test had two listed machines. · fixed in 296499ae47cd1f605f193cb35735ae4b94a883a5
- [nit] plugins/openspec/hooks/roadmap-loop.mjs#remoteWords — [3] The board's row of a remote item in a stopping run was untested. · fixed in 296499ae47cd1f605f193cb35735ae4b94a883a5
- [praise] plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs — The tests run the real probe and verbs against a second clone and assert the run files of both sides, with negatives for each place rule, r1 to r5 and w1 to w3, and the failed and refused writes.
- [important] plugins/openspec/hooks/roadmap-loop.mjs:2208 — [5] A rewrite of a `resend` order that fails was untested: counting it as rewritten turned no test red, so the mark was dropped, a message sent and the order never written again. · fixed in 2ddda719008ea15c92fabfe604d9ae80ed09276c
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2246 — [4] The `resending` exclusions from `orderReady` and from the wakes were untested: an old untaken order being rewritten could get two order actions, or a wake beside the rewrite. · fixed in 2ddda719008ea15c92fabfe604d9ae80ed09276c
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2126 — [3] The `skipped`/`archived` hold arm of the stop's and start anyway's "over" filter (lines 2126 and 3254), and start anyway's skip of a lost session, have no test: a skipped item on a silent machine would keep the run stopping with the suite green; write in: T-59 and T-64.
- [nit] plugins/openspec/skills/devkit/SKILL.md:309 — [4] Step 8's `--roadmap <name, or default>` is pinned by no test (roadmap-loop-followups.test.mjs matches only up to `--start-anyway`), so dropping it stays green and a named roadmap's start anyway may not reach that run; write in: that assertion.
- [important] plugins/openspec/hooks/roadmap-loop.mjs:2265 — [6] The guard that keeps a refused write from undoing another call's order (`unconfirmed === stamp`) lost its test: the case "an order another call wrote is not taken back" now fails by a lost reply (`orderFails`), which never reaches the guard; without it, a refusal (for example "locked by another call") after a concurrent `conduct` confirmed the order deletes that order here, so a later stop does not reach its machine; write in: T-23 or T-47, a real refusal with `onOrder` replacing `orders.ee` in this clone's file, asserting the other call's order stays.
- [important] plugins/openspec/hooks/roadmap-loop.mjs:2277 — [5] U7 is untested for a stop typed during a `resend` rewrite: dropping `resending.size + found.length > 0 ||` from `wroteFar` turns no test red (every stop-during-write case uses a first order), and that `conduct` would then send the "may go on" message into a stopping run and not send the flag after the write, which cleared it there; write in: T-61, `marked()` with `onOrder: () => stopOn(t)`, asserting no order action and `item-stop` after `item-order`.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2249 — [3] The under-lock check that the order still has a mark and the item's session has no test: with two remote items, another call confirming the second during the first's write would be written and messaged again with the suite green (the "two calls" case has one item); write in: T-23.

In-scope surfaces: devkit-openspec hooks (`roadmap-loop.mjs`, `run-file.mjs`, `machine-probe.mjs`, `change-loop.mjs` messages), their `node:test` file, the `devkit` skill text. Re-review: the previous findings and the change's own lines since round 2 (`2ddda719`, `7aea44a9`, `5f80bc9e`); main's merged changes are out of scope.

Blocking gaps (8-10 without a plan): 0

Mutation runs by this reviewer: 0 (no test suite was run, as the round asks; every answer comes from reading). The change records its own in `proof/mutations-round-3.txt` and `proof/mutations-6.txt`. The "take-back overwrites a newer order" mutation of the first file was run before phase 6 changed which failure that case produces, and the second file does not repeat it (F12).

Seams checked:

- Lost reply read as unknown, a code read as a refusal (`orderRemote`): caught by the lost-answer case of `AC-3 conduct`, `AC-4 conduct: an order answer that does not confirm...` and T-47
- Mark recorded before the write and stamped again for each write: caught by `AC-3 conduct: a ready remote item's order...` (including the delayed first write)
- Stop or end found under the lock before a write: caught for a stop by the two-item case of that test
- Refused write puts back what the file held: caught by T-47; its guard against a newer order: gap (F12)
- Confirmation takes the mark off once, ends the permission, sets the time: caught by the "two calls" case, `AC-12 start anyway: a ready item not yet ordered...` and the `resend` case asserting that the order's time is now
- First order found there confirmed with no write; not found read as none: caught by the lost-answer case and `AC-7 orderReady`
- Own share of a lost redo: caught by `AC-7 orderReady`
- No end while an order may be on its way (60 s): caught by `AC-11 stop: a live claim there...` and the lost-answer case
- Stop typed during a write: caught for a first order; for a `resend` rewrite: gap (F13)
- Start anyway names an unconfirmed first order in both lists, once on that machine: caught by the `AC-12` cases and `AC-12 item-anyway`
- `unconfirmed` kept only when it is a time: caught by `AC-4 conduct: an order answer...`
- Probe `failed` code, folder and pack-list checks, cut before the usage text, crash with no code: caught by T-40 and `AC-4 probe: an installed loop that crashes...`
- `machine-failed` reason and line, `pack-version` only with a version: caught by `AC-4 run` and `AC-4 probe: no pack is pack-missing...`

### Well covered
- The lost reply end to end: the `lost()` helper runs the real verb on the second clone and then fails the `ssh`, so the cases assert the run files of both sides for an order that arrived and one that did not.
- The other machine's real error: a real empty folder, a missing path, a file, a broken `installed_plugins.json` and a read-only run folder go through the real probe.

### Summary
- 13 findings (1 blocking, 4 important, 8 nit) + 1 praise; open: F10, F11, F12, F13, F14; fixed: F1, F2, F3, F4, F5, F6, F8, F9; refuted: none
