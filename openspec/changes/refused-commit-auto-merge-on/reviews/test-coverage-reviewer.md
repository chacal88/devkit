Verdict: rejected
Commit: c952ec1e99926242b2153e01999924084602b3b7

## Coverage analysis — refused-commit-auto-merge-on (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/change-loop-next.test.mjs:578 (L-1); seam plugins/openspec/hooks/delivery-row.mjs:90 and :275 into change-loop.mjs:1541 — [5] AC-5 (`next` reports and carries the step) is proved only on a hand-built rowOf row: no test runs collectState -> deliveryRow -> decide with a marker and auto-merge on, so a deliveryRow/deliveryStep edit that stops carrying `why` leaves L-1, L-2 and R-6 green while the loop hands a unit-tests stage ahead of disable-auto-merge, with auto-merge still on (the very window this change closes) - write in: change-loop-next.test.mjs (or the CLI-level fixture used by push-after-refused-commit T9 in refused-commit.test.mjs), one case through `change-loop next` on a mergeReady repo with a marker, the fake gh pr-view's autoMergeRequest set and a unit-tests stage pending, asserting the session step disable-auto-merge with number 12
- [nit] plugins/openspec/hooks/refused-commit.test.mjs:543 (R-5) — [3] The archive case is pinned only on a hand-built state (archive.pr given directly); collectState's archive autoMerge read (deliver-check.mjs:2114) is never exercised with a marker. Mostly inherited (the field predates the change and feeds rows 3134/3135), so it belongs in the backlog: a collected archive twin of R-6 would close it
- [praise] openspec/changes/refused-commit-auto-merge-on/proof/mutations.txt — Each new seam was mutated (M1-M7: branch removed, state/autoMerge guards loosened, archive PR choice, refusedOff dropped, refusedOff keyed on the step alone) and each run names the test that went red; R-6 drives the checker through collectState on both passes and checks that the marker bytes stay unchanged

In-scope surfaces: plugins/openspec/hooks (deliver-check.mjs nextStep R0, change-loop.mjs buildPart), plugins/openspec/skills/ship-change/SKILL.md, docs/openspec-flow.md, docs/adr/0048-push-after-refused-commit.md
Blocking gaps (8-10 without a plan): 0
Seams checked: R0 `open` choice state.archive ? archive.pr : pr -> caught by R-5 (M5); OPEN guard -> R-2/R-3/T7/T8/T9 (M3); autoMerge === true (undefined keeps hold) -> R-3/T8 (M4); branch itself -> T6, R-1, R-4, R-5, R-6 (M1); reason text and fields (number, why, sha, refused) -> R-1 OFF_REASON equality, offOf deepEqual; train precedence -> R-4; second pass blocked once off -> R-6 (collected); buildPart refusedOff bypass of test stage, place and merge-check -> L-1 (M6); refusedOff keyed on why -> L-2 (M7); deliveryRow carrying `why` into decide -> gap (F1); ship-change row, Steps bullet, Troubleshooting row, ADR 0048 header/Note/mitigated bullet -> R-7, R-8 (mutation runs: 0 by this reviewer; 7 recorded by the implementer in proof/mutations.txt, read, not re-run)

No test was run in this round (the caller had no machine slot for one); the verdict comes from reading the diff, the tests and the recorded mutation runs.

Cross-process note: the step's side effect (`gh pr merge --disable-auto` run by the session) is the pre-existing ship-change row with its command unchanged (R-8 asserts that); only its trigger is new, and the trigger is covered at the checker level both by unit tests and collected. The missing piece is the loop-level seam in F1, not a live GitHub run.

### Well covered
- disable-auto-merge ahead of the hold for the change PR: R-1, T6 (exact reason, number, why, sha, refused)
- hold kept when auto-merge is off, there is no PR, the PR is merged or closed, or autoMerge was not read: R-2, R-3
- archive PR judged after the merge: R-5 (M5 red)
- train precedence over T1: R-4
- collected two-pass flow with the marker left untouched: R-6
- loop hands the step ahead of unit-tests, take-place and merge-check, and only with why refused-commit: L-1, L-2
- docs and ADR wording: R-7, R-8, T14 updated

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
