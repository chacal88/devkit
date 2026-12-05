Verdict: approved
Commit: 47b3d4495dcb9ac04259701444f3a2c4bb707f2e

## Spec review — train-head-gate

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:754 — Requirement 'A change that adds an ADR needs a simulated-head row before its pull request': the `train head` row was read from every table line of evidence.md, fenced blocks included, so a quoted pass row beat a failing row of the Gates table; the delta now states 'The simulated-head row is read only from a Gates table' and `trainHeadRow` reads only Gates sections outside fences (probe at this commit: a fail row under Gates with pass rows fenced and unfenced under Notes answers `red`; a lone fenced pass row under Gates answers `missing`). · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [nit] plugins/openspec/hooks/train-head.mjs:205 — Requirement 'The step leaves no worktree behind', scenario 'A killed run's leftover': `sweepHeads` runs only after the not-needed, dirty-tree and fetch exits, so a next run that ends in one of those leaves the killed run's worktree in place (design.md D-9 orders it so; the spec says the next run removes it).
- [nit] plugins/openspec/hooks/train-head.mjs:172-185 — Scenario 'Interrupted during the join' says the step exits 143, but the signal is checked only after a successful join: a join that conflicts returns exit 2 (or 3) before the check, and a join child killed by a group signal ends as an error with exit 3; the command still never starts and cleanup still runs.
- [nit] plugins/openspec/hooks/train-head.mjs:217 — Requirement 'The step leaves no worktree behind' says a worktree of anything else is kept, yet the `finally` runs a repository-wide `git worktree prune`, which also drops the registration of any other unlocked worktree whose folder is missing at that moment (design.md D-9 states it and the train does the same).
- [nit] openspec/changes/train-head-gate/design.md:228 (plugins/openspec/hooks/deliver-check.mjs:3269) — Since the merge of 0fb5c481, a change held off a train that needs the row and lacks it is `verify` (D-6, J6), while openspec/specs/delivery-train/spec.md 'A change taken off returns to its own cycle', scenario 'Held by the owner', says it waits and is then handed the owner's reason; the delta does not modify that requirement, and committing and pushing the new evidence moves the head, which ends the held entry. Reachable only for a change that boarded without the row (before the rule applied to it), so follow up in the spec rather than reject.

In-scope specs: openspec/changes/train-head-gate/specs/delivery-train/spec.md (delta, 9 ADDED requirements, read whole), openspec/specs/delivery-train/spec.md (the train-draft-boarding and left-change requirements the merge of 0fb5c481 brought next to this change). Round 2 is scoped to the round 1 findings and to this branch's own work since d3a50cfd: the plan revision, e5f56ffa, the merge resolution in 9b979b26 with J1 to J7, and the openspec records.

Paired records crossed: design.md (D-4, D-6, D-13 to D-16 where they changed), docs/adr/0046-train-head-gate.md and the header and Notes of ADR 0022 after the merge (the ADR 0045 and train-head-gate entries both kept). The repository keeps no open-decisions log.

### Coverage
| Requirement | Status |
|-------------|--------|
| The simulated train head is switched on by one setting | covered |
| A change that adds an ADR needs a simulated-head row before its pull request | covered |
| The simulated-head row is read only from a Gates table | covered (T7 cases; probe at this commit) |
| CI asks for no simulated-head row and keeps it apart | covered (`ciTrainHeadApart`; T16 holds the five scenarios; tests only, no real CI run) |
| The simulated head is the train's join of the change | covered (H14 added for a join that cannot run in a departure) |
| The step leaves no worktree behind | covered (nits F2 to F4) |
| A red run or a join conflict holds the delivery | covered |
| A failing row is set aside once the branch merged its base | covered |
| The simulated-head row goes stale with the evidence | covered |

The two requirements added to the delta in the plan revision have code and tests behind them. The revised hand-offs (the `fix-train-head` brief and `ship-change` row naming the step's output and row and allowing a merge of the base when the failure comes from it, the `verify` row passing `trainHead` on, `pr-verifier` writing the row in the Gates table) derive from the red-run requirement and design.md D-7 and D-11. At the join with train-draft-boarding, a draft or held change without a proven row does not reach `draft-pr` or `rejoin-train` (J1 to J7), which matches 'SHALL not board' (see F5 for the held case). No scope creep found in this round's own lines.

Evidence: the Gates table of evidence.md holds the `train head` row for the declared command, recorded on base 0fb5c481 with the record numbered 0046, and its Commit line is the last non-openspec state. evidence.md lists the paths with no real run (errored, interrupted and not-needed answers through the revised verifier among them); the real runs of phase 3 predate trains 41 to 43.

Checks run: no suite and no test file. One node probe from the scratch folder called `trainHeadRow` on synthetic evidence texts (F1). F2 to F5 come from reading the code, the design and the specs.

### Summary
- 5 findings (0 blocking, 1 important, 4 nit) + 0 praise; open: F2, F3, F4, F5; fixed: F1; refuted: none
