Verdict: rejected
Commit: c952ec1e99926242b2153e01999924084602b3b7

## Quality review — refused-commit-auto-merge-on (round 1)

### Findings
- [blocking] openspec/changes/refused-commit-auto-merge-on/evidence.md:8 — No acceptance criterion has real observed output: evidence states no run of `deliver-check <id> --json` or `change-loop.mjs next` was made, and AC-5 ('the loop's next reports the step and carries it out') rests on L-1 (decide() on synthetic facts) plus the prose 'after the step, the existing blocked row ends the run'; green tests alone are not the demonstration. Fix: on a scratch fixture repo with the fake gh (as R-6 builds), record the `deliver-check --json` next object and the `change-loop.mjs next` action with auto-merge on, then the blocked end with it off, under proof/ and cite them per AC.
- [important] docs/openspec-flow.md:836 — The new Troubleshooting fix 'in `merge` mode the loop enables auto-merge again at 8/8, otherwise enable it again yourself' is wrong for a train project's change pull request, a case the rule now covers (R-4): the loop never re-enables it there (deliver-check.mjs:3734 answers `boarded`), and telling the owner to enable it by hand contradicts ADR 0022 decision 10 (T1, deliver-check.mjs:3484, turns it off again). Fix: add 'except a delivery train's change pull request, whose auto-merge stays off' (same words in design.md D-5 and the R-8 pin, refused-commit.test.mjs:307).
- [nit] openspec/changes/refused-commit-auto-merge-on/evidence.md:22 — Rows 22 and 40 say the 34-test run of refused-commit.test.mjs is 'not in proof/' / 'in no proof/ file', yet the same commit c952ec1e adds proof/refused-commit-alone.txt holding exactly that `suite: 1 files, 34 tests` line; cite the file instead.
- [nit] plugins/openspec/hooks/change-loop.mjs:1398 — At or above the token budget cap, `hold` turns the refused `disable-auto-merge` session step into a waiting-budget end, so auto-merge stays on while the run waits for the owner; pre-existing for every disable-auto-merge reason, but worth a follow-up line since this change exists to close exactly that window.
- [nit] plugins/openspec/hooks/deliver-check.mjs:3473 — In a two-prs archive the test-branch archive PR (`state.archive.testPr`) is not read by the rule; the loop never enables auto-merge there, so it is only an owner-by-hand case, but D-4 and the ADR's mitigated bullet name only the pr-mode change PR as the remaining limit.
- [praise] plugins/openspec/hooks/deliver-check.mjs:3473 — The judged pull request is picked with the same idiom as delivery-row.mjs openPrOf (archive.pr after the merge, else pr), `autoMerge === true` fails closed on an unread fact, and the existing step name is reused instead of a new one: a minimal rule inside R0 that leaves the blocked reason byte-for-byte.
- [praise] openspec/changes/refused-commit-auto-merge-on/proof/mutations.txt — Each guard side has a test and a named mutation that turns it red (M1-M7, including L-2 against keying refusedOff on the step alone), recorded with the failing test names and restoration.


### Summary
- 5 findings (1 blocking, 1 important, 3 nit) + 2 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
