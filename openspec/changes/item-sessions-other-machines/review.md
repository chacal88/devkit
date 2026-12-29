<!-- devkit-stage review result=failed attempt=3 commit=fa41bd966c6cd47059bfd0630ca71a75df82c588 -->

# Review: item-sessions-other-machines, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 1 | 1 | 2 | 0 | 6b905d3 |
| spec-reviewer | rejected | 1 | 4 | 5 | 0 | 6b905d3 |
| code-quality-reviewer | rejected | 2 | 1 | 3 | 0 | 6b905d3 |
| test-coverage-reviewer | rejected | 1 | 1 | 2 | 0 | 6b905d3 |
| security-reviewer | approved | 0 | 0 | 0 | 0 | 6b905d3 |
| architecture-reviewer | rejected | 1 | 2 | 3 | 0 | 6b905d3 |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [blocking] plugins/openspec/hooks/roadmap-loop.mjs:1808-1838 (itemOrderCmd) — Violates ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`) decision 6 and ADR 0044 (`docs/adr/0044-helper-conductor.md`) decision 13, both kept by the new record: on a machine whose run file holds an earlier ended run, `item-order` writes the item and order but keeps `ended`, so `isConducted` and `conductedOf` read false there (reproduced in a scratch repo), the ordered item session is not a conducted run under way (the agent hook skips `conductedAgent`) and its `test-run --change` takes no slot; fix: in the same write clear `ended` together with `session` (clearing `ended` alone makes `ran` true and refuses every later order) and extend T-21's ended-file case to assert `isConducted`.
- adr-reviewer — [important] openspec/changes/item-sessions-other-machines/design.md:654 (E-1); docs/adr/item-sessions-other-machines.md:142-151 (decision 9) — Drifts from ADR 0054 decision 7 and ADR 0044 decisions 7 and 12 (one place for the owner, delegated gates and the train swept by the run's session): a remote item's owner lines and `boarded` hold never reach it, yet the record says ADR 0054 decisions 1 to 7 stay; the owner accepted this in the plan approval (question 3), but no decision record carries it; fix: have adr-author record that exception in a new record (accepted records are not edited), pointing at the `remote-item-gates-relay` line.
- spec-reviewer — [blocking] plugins/openspec/hooks/roadmap-loop.mjs:458 and :652-656 (boardRows, stateRow) — Gap: requirement "The board names the machine of a remote item's session" (scenarios "A remote item with its session" and "A remote item without a session") is not delivered: a remote item has no folder here, so it is never a class `open` line and never reaches stateRow (claimed: line 458 prints remoteText; placed and unopened: `ready to start`); reproduced with a claimed and a placed item whose session `started` recorded, and neither board says `has a session on far`; T-35 and T-46 pass only because `addOpen` puts the folder in this clone, which D-1 rule 1 classifies as local (the same branch also prints `waits: the run is stopping` with no machine on a stopping run, a case the delta does not state).
- spec-reviewer — [important] openspec/specs/roadmap-coordination/spec.md:362-366 and :1329-1331 — Two specs disagree and the delta modifies only roadmap-conductor: "A change opens on the machine with the fewest open changes" still says every change opens on this machine and none is opened for a listed one, and scenario "A change claimed by another machine" (requirement "A typed command resumes from the files") still says the typed command says once that another machine holds it, while the delta starts a placed or claimed item's session on the listed machine, which opens or drives it there with no such line; the owner decides which is authoritative and the losing text needs a MODIFIED delta.
- spec-reviewer — [important] openspec/specs/roadmap-conductor/spec.md:750-752 and :886-888; roadmap-loop.mjs:1620 area and :1716-1719 — Canonical scenarios left unmodified now contradict the delta for a remote item: "A session that is no longer the item's" (requirement "A started session waits for its order") says a replaced marker prints that it is no longer the session, but `--remote` prints the waiting line; "An ordered item whose session closed" (requirement "Typed again, the command starts sessions only for the items that have none") says no second order is recorded and the new session is woken, but a remote restart drops the order and records a new one.
- spec-reviewer — [important] openspec/changes/item-sessions-other-machines/specs/roadmap-conductor/spec.md (no clause); design.md Escalations E-1 — A remote item's owner lines, delegated gates and boarded hold are written in the other machine's run file, which nobody conducts, against "The owner's gates wait in one place" (scenario "A plan waits"), "A boarded change gets its train dispatched" ("No boarded change SHALL wait without a dispatch") and "The run's session sweeps and dispatches the train on its own turns"; the owner accepted this with the plan approval (question 3) and the follow-up line `remote-item-gates-relay` exists, but no requirement states the exception, so the spec needs an extension.
- spec-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:1620 — Requirement "An item's session starts with its waiting title" says a run typed again SHALL keep the queue's `titles` and drop the others, but a queued item classified `none` also loses its `titles` entry (design D-1 asks it, the delta does not): partial coverage, the spec ambiguity resolved in the design only.
- code-quality-reviewer — [blocking] plugins/openspec/hooks/roadmap-loop.mjs:1590 — `/devkit roadmap stop` (and `conduct`'s end at line 1975) reads only this clone's claims, but a remote item claims in the far run file: with a remote drive in flight the run is recorded `stopped` at once and said so, the far file never gets `stopping`, and the drive goes on, against the spec's stop requirement (a drive in flight finishes its step and the end is recorded after it) and the flow guide's 'each drive in flight ends at its next helper-next'; no test covers it - fix: before ending a stopping run, count the live claims the listed machines report for its remote items and carry the stop to their run files; if that is out of scope, say in the stop reply, spec delta and docs that remote drives are not stopped and name them (a planner revision).
- code-quality-reviewer — [blocking] plugins/openspec/hooks/run-file.mjs:540 — A restarted remote item on a machine with `places: 1` is not ordered while the old session's claim there is live (up to 2 h): `item-facts` counts that claim in `taken`, `free` is 0 and `own` is 0 (the restart dropped the local order), so `item-order`, the only code that deletes the claim (roadmap-loop.mjs:1830), is never called; reproduced with `placesHeld` plus `orderReady` (taken 1, ordered []), and T-39 passes only with a spare place, so the spec scenario 'A closed remote session replaced' does not hold - fix: have `item-facts` report whether an id's claim belongs to a marker other than the one passed (or use the `marker` it already returns, which `remoteFactsOf` ignores) and do not count that claim against `free`; add the places-1 test.
- code-quality-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:1822 — `item-order` accepts a run file whose typed run there has ended but leaves `ended`, `session`, `places` and that run's holds in place, so `isConducted` is false on that machine after the write (reproduced): the agent lock takes the legacy path, `runFactsOf` reads the item as not conducted, `places` keeps the old value and an old hold on the id can keep the new session waiting; T-21's negative only checks `ok` - fix: when `run.ended` is set, clear `ended`, `session`, `stopping` and the id's hold and set `places`, then assert `isConducted` on the written file.
- test-coverage-reviewer — [blocking] plugins/openspec/hooks/machine-probe.mjs:134 — [8] Roadmap name (and load limit) forwarded to the other machine: every remote test uses `default` and 80, the defaults, so hardcoding them (or dropping `--roadmap`) at machine-probe.mjs:134 or :137, or at roadmap-loop.mjs:1572, :1858 or :2017 (orderRemote), turns no test red; failure: in a named roadmap the order is written into roadmap-run.json there while the item session's `item-turn --roadmap <name>` reads roadmap-run-<name>.json and waits for ever - write in: plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs, `node:test` case `remote-items AC-3 conduct: a named roadmap`: run and conduct of a named roadmap with a load limit other than 80 through `localSsh`, asserting the probe argv of `item-facts` and `item-order` and that `runFilePath(t.other, <name>)` holds the order
- test-coverage-reviewer — [important] plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs:1012 — [5] The restart end-to-end test seeds only a live old claim on the other machine; with that claim stale or released, far `wakeDue` yields `local_old|free@...` (`remoteFactsOf` ignores the returned `marker`), so by reading (not run) `conduct` prints a wake to the new session beside its order, and no test covers it - write in: the same file, a variant of this case with no live claim there, asserting `out.actions` in full
- architecture-reviewer — [blocking] plugins/openspec/hooks/roadmap-loop.mjs:1591 — friction: `/devkit roadmap stop` never reaches a remote item: `stopping` is set only in this clone's run file and the end (also `roadmap-loop.mjs:1977`) counts only local live claims, so the run records `stopped` at once while the remote session keeps driving, and an order written there but not yet taken up is still claimed after the stop (that machine's `item-turn` and `helper-next` read its own file, where `stopping` stays false) - why: breaks the stop contract (`openspec/specs/roadmap-conductor/spec.md`: a stop lets each drive in flight finish its step and record its wait, no new claim; `docs/openspec-flow.md:335`), and neither the delta, ADR [item-sessions-other-machines] nor design E-1 (sweep, owner lines, gates, train) excepts it - direction: give the stop state a path to the listed machine's run file, or have the owner accept that stop does not reach remote items and record it in the spec, docs and the stop reply (the record's decision 4 says nothing else travels by the probe, so a probe path needs a new record).
- architecture-reviewer — [important] plugins/openspec/hooks/run-file.mjs:533 — friction: the owner's "start anyway" cannot reach a remote item: `run.anyway` is rebuilt only from load holds of this clone's file (`roadmap-loop.mjs:2992`), where a remote item never holds, and `item-order` does not carry it, so the r2 anyway arm for a remote id is reached only by hand-seeded tests (T-25, T-32), and a remote drive held for load on its machine stays held - why: rule split across the two run files with no owner; the spec's "or the owner said to start anyway" and the flow doc's "The load." do not hold for a remote item - direction: decide whether start anyway reaches remote items, and either carry it to their machine's file or say in the spec and docs that it does not and drop the arm.
- architecture-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:1834 — friction: `item-order` accepts a run file whose earlier run there has ended and leaves its `ended`, `session`, `places`, holds and anyway in place, so that file is not conducted (`isConducted` and `guard.mjs#conductedOf` are false with `ended` set, so the agent lock and the board treat the remote item's drive as unconducted) and its claim-time place rule uses the old run's `places` while the run's session ordered by the entry's `places` - why: the write leaves the far run file in a state no existing consumer expects (T-21's ended-file case asserts only that the write succeeds) - direction: have `item-order` turn an ended file into the same fresh state it writes on a clone with no run, keeping only what outlives a run.

