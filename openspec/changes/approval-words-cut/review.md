# Review: approval-words-cut, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 8a738f5 |
| test-coverage-reviewer | rejected | 0 | 2 | 2 | 0 | 8a738f5 |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] plugins/openspec/hooks/specs-strict.test.mjs:70 — A delta that RENAMEs a requirement and MODIFIEs it under the new name is skipped by `if (!target) continue`, so an over-long one passes this test and fails only after the archive (checked with openspec 2.0.0 in a scratch copy: `validate x --type change --strict` exit 0, `archive` applies it, `validate --specs --strict` exit 1 'Requirement text is very long'), which is the gap AC-5 closes. Fix: apply the delta's RENAMED FROM/TO pairs to the canonical copy before the MODIFIED blocks, with a renamed-and-over-limit test row.
- test-coverage-reviewer — [important] scripts/test-map.json:192 — [6] The new `openspec/changes/` key is the only wire that makes another change's own gate run the AC-5 check, and no test goes red if it is removed or points elsewhere (the picks in test-suite.test.mjs that hold openspec paths use fake maps, and the only proof is this change's gate log), so a later change with an over-limit MODIFIED requirement would pass `--own-files` and fail only at a whole-suite run; write in: plugins/openspec/hooks/test-suite.test.mjs, beside the test-map-hub-links real-map test, asserting that the repository's map selects specs-strict.test.mjs for `openspec/changes/x/specs/c/spec.md`.
- test-coverage-reviewer — [important] plugins/openspec/hooks/specs-strict.test.mjs:70 — [5] A delta with `## RENAMED Requirements` (Old to New) plus a 700-character `## MODIFIED` block under the new name is skipped by `if (!target) continue`, so T14 stays green while the archived spec breaks the limit; the change's own `openspec validate --strict` does not refuse it (scratch run: "Change 'x' is valid", exit 0), contrary to the helper's comment, and no fixture covers a rename or a missing name; write in: specs-strict.test.mjs, a fixture beside T10 (the helper must apply the FROM/TO rename first).

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: approval-words-cut, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | c94948a |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | c94948a |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
