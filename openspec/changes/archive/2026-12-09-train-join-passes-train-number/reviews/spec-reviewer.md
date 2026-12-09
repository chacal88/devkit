Verdict: approved
Commit: fd3c0e1eae9531362ecc8155945c372430d7fc43

## Spec review — train-join-passes-train-number

### Findings
- [praise] plugins/openspec/hooks/release-merge.mjs parseArgs — --train digit validation and the join-only refusal happen in parseArgs before any git work, matching the 'A number that is not digits' scenario.

In-scope specs: openspec/specs/delivery-train/spec.md (requirement 'A join that numbers an ADR states the number in the record's header', modified by the change delta openspec/changes/train-join-passes-train-number/specs/delivery-train/spec.md).

### Coverage
| Requirement | Status |
|---|---|
| A join that numbers an ADR states the number in the record's header (given number, given wins over branch, departure passes its number, simulated head gives none, non-digit and non-join refused, no env var read, release step unchanged) | covered |

Scenarios checked against code: given number on detached HEAD and departure (train-loop make passes n; joinHead adds --train), given wins over branch (given ?? branch), branch-only read kept, simulated head (train-head.mjs:233 passes none), usage error (parseArgs). Unchanged scenarios (one-line item, continuation lines, other forms, unnumbered records, release step) are not touched by the code diff. No scope creep found: the diff touches only release-merge.mjs, train-head.mjs, train-loop.mjs, their tests and docs/openspec-flow.md. No ADR conflict noted.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 1 praise; open: none; fixed: none; refuted: none
