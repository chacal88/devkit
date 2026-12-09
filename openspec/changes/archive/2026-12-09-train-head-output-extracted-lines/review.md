
# Review: train-head-output-extracted-lines, round 1

Path: agents · range `origin/main..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 9416a1d |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 9416a1d |
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 9416a1d |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 9416a1d |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] plugins/openspec/skills/ship-change/SKILL.md:102 — fix-train-head tells the implementer the step's output is in proof/train-head.txt and to read it to tell a join failure from a base-brought failure; the file now holds only selected/pass/suite:/FAIL/LEFT lines, so assertion detail is gone (for a non-test-suite train_head command the file holds only the result fields). The brief is not updated and is outside the declared scope.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: train-head-output-extracted-lines, round 2

Path: agents · range `origin/main..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 522dc79 |
| spec-reviewer | rejected | 0 | 1 | 1 | 0 | 522dc79 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 522dc79 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 522dc79 |

Consensus: FAIL (round 2/2)

## Open findings
- spec-reviewer — [important] plugins/openspec/hooks/train-head.mjs KEPT_LINE vs specs/delivery-train/spec.md requirement 'The step's output file holds the run's summary lines and its result' — Round 2 changed KEPT_LINE to a word-boundary match (passport, selectedX, FAILED, LEFTOVER no longer kept) but the spec and requirements.md say lines that 'start' with selected/pass/suite:/FAIL/LEFT; the narrowing is resolved silently in code and design D-1, not in the spec delta. Extend the spec (requirement text and a scenario) or revert.

## Refuted by verification
None.

## Notes
None.

## Next
Consensus deadlock after round 2: the owner decides.

# Review: train-head-output-extracted-lines, round 1

Path: agents · range `origin/main..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 8240912 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 8240912 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 8240912 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 8240912 |

Consensus: PASS (round 1/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
