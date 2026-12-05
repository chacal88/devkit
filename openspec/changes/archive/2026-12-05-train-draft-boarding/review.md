# Review: train-draft-boarding, round 1

Path: agents · range `ed2bbf2abb3f9bedb2d113ea62525e87407c854b...5f01df1dc2764762bbc2663ec0712fd2758c7c1c` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 5f01df1 |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | 5f01df1 |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:3296 (tests: plugins/openspec/hooks/delivery-train-archives.test.mjs:198-214) — AC-3 and the spec say a draft changes no step for a change or an archive that boards no train (conducted run, every file under openspec/), but only the archive variant is tested (T11, pure archive state): collectState's prFacts still carries isDraft: true on an openspecOnly change, so only the `train &&` guard of row T8a protects it, and dropping that guard (`if (state.pr.isDraft)`) would give such a change draft-pr with no test setting isDraft on that case - fix: add the change variant (openspecOnly change, no train fact, isDraft true gets the same step as isDraft false, enable-auto-merge), preferably through collectState in a conducted run.
- test-coverage-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:3296 — [5] AC-3, change side of 'a pull request that boards no train': in a conducted run a draft change whose files are all under openspec/ has state.pr.isDraft true and no state.train, so only the `train &&` guard of T8a keeps it from draft-pr; with that guard removed (mutated in a scratch copy) delivery-train-boarding, -next and -archives stay green (168/168), so such a change would end waiting-draft instead of keeping its step (enable-auto-merge in trunk-auto) and no test goes red; T5 cannot see it (no train key, so isDraft is never set) and T11 covers only the archive row - write in: plugins/openspec/hooks/delivery-train-next.test.mjs, beside 'train AC-22 openspec-only: a change pull request of openspec/ files only is not boarded either' (conduct(p), p.sim.setPr(number, { isDraft: true }), assert p.next('docs') deep-equals the non-draft step and is not draft-pr)

## Refuted by verification
None.

## Notes
- Round 1 FAIL is one gap named by both reviewers: no test sets isDraft on an openspec/-only change of a conducted run.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: train-draft-boarding, round 2

Path: agents · range `ed2bbf2abb3f9bedb2d113ea62525e87407c854b...33d84ed465a11c54537f54638efdc469fbd7cdff` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 33d84ed |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 33d84ed |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- The round 1 gap is fixed by a test-only commit (ae8b6f76).

## Next
Ready to ship.
