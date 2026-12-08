Verdict: approved
Commit: d04a7a5a0495f3e92d8d7913b4dc921e24807b3b

## Coverage analysis — refused-commit-auto-merge-on (c952ec1e..d04a7a5a, round 2)

### Findings
- [important] plugins/openspec/hooks/change-loop-next.test.mjs:578 (L-1); seam plugins/openspec/hooks/delivery-row.mjs:275 into change-loop.mjs:1541 — [5] AC-5 was proved only on a hand-built rowOf row; no test ran collectState -> deliveryRow -> decide with a marker and auto-merge on, so a deliveryRow edit dropping `why` left L-1, L-2 and R-6 green · fixed in 169a753bc222ea2c36761de61a9c26dbf128ebf9
- [nit] plugins/openspec/hooks/refused-commit.test.mjs:543 (R-5) — [3] The archive case is pinned only on a hand-built state (archive.pr given directly); collectState's archive autoMerge read (deliver-check.mjs) is never exercised with a marker. Mostly inherited; backlog: a collected archive twin of R-6 would close it
- [praise] plugins/openspec/hooks/change-loop-next.test.mjs:596 (L-3); openspec/changes/refused-commit-auto-merge-on/proof/mutations.txt (M8) — L-3 drives the real chain (collectState -> buildReport -> deliveryRow -> decide) on a fake-git repo with a marker on both auto-merge states, and M8 (deliveryRow dropping `why`) is recorded red on exactly L-3 with the expected/actual shown

In-scope surfaces: plugins/openspec/hooks (change-loop-next.test.mjs L-3, refused-commit.test.mjs R-8 pin), docs/openspec-flow.md Troubleshooting row, the change's design.md D-5 and proposal.md (train exception)
Blocking gaps (8-10 without a plan): 0
Seams checked: deliveryRow carrying `why` into decide (delivery-row.mjs:275 -> change-loop.mjs:1541) -> caught by L-3 (M8 recorded red); auto-merge off on the collected second pass -> L-3 `heldBy(pass(null), 'auto-merge off')`; Troubleshooting row's new train exception -> R-8 literal pin (docs, design and proposal carry the same words); earlier seams unchanged since round 1 (R-1..R-8, L-1, L-2, M1-M7) (mutation runs: 0 by this reviewer; M8 recorded by the implementer, read, not re-run)

Re-review scope: the round 1 findings and the lines changed since c952ec1e. The fix commit 169a753b adds L-3 and edits the R-8 pin; 6db5ac13 and 71b982eb touch only openspec/; the base merge 574d56ec merged without conflict hunks and its change-loop.mjs edit (stateEntries `ids`) does not touch the buildPart refusedOff condition, so no joined condition needs a test; d04a7a5a only rewrites merge-check.json.

No test was run in this round (the caller had no machine slot for one); the verdict comes from reading the diff, the tests and the recorded mutation runs.

Note on F1's fix: L-3 calls `decide` (unitRun) on the collected row rather than the `change-loop next` CLI the round 1 text suggested; that still crosses the seam F1 named (deliveryRow's `why` reaching buildPart's refusedOff), and M8 shows it goes red when that wire breaks.

### Well covered
- disable-auto-merge ahead of the hold for the change PR: R-1, T6
- hold kept when auto-merge is off, no PR, merged or closed, or autoMerge unread: R-2, R-3
- archive PR judged after the merge: R-5 (M5)
- train precedence over T1: R-4
- collected two-pass flow with the marker untouched: R-6
- loop hands the step ahead of unit-tests, take-place and merge-check only with why refused-commit: L-1, L-2
- collected row through deliveryRow into decide, both auto-merge states: L-3 (M8)
- docs and ADR wording, train exception included: R-7, R-8

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F2; fixed: F1; refuted: none
