Verdict: approved
Commit: 4266191837cf2f1c674bd6c53637b65bce80f22a

## Spec review — flow-readout-openspec-only

### Findings
- [nit] openspec/changes/flow-readout-openspec-only/proposal.md:13 and :91 — The cited decision numbers are wrong: the proposal attributes 'an openspec/-only pull request boards no train' to 'ADR 0044, decisions 2 and 5', but ADR 0044's decisions 2 and 5 are the empty-tick hook and 'A helper never asks the owner'; the rule is ADR 0044 decision 13, which amends ADR 0022 decisions 2 and 5 (spec roadmap-conductor, 'A pull request of openspec files only boards no train').
- [nit] openspec/changes/flow-readout-openspec-only/proposal.md:12-13 — 'Plan base: ... opened on origin/main at 4cdd24e1; no sibling change has merged since' no longer holds at the reviewed commit, which merges origin/main at d6be9451 (train 54, af0e0752); openspec/config.yaml asks every repository claim to be true at the shipping commit.
- [nit] openspec/specs/delivery-train/spec.md:91-93 — Follow-up, pre-existing and not introduced here: 'Auto-merge is never enabled on a boarded pull request' says in its body that devkit never enables auto-merge on any change or archive pull request of a train project, while roadmap-conductor 'A pull request of openspec files only boards no train', scenario 'An archive in a conducted run', enables it; ADR 0044 (decision 13, amending ADR 0022 decisions 2 and 5) settles it for the roadmap-conductor rule, which the readout now follows, but the delivery-train text does not state the exception.

In-scope specs: openspec/specs/delivery-train/spec.md, openspec/specs/roadmap-conductor/spec.md (both read end to end). The change is devkit-lite with skip_specs and no spec delta; it restores specified behaviour in the flow readout, so no delta is missing.

### Coverage
| Requirement | Status |
|-------------|--------|
| roadmap-conductor: A pull request of openspec files only boards no train (scenarios 'A change with code', 'Outside a conducted run'; the readout side of 'An archive in a conducted run') | covered: readDelivery skips the train facts through the checker's own openspecOnlyOf; T1, T3, T9 to T12. The readout of an archive pull request does not reach the train rows (requirements.md, Out of scope) |
| roadmap-conductor: An openspec-only pull request merges after the live documents' tests, never during a train | covered (unchanged): mergeGate of roadmap-loop.mjs and the checker's openspecOnly field are not edited |
| delivery-train: A draft pull request waits for the owner to mark it ready (scenarios 'A draft change', 'An earlier step still comes first', and a draft that boards no train) | covered: T9, T10 (openspec/-only, draft or not), T11, T12 (draft-pr kept) and the neighbour test. 'A draft archive' and 'A conducted archive with only openspec files' are checker behaviour, unchanged |
| delivery-train: Auto-merge is never enabled on a boarded pull request | covered: AC-3, T14 pins disable-auto-merge first for a draft and a ready pull request; for the openspec/-only pull request see F3 |
| delivery-train: A reviewed change boards the train | covered (unchanged for a pull request with a file outside openspec/, outside a conducted run, or with an empty or unreadable list: T11 to T13) |
| delivery-train: A boarded change waits for the departure, a change on a train waits on GitHub | covered (unchanged where a train boards the pull request: T12 and the neighbour test) |
| delivery-train: A change taken off returns to its own cycle | covered (unchanged where a train boards the pull request; T9's control reads left-train once the run is not conducted) |
| delivery-train: The train is switched on by one setting | covered (unchanged: openspecOnly is passed only with trainOn; T2) |

| Acceptance criterion | Status |
|---|---|
| AC-1 | covered (openspecOnlyOf plus the boarding line of readDelivery; T1, T9, T10) |
| AC-2 | covered (T2 to T8, T11 to T13) |
| AC-3 | covered (T14) |

### Checks run
`TMPDIR=/var/tmp timeout 500 node scripts/test-suite.mjs --test-name-pattern="^flow-check (openspec-only predicate|delivery train):" plugins/openspec/hooks/flow-check.test.mjs`: 15 tests, 15 pass, 0 fail, 67.2s. No whole-suite or --own-files run.

Recorded decisions: ADR 0044 (decision 13) and ADR 0045 (decision 1) agree with the behaviour delivered; no open decision is presupposed.

Spec review — pass. Full coverage; no scope creep.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
