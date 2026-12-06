Verdict: approved
Commit: 9753024b97754ea6f7bda44da9834dbd27b5dd65

## Spec review — adr-stale-number-lines

### Findings

Spec review — pass. Full coverage; no scope creep.

In-scope specs: openspec/specs/change-delivery/spec.md (ADR renumbering, release note, delivery numbering and citation requirements), openspec/specs/delivery-train/spec.md (A join numbers the release a boarded change's note states), openspec/specs/change-stages/spec.md (The numbering of a change's own records is no plan edit). These were read at the requirements that concern ADR numbering, found by search, not end to end. The change sets `skip_specs: true` and changes no behaviour; the search of those specs showed no requirement on the content of an ADR's `Number:` header item. The baseline for coverage is therefore the change's acceptance criteria in requirements.md.

### Coverage
| Requirement | Status |
|-------------|--------|
| AC-1 number-lines-state (0036, 0037, 0038, 0044, 0045) | covered |
| AC-2 one-item-0044 | covered |
| AC-3 no-other-line | covered |
| AC-4 check-passes | covered (per evidence.md and the caller's gate result; not re-run) |
| change-delivery: An unnumbered ADR is numbered at the delivery | not changed by this diff |
| delivery-train: A join numbers the release a boarded change's note states | not changed by this diff |
| change-stages: The numbering of a change's own records is no plan edit | not changed by this diff |

### Checks made
- `git diff origin/main...HEAD -- docs/adr` touches only `Number:` items in the five records; the replacement texts match requirements.md.
- The four cited commits are ancestors of origin/main (run in this review); their subjects, parents and dates match proof/number-commits.txt; `045d6a01` (record train 28) is the child of `435e69ed`; the 0041 to 0044 rename in `0f954e38` against its first parent was re-run.
- A grep of `Number:` lines under docs/adr/ shows no first line that still says `none`.
- ADR 0045 is in scope by the coordinator's decision recorded in requirements.md; the roadmap line still names four records, which proposal.md states as a non-goal.
- No suite file was run.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
