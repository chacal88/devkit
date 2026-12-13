<!-- devkit-stage review result=failed attempt=1 commit=05dd43faaa4de13db79f5096f1fa80c521587d40 -->
# Review: citation-scan-oversized-file, round 1

Path: agents · range `af08db81...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 05dd43f |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | 05dd43f |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:2990 — GIT_DIFF_OPTS overrides `-U1` (seen on git 2.50.1: `GIT_DIFF_OPTS=-u0` or `--unified=0` yields a `-U0` hunk), so a wrapped citation with one added line passes unread again, against the new 'counts when the branch adds at least one of its lines' and 'whatever git's diff settings say' - fix: spawn this diff with `env: { ...process.env, GIT_DIFF_OPTS: '' }` (an empty value restored `-U1` in the same probe) and add one test with the variable set
- test-coverage-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:3006 — [6] No test expects a citation from any hunk but a file's first: if hunksOf (or the flatMap) kept only the first hunk, an unlanded `ADR [other]` added further down an edited file would pass the step, the join and the checker (every positive case is a new or single-hunk file; the two-hunk tests expect no refusal; by reading, not run; the old addedLinesOf path had the same hole, so not blocking) - write in: release-note.test.mjs, `rewritten('a\nb\nc\nd\ne\nf\n', 'A\nb\nc\nd\ne\nAmends ADR [other].\n')` then `refusesOther`, fake git

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).
