Verdict: approved
Commit: d04a7a5a0495f3e92d8d7913b4dc921e24807b3b

## Spec review — refused-commit-auto-merge-on (round 2)

### Findings
- [important] docs/openspec-flow.md:836 (Troubleshooting row); design.md D-5 — The Fix told the owner to enable auto-merge again outside merge mode without excepting a delivery train's change pull request, where ADR 0022 decision 10 keeps auto-merge off. · fixed in 169a753bc222ea2c36761de61a9c26dbf128ebf9
- [nit] docs/adr/0055-refused-marker-unwritable.md:52-56 (decision 3) — ADR 0055 decision 3 still restates the hold's 'place ahead of every step' as ADR 0048's, unchanged; the change records no Note pointing to ADR 0048's amended place, so a reader of ADR 0055 alone sees the old place.
- [praise] openspec/changes/refused-commit-auto-merge-on/specs/change-delivery/spec.md — The spec deltas, tasks.md and requirements.md are unchanged since round 1, and the fix carries the train exception into every copy (flow page row, design D-5, proposal non-goals, R-8 pin) in one commit.

In-scope specs: openspec/specs/change-delivery/spec.md (Requirement: A commit the commit agent refused holds the delivery checker), openspec/specs/change-coordination/spec.md (Requirements: A refused commit ends the run blocked with its own reason; A refused commit is held before any action of the build part), openspec/changes/refused-commit-auto-merge-on/specs/change-delivery/spec.md, openspec/changes/refused-commit-auto-merge-on/specs/change-coordination/spec.md. Decisions crossed: ADR 0048 (decisions 2 and 4, amended), ADR 0055 decision 3, ADR 0022 decision 10.

Re-review scope: the previous findings and the lines changed since c952ec1e. The change's own commits since then are 169a753b (fix: flow-page row, design D-5, proposal non-goals, R-8 pin, the L-3 full-chain test in change-loop-next.test.mjs, proof files), 71b982eb (re-approval recorded under the owner's delegation, plan digest sha256:6ae9028739be), 6db5ac13 (evidence refresh) and d04a7a5a (merge check); 574d56ec merged origin/main. Against origin/main the change's code is still the two hunks of round 1 (deliver-check.mjs R0 `disable-auto-merge` ahead of the hold, change-loop.mjs `refusedOff`); the spec deltas, tasks.md and requirements.md are unchanged since round 1, so coverage stands as round 1 stated.

### Coverage
| Requirement | Status |
|-------------|--------|
| change-delivery: A commit the commit agent refused holds the delivery checker (MODIFIED) | covered |
| - Scenario: A refused commit on the change branch, ahead of the evidence and the review | covered (unchanged) |
| - Scenario: Ahead of the first row | covered |
| - Scenario: Auto-merge off, or no pull request | covered (R-2) |
| - Scenario: A pull request that is not open, or an auto-merge not read | covered (R-3) |
| - Scenario: A delivery train | covered (R-4); its troubleshooting advice now agrees (F1 fixed) |
| - Scenario: The archive branch | covered (T7) |
| - Scenario: The archive pull request with auto-merge on | covered (R-5) |
| - Scenarios: support branch, refusal with no marker, empty marker, folder that cannot be listed, no marker | covered (unchanged tests) |
| change-coordination: The auto-merge step of a held refused commit runs before the build part (ADDED) | covered (L-1, L-2, and L-3 now runs collectState, deliveryRow and decide together) |
| change-coordination: A refused commit ends the run blocked with its own reason | covered (unchanged) |
| change-coordination: A refused commit is held before any action of the build part | covered (unchanged) |
| AC-1 to AC-5 (requirements.md) | covered |

No scope creep in the fix: the new wording only states the existing train behaviour (deliver-check answers boarded; ADR 0022 decision 10), and no code behaviour changed.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F2; fixed: F1; refuted: none
