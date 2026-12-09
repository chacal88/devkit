Verdict: approved
Commit: ad564cb3e58744dfbd2e39ae990eaaf901230faa

## Spec review — join-number-item-nits

### Findings
- [nit] openspec/specs/delivery-train/spec.md, requirement 'A record that holds the join's item is given back before it is numbered again' — The requirement says 'the item the join wrote' without saying it must name the joined change; the proposal reads it as 'for the joined change' (N1 pins that). Reading is reasonable and no delta is asked (skip_specs), but the spec is silent on the other-change case.

In-scope specs: openspec/specs/delivery-train/spec.md, openspec/specs/reviews-check/spec.md.

### Coverage
| Requirement | Status |
|---|---|
| delivery-train: A record that holds the join's item is given back before it is numbered again | covered (N1 test only; release-merge.mjs unedited) |
| reviews-check: The train's own-commit rule accepts the Number item the join wrote | covered (null check refuses a train-suffixed item over a record with no number; matches 'no suffix or (train <n>) of this train') |

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