## Refuted by verification
None.

## Notes
- Duplicated findings shared one set of three verifiers: the ended run file (adr F1, architecture F3, code quality F3), the stop (architecture F1, code quality F1) and the missing exception record (adr F2, spec F4).

## Next
Fix the open findings, then run review-change again (round 2).

# Review: item-sessions-other-machines, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | d9019d3 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | d9019d3 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | d9019d3 |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | d9019d3 |
| security-reviewer | approved | 0 | 0 | 0 | 0 | d9019d3 |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | d9019d3 |

Consensus: FAIL (round 2/2)

## Open findings
- test-coverage-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:2208 — [5] A rewrite of a `resend` order that fails is untested: replacing `else rewritten.push(id)` by an unconditional push turns no test red; failure: `item-facts` answers but `item-order` fails, the mark is dropped and a message sent, the other machine stays `stopping` and the order is never written again; write in: roadmap-loop-remote-items.test.mjs, T-61 (`node:test`), a `marked()` case with `farSsh({ orderFails })` asserting no order action, `resend` still true and the `roadmap-order-unwritten` line.

## Refuted by verification
None.

## Notes
- The one finding verified this round is test-coverage F8; its three verifiers agreed.

## Next
Consensus deadlock after round 2: the owner decides.

# Review: item-sessions-other-machines, round 3

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | fa41bd9 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | fa41bd9 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | fa41bd9 |
| test-coverage-reviewer | rejected | 0 | 2 | 2 | 0 | fa41bd9 |
| security-reviewer | approved | 0 | 0 | 0 | 0 | fa41bd9 |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | fa41bd9 |

Consensus: FAIL (round 3/3)

Owner's words for round 3: "`1 a`"

## Open findings
- test-coverage-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:2265 — [6] The guard that keeps a refused write from undoing another call's order (`unconfirmed === stamp`) lost its test: the case "an order another call wrote is not taken back" now fails by a lost reply (`orderFails`), which never reaches the guard; without it, a refusal (for example "locked by another call") after a concurrent `conduct` confirmed the order deletes that order here, so a later stop does not reach its machine; write in: T-23 or T-47, a real refusal with `onOrder` replacing `orders.ee` in this clone's file, asserting the other call's order stays.
- test-coverage-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:2277 — [5] U7 is untested for a stop typed during a `resend` rewrite: dropping `resending.size + found.length > 0 ||` from `wroteFar` turns no test red (every stop-during-write case uses a first order), and that `conduct` would then send the "may go on" message into a stopping run and not send the flag after the write, which cleared it there; write in: T-61, `marked()` with `onOrder: () => stopOn(t)`, asserting no order action and `item-stop` after `item-order`.

## Refuted by verification
None.

## Notes
None.

## Next
Consensus deadlock after round 3: the owner decides.
