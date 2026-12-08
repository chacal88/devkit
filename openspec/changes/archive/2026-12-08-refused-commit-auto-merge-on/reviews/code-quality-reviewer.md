Verdict: approved
Commit: d04a7a5a0495f3e92d8d7913b4dc921e24807b3b

## Quality review — refused-commit-auto-merge-on (round 2)

### Findings
- [blocking] openspec/changes/refused-commit-auto-merge-on/evidence.md:8 — No acceptance criterion had real observed output: no run of `deliver-check <id> --json` or `change-loop.mjs next` was recorded, and AC-5 rested on L-1 (decide() on synthetic facts) plus prose. · fixed in 169a753b
- [important] docs/openspec-flow.md:836 — The Troubleshooting fix told the owner to enable auto-merge again by hand, wrong for a delivery train's change pull request (the loop answers `boarded`; ADR 0022 decision 10 and T1 turn it off again). · fixed in 169a753b
- [nit] openspec/changes/refused-commit-auto-merge-on/evidence.md:22 — Rows 22 and 40 said the 34-test run of refused-commit.test.mjs was in no proof/ file while proof/refused-commit-alone.txt holds it. · fixed in 6db5ac13
- [nit] plugins/openspec/hooks/change-loop.mjs:1398 — At or above the token budget cap, `hold` turns the refused-commit `disable-auto-merge` session step into a waiting-budget end, so auto-merge stays on while the run waits for the owner; pre-existing for every disable-auto-merge reason, worth a follow-up roadmap line (evidence.md lists it as a known limit, untested).
- [nit] plugins/openspec/hooks/deliver-check.mjs:3473 — In a two-prs archive the test-branch archive PR (`state.archive.testPr`) is not read by the rule; ADR 0048's mitigated bullet names only the pr-mode change PR as the remaining limit (evidence.md lists it as a known limit, the ADR text still omits it).
- [nit] openspec/changes/refused-commit-auto-merge-on/evidence.md:6 — 'HEAD (71b982eb) differs from the code the fix gates ran on only by the fix commit's own files' and 'merge-check.json is from attempt 1' (line 27) are stale at d04a7a5a: the base merge 574d56ec landed after the gates (it touched change-loop.mjs stateEntries only, outside decide) and d04a7a5a rewrote merge-check.json; a line naming the post-gate merge and its green merge check would keep the record exact.
- [praise] plugins/openspec/hooks/deliver-check.mjs:3473 — The judged pull request is picked with the openPrOf idiom (archive.pr after the merge, else pr), `autoMerge === true` fails closed on an unread fact, and the existing step name is reused: a minimal rule inside R0 that leaves the blocked reason byte-for-byte.
- [praise] plugins/openspec/hooks/change-loop-next.test.mjs:596 — L-3 closes the seam the round named: it runs collectState -> buildReport -> deliveryRow -> decide on a real fixture with a marker and the fake gh's autoMergeRequest, on then off, and mutation M8 (deliveryRow dropping `why`) is recorded turning it red with the actual/expected tuple.
- [praise] openspec/changes/refused-commit-auto-merge-on/proof/observed-next.txt — Observed output covers each declared variant: merge-mode change PR on/off through both deliver-check and change-loop next, archive PR on/off, train change PR on/off, plus a no-marker T1 control, and names the one case (archive through change-loop next) it could not run and why.

### Summary
- 6 findings (1 blocking, 1 important, 4 nit) + 3 praise; open: F4, F5, F6; fixed: F1, F2, F3; refuted: none
