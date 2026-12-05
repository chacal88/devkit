Verdict: rejected
Commit: d3a50cfd4307b329389faa0d15d0b7f48b9529fa

## Spec review — train-head-gate

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:746 — Requirement 'A change that adds an ADR needs a simulated-head row before its pull request' asks for a current pass row in the `## Gates` table, but `trainHeadRow` reads every `|` line of evidence.md, fenced blocks included, and any pass row wins: a probe with a quoted `train head` pass row in a fence under Notes and a `fail:` row under Gates answered `pass`, so the pull request would not be held (design.md D-4 states this reading, the spec delta does not); read only the Gates table, or have the spec say what is read.
- [nit] plugins/openspec/hooks/train-head.mjs:207 — Requirement 'The step leaves no worktree behind', scenario 'A killed run's leftover': `sweepHeads` runs only after the not-needed, dirty-tree and fetch exits, so a next run that ends in one of those leaves the killed run's worktree in place (design.md D-9 orders it so; the spec says the next run removes it).
- [nit] plugins/openspec/hooks/train-head.mjs:174-187 — Scenario 'Interrupted during the join' says the step exits 143, but the signal is checked only after a successful join: a join that conflicts returns exit 2 (or 3) before the check, and a join child killed by a signal sent to the whole group ends as a JoinError with exit 3; H13 covers only a successful join with the signal sent to the step alone (in the other paths the command still never starts and cleanup still runs).
- [nit] plugins/openspec/hooks/train-head.mjs:219 — Requirement 'The step leaves no worktree behind' says a worktree of anything else is kept, yet the `finally` runs a repository-wide `git worktree prune`, which also drops the registration of any other unlocked worktree whose folder is missing at that moment (design.md D-9 step 7 states it and the train does the same; `dropHead` already removes the step's own).

In-scope specs: openspec/changes/train-head-gate/specs/delivery-train/spec.md (delta, 7 ADDED requirements), openspec/specs/delivery-train/spec.md (read whole), openspec/specs/test-suite/spec.md (read whole), openspec/specs/stage-deliverables/spec.md (read whole), openspec/specs/file-writers/spec.md (the verifier requirement), openspec/specs/change-delivery/spec.md (requirement titles and the train-suite requirement).

Paired tech spec and records crossed: design.md D-1 to D-15 and docs/adr/train-head-gate.md (amends ADR 0022 decision 2; the ADR 0022 header and Note are updated). The repository keeps no open-decisions log.

### Coverage
| Requirement | Status |
|-------------|--------|
| The simulated train head is switched on by one setting | covered |
| A change that adds an ADR needs a simulated-head row before its pull request | partial (F1: the row is not limited to the Gates table) |
| The simulated head is the train's join of the change | covered |
| The step leaves no worktree behind | covered (nits F2 to F4) |
| A red run or a join conflict holds the delivery | covered (see F1 for a passing row beside a failing one) |
| A failing row is set aside once the branch merged its base | covered |
| The simulated-head row goes stale with the evidence | covered |

Acceptance criteria AC-1 to AC-7 each have a row in evidence.md; AC-7's `train head` row names the declared command and the record numbered `docs/adr/0045-train-head-gate.md`. The real-host and verifier runs predate the train 41 merge, as evidence.md states.

Scope: no behaviour in the diff was found without a requirement or a design decision behind it. The `--output` JSON of a run whose command never started is stated in design.md D-15 and the flow page; the guard.test.mjs pin by name is in the proposal.

Checks run: no suite and no test file. One node probe from the scratch folder called `trainHeadRow` on a synthetic evidence text (F1). F2 to F4 come from reading the code.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 0 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
