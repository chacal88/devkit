Verdict: approved
Commit: fa41bd966c6cd47059bfd0630ca71a75df82c588

## Quality review — item-sessions-other-machines (round 3)

### Findings
- [blocking] plugins/openspec/hooks/roadmap-loop.mjs:2005 — (round 1) `/devkit roadmap stop` and `conduct`'s end read only this clone's claims, so a remote drive in flight went on while the run was recorded stopped - fix: carry the stop to the listed machines and count their live claims. · fixed in 1e79d227
- [blocking] plugins/openspec/hooks/run-file.mjs:527 — (round 1) A restarted remote item on a machine with one place was not ordered while the old session's claim there was live - fix: do not count that claim against the item's own order. · fixed in 1e79d227
- [important] plugins/openspec/hooks/roadmap-loop.mjs:1869 — (round 1) `item-order` over an ended run file left `ended`, `session`, `places` and holds in place, so the file was not conducted there - fix: start from a fresh run when it has ended. · fixed in 1e79d227
- [praise] plugins/openspec/hooks/run-file.mjs:271 — One `machineEntryProblem` check serves both the `machines` setting and the run-file record, and a broken `remote` drops the item instead of turning a remote item into a local one.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:3244 — `recordStartAnyway` reads the local facts, the archive on `origin` and the roadmaps before it knows the run has a remote item, so a run of local items only does those reads for nothing - fix: enter the block only when `run.queue.some((id) => run.items[id]?.remote)`.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1982 — For a host that left the `machines` setting, `roadmap-stop-unsent` says `the next turn asks again`, but nothing is asked until the host is back, so the run stays stopping until it is typed again - fix: give that case its own words (add it back, or type the run again).
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:2244 — A redo that cannot be written puts the earlier order back instead of deleting it, so a later stop still reaches the machine that holds it, and T-69 and T-47 pin that.
- [nit] docs/openspec-flow.md:366 — 'Other machines' says the next turn confirms a lost order with no write when the machine holds it, but that is true of a first order only: a redo goes by that machine's load and places and a `resend` is written again (design D-20 U5, lost-reply decision 2) - fix: say 'a first order'.
- [nit] openspec/changes/item-sessions-other-machines/proposal.md:25 — The proposal still says question 6 is open, the lost-reply record is proposed and it is an inherited open decision, while the record reads accepted and `approval.md` holds `Aprovo e aceito`; no behaviour depends on it and an edit would change the approved plan digest - fix: note the answer when the change is next revised or archived.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1895 — `item-order` always sets `stopping = false`, so a redo of an order 30 minutes old and not taken up undoes a stop typed on that machine; `evidence.md` discloses it and the accepted 'next order clears the flag' rule covers it, but design R-16 names fewer cases and no roadmap line holds it - fix: add a follow-up line or a sentence in the pull request body.
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:2202 — The order is marked before the machine is asked, stamped again under the lock before each write, and only the call that takes the mark off says the message, so a lost answer, a concurrent `conduct` and a stop typed mid-write each have one defined outcome, with mutation proofs in `proof/mutations-6.txt`.

### Acceptance and claims
- No live remote run, by the accepted records `docs/adr/item-sessions-other-machines-remote-proof.md` and `docs/adr/item-sessions-other-machines-lost-reply.md` (decision 5); not raised. `evidence.md` names the unproven cases, and the live-proof roadmap line holds R-O and R-P.
- The saved `suite:` lines match `evidence.md`: phase 6 gate 52 files / 3913 pass, evidence gate and train head 92 files / 6239 pass. The phase 6 red run is 56 pass / 17 fail, as planned. No file outside the change folder differs between `5f80bc9e` and HEAD, and `origin/main` is an ancestor of HEAD. No test suite was run in this review.
- Round 3 changes: D-20 and D-21 are delivered in `7aea44a9` as the design and the record state them. No new blocking or important defect found.

### Method
- Reviewed `d9019d32..HEAD`, bounded to this change's work; main's own changes were not reviewed.
- Traced in code: the mark, stamp and confirmation paths of `conduct`, the refusal against unknown split from the probe to `orderRemote`, the 60 s end rule on the typed stop and on a stopping run, start anyway over an unconfirmed order, and `orderReady`'s reading of a first order that did not arrive. The new tests and the mutation proofs were read, not run.
- The long proof files (`gate-6.txt`, `gate-evidence.txt`, `train-head.txt`) were searched for their result lines, and the other reviewers' files were sampled.

### Summary
- 8 findings (2 blocking, 1 important, 5 nit) + 3 praise; open: F5, F6, F8, F9, F10; fixed: F1, F2, F3; refuted: none
