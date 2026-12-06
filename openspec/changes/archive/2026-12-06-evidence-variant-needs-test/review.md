<!-- devkit-stage review result=passed attempt=2 commit=0e6cbe0ab89f93a1f318d6582d0995469674bbe5 -->
# Review: evidence-variant-needs-test, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 0a58829 |
| spec-reviewer | rejected | 0 | 2 | 2 | 0 | 0a58829 |
| code-quality-reviewer | rejected | 0 | 2 | 2 | 0 | 0a58829 |
| test-coverage-reviewer | rejected | 0 | 2 | 2 | 0 | 0a58829 |

Consensus: FAIL (round 1/2)

## Open findings
- spec-reviewer — [important] plugins/core/agents/change-planner.md:37 — Partial coverage: requirement "The plan names a proof for each variant a criterion names", scenario "One test for two variants" (THEN that test's row says it asserts each of them): the agent text only conditions sharing ("one test serves several variants only when it asserts each") and never tells the planner to say so in the row; the two generated copies carry the same gap, and real run pd gave each variant its own test, so the case was not exercised.
- spec-reviewer — [important] plugins/core/agents/pr-verifier.md:47 and :65 — Partial coverage: scenario "One variant tested, the other left to reading" (the row ends with `fail:` naming the unproven variant) and AC-3: the text says "the proof reads `fail: <variant>: proven only by reading`" and the row bullet only asks the last cell to hold the worst result (`fail`, ...), so a last cell of bare `fail` with the variant named only in the proof cell complies; state that the last cell reads `fail: <variant>: ...` (run va happened to write it that way).
- code-quality-reviewer — [important] plugins/openspec/hooks/deliver-check-records.test.mjs:692 — T3 pins the `fail:` and `no proof:` output strings but not the conditions that choose between them: in a `git archive HEAD` scratch copy, replacing `A variant left to reading that the environment could have proven (a test or a run could exercise it here) is a defect:` with `A variant is a defect:` and `A variant the environment cannot produce reads` with `Any variant reads` in all three pr-verifier copies left T1 to T3 green (3 pass, 0 fail), so the core of AC-3 can be lost without AC-5's tests failing; fix: add both condition sentences to T3's `parts`.
- code-quality-reviewer — [important] openspec/changes/evidence-variant-needs-test/specs/stage-deliverables/spec.md:35 — Declared scenarios have no real run, only text pins: `A failed and an unproducible variant together` (the fail-over-no-proof precedence; va, vb and vc each hold at most one non-pass variant), `A criterion about a file's text` and `One test for two variants` (pd gave each variant its own test), while CLAUDE.md asks the real-run proof of an agent-text change to cover every case the plan declares; fix: add the runs (a three-variant verifier fixture covers the precedence) and record them under proof/ and in evidence.md.
- test-coverage-reviewer — [important] plugins/openspec/hooks/deliver-check-records.test.mjs:694 — [6] The condition that separates `fail` from `no proof` is not pinned: T3's parts start at "the proof reads `fail:..." and at "reads `no proof:...", so deleting "that the environment could have proven (a test or a run could exercise it here)" from V-1 in the three pr-verifier copies, or rewriting the subject "A variant the environment cannot produce", leaves T1-T3 green while the verifier's rule is inverted or lost (evidence.md's AC-3 row rests the `fail` condition on a one-off command, not on T3) - write in: the same T3, extending the two `parts` strings to include each condition's subject, for all three copies
- test-coverage-reviewer — [important] openspec/changes/evidence-variant-needs-test/specs/stage-deliverables/spec.md:35 — [5] The scenario "A failed and an unproducible variant together" has no real run: va combines fail with pass and vc combines no proof with pass, so the only new precedence (`fail` over `no proof`) is held by a text pin alone, and a verifier writing `no proof:` for such a row (which deliver-check reads as `blocked` for the owner to weigh instead of a defect to fix) would be seen by nothing; CLAUDE.md asks the real-run proof to cover every declared case, though owner answer 7 listed four runs - write in: a fifth H-6 case (three variants: one tested, one testable but untested, one needing a real deploy), saved under proof/ and recorded in evidence.md

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: evidence-variant-needs-test, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 0e6cbe0 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 0e6cbe0 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 0e6cbe0 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 0e6cbe0 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
