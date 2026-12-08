# Review: refused-commit-auto-merge-on, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | c952ec1 |
| spec-reviewer | rejected | 0 | 1 | 1 | 0 | c952ec1 |
| code-quality-reviewer | rejected | 1 | 1 | 2 | 0 | c952ec1 |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | c952ec1 |

Consensus: FAIL (round 1/2)

## Open findings
- spec-reviewer — [important] docs/openspec-flow.md:836 (Troubleshooting row 'turned auto-merge off ... ended blocked on a refused commit'); design.md D-5 — The Fix says 'in merge mode the loop enables auto-merge again at 8/8, otherwise enable it again yourself', but in a train project (the R-4 / 'A delivery train' scenario case, merge mode included) the loop never re-enables it (deliver-check.mjs answers boarded) and ADR 0022 decision 10 says auto-merge is never enabled on a boarded change's own pull request; the row tells the owner to do what T1 then undoes. The spec is silent on this text; reword to exclude a train project or confirm the intended advice.
- code-quality-reviewer — [blocking] openspec/changes/refused-commit-auto-merge-on/evidence.md:8 — No acceptance criterion has real observed output: evidence states no run of `deliver-check <id> --json` or `change-loop.mjs next` was made, and AC-5 ('the loop's next reports the step and carries it out') rests on L-1 (decide() on synthetic facts) plus the prose 'after the step, the existing blocked row ends the run'; green tests alone are not the demonstration. Fix: on a scratch fixture repo with the fake gh (as R-6 builds), record the `deliver-check --json` next object and the `change-loop.mjs next` action with auto-merge on, then the blocked end with it off, under proof/ and cite them per AC.
- code-quality-reviewer — [important] docs/openspec-flow.md:836 — The new Troubleshooting fix 'in `merge` mode the loop enables auto-merge again at 8/8, otherwise enable it again yourself' is wrong for a train project's change pull request, a case the rule now covers (R-4): the loop never re-enables it there (deliver-check.mjs:3734 answers `boarded`), and telling the owner to enable it by hand contradicts ADR 0022 decision 10 (T1, deliver-check.mjs:3484, turns it off again). Fix: add 'except a delivery train's change pull request, whose auto-merge stays off' (same words in design.md D-5 and the R-8 pin, refused-commit.test.mjs:307).
- test-coverage-reviewer — [important] plugins/openspec/hooks/change-loop-next.test.mjs:578 (L-1); seam plugins/openspec/hooks/delivery-row.mjs:90 and :275 into change-loop.mjs:1541 — [5] AC-5 (`next` reports and carries the step) is proved only on a hand-built rowOf row: no test runs collectState -> deliveryRow -> decide with a marker and auto-merge on, so a deliveryRow/deliveryStep edit that stops carrying `why` leaves L-1, L-2 and R-6 green while the loop hands a unit-tests stage ahead of disable-auto-merge, with auto-merge still on (the very window this change closes) - write in: change-loop-next.test.mjs (or the CLI-level fixture used by push-after-refused-commit T9 in refused-commit.test.mjs), one case through `change-loop next` on a mergeReady repo with a marker, the fake gh pr-view's autoMergeRequest set and a unit-tests stage pending, asserting the session step disable-auto-merge with number 12

## Refuted by verification
None.

## Notes
- Round 1 ran on the agents path (the turn was not typed by the owner). The Write tool was refused for two reviewers inside the change worktree; their stage-3 writers wrote the file through a shell heredoc.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: refused-commit-auto-merge-on, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | d04a7a5 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | d04a7a5 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | d04a7a5 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | d04a7a5 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- Round 2 ran on the agents path with all four reviewers (the loop asked for them after the plan files and the base changed); the three that rejected in round 1 now approve. Open nits go to the retro: ADR 0055 decision 3 wording, the token-budget hold of the step, the test-branch archive PR of a two-prs archive, the archive case through change-loop next.

## Next
Ready to ship.
