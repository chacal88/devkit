Verdict: rejected
Commit: c952ec1e99926242b2153e01999924084602b3b7

## Spec review — refused-commit-auto-merge-on

### Findings
- [important] docs/openspec-flow.md:836 (Troubleshooting row 'turned auto-merge off ... ended blocked on a refused commit'); design.md D-5 — The Fix says 'in merge mode the loop enables auto-merge again at 8/8, otherwise enable it again yourself', but in a train project (the R-4 / 'A delivery train' scenario case, merge mode included) the loop never re-enables it (deliver-check.mjs answers boarded) and ADR 0022 decision 10 says auto-merge is never enabled on a boarded change's own pull request; the row tells the owner to do what T1 then undoes. The spec is silent on this text; reword to exclude a train project or confirm the intended advice.
- [nit] docs/adr/0055-refused-marker-unwritable.md:52-56 (decision 3) — ADR 0055 decision 3 still restates the hold's 'place ahead of every step' as ADR 0048's, unchanged; it inherits ADR 0048's new Note by reference, but the change records no Note there, so a reader of ADR 0055 alone sees the old place.
- [praise] openspec/changes/refused-commit-auto-merge-on/specs/change-delivery/spec.md — The MODIFIED requirement starts from the archived refused-marker-unwritable text now in openspec/specs/change-delivery/spec.md and differs from it only by the exception sentence and the four new or replaced scenarios; every guard side has a test and a mutation that turns it red.

In-scope specs: openspec/specs/change-delivery/spec.md (Requirement: A commit the commit agent refused holds the delivery checker), openspec/specs/change-coordination/spec.md (Requirements: A refused commit ends the run blocked with its own reason; A refused commit is held before any action of the build part), openspec/changes/refused-commit-auto-merge-on/specs/change-delivery/spec.md, openspec/changes/refused-commit-auto-merge-on/specs/change-coordination/spec.md. Decisions crossed: ADR 0048 (decisions 2 and 4, amended), ADR 0055 decision 3, ADR 0002, ADR 0003, ADR 0022 decision 10, ADR 0017 decision 1.

### Coverage
| Requirement | Status |
|-------------|--------|
| change-delivery: A commit the commit agent refused holds the delivery checker (MODIFIED) | covered |
| - Scenario: A refused commit on the change branch, ahead of the evidence and the review | covered (T6 verify/review cases, T9, unchanged) |
| - Scenario: Ahead of the first row | covered (T6 contract not met, R-1 contract met, R-6 collected) |
| - Scenario: Auto-merge off, or no pull request | covered (R-2) |
| - Scenario: A pull request that is not open, or an auto-merge not read | covered (R-3: MERGED, CLOSED, OPEN with no autoMerge key in pr mode) |
| - Scenario: A delivery train | covered (R-4) |
| - Scenario: The archive branch | covered (T7, unchanged) |
| - Scenario: The archive pull request with auto-merge on | covered (R-5) |
| - Scenarios: support branch, refusal with no marker, empty marker, folder that cannot be listed, no marker | covered (unchanged tests T1, T8, T10, refused-marker-unwritable T5/T6) |
| change-coordination: The auto-merge step of a held refused commit runs before the build part (ADDED) | covered |
| - Scenario: Ahead of a test stage | covered (L-1 unit-tests case) |
| - Scenario: No place and no check after a merge | covered (L-1 take-place and merge-check cases) |
| - Scenario: Another disable-auto-merge row | covered (L-2) |
| - Scenario: The next pass once auto-merge is off | covered (push-after-refused-commit T16, unchanged; R-6 shows the blocked row once off) |
| change-coordination: A refused commit ends the run blocked with its own reason | covered (unchanged; still true of the blocked row) |
| change-coordination: A refused commit is held before any action of the build part | covered (unchanged; T16 to T18) |
| AC-1 to AC-5 (requirements.md) | covered |

Scope: the code diff is two hunks (deliver-check.mjs R0, change-loop.mjs buildPart `refusedOff`), both derived from the MODIFIED and ADDED requirements; the ship-change row, the flow-page texts and the ADR 0048 amendment are the plan's D-5 and D-6, with the ADR edit carrying the owner's recorded words in approval.md. No behaviour outside the deltas; no new step name and no second marker reader, as the non-goals require. The delta matches the archived baseline text of refused-marker-unwritable except for the intended exception, so design D-7's archive-order risk is already resolved on the base.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
