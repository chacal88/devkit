Verdict: approved
Commit: d12eada4f26b289788539c045b63786fc473d639

## Spec review — train-head-ci-refused-value (round 1)

In-scope specs: openspec/changes/train-head-ci-refused-value/specs/delivery-train/spec.md (MODIFIED), openspec/specs/delivery-train/spec.md (canonical, requirement "CI asks for no simulated-head row and keeps it apart").

### Coverage
| Requirement / scenario | Status |
|---|---|
| CI asks for no simulated-head row and keeps it apart (refused value fails item 1, naming setting and value) | covered (trainHeadRefusal, passed to tasksItem as `refusal`, first reason; deliver-check.mjs) |
| The simulated head's row alone in CI | covered (unchanged path, ciTrainHeadApart) |
| The gate row and no simulated-head row in CI | covered (unchanged path) |
| A refused value in CI (quote, with or without added record, other rows met) | covered (T1; reason is the checker's own trainHeadProblemText) |
| A value holding a pipe in CI | covered (T1 pipe key) |
| A refused value with no train in CI | covered (T3, T4: train off and non-devkit script give null) |
| Settings declared only on the branch | covered (unchanged; refusal reads the checkout like the other settings) |
| No key, no train or no added record in CI (accepted value) | covered (T4: accepted value and no key give null) |
| Docs (docs/openspec-flow.md "simulated train head") | covered, pinned by T14 addition |

### Findings
- [nit] The refusal is added to item 1 only on the path that builds `reasons`. The early returns in tasksItem (tasks.md missing; a gate task with no command) report their own reason without the refusal. The delta says "every other row of item 1 met", so this is outside the scenarios; the check still fails in those cases. Note only.
- [nit] The canonical spec still holds the old requirement text. Expected until archive applies the delta.

No scope creep found: the diff touches only the refusal in CI, its test and the flow page sentence.

### Summary
- 2 findings (0 scope creep, 0 gaps), both nit
