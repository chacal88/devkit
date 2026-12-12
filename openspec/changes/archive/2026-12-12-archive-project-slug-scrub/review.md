# Review: archive-project-slug-scrub, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | bdc82e1 |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | bdc82e1 |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] plugins/openspec/hooks/check-home-path.test.mjs:301 — The declared variant 'right after a letter or a digit and a dash' is tested only for the letter (`devkit--home-`): mutating `(?<=[a-z0-9]-)` to `(?<=[a-z]-)` in scripts/check.py:46 still matches the refused test strings while `/var/tmp/claude-1000--home-<name>-repos` (the shape the archive actually holds) then passes the check; fix: add one refused test with a digit before the dash (e.g. `/var/tmp/claude-1000--home-${NAME}-x`), and update the test counts the plan and documents state.
- test-coverage-reviewer — [important] scripts/check.py:46 — [6] The digit half of the slug-inside-a-slug boundary `(?<=[a-z0-9]-)` has no test: narrowed to `[a-z]-`, all 18 new inputs keep their result, yet `-var-tmp-claude-1000--home-<name>-x` would pass the check (23 of the 432 pre-scrub slug lines are caught only through a digit) - write in: plugins/openspec/hooks/check-home-path.test.mjs, next to B-10, `assertRefusedLine` with a digit and a dash before `-home-${NAME}-x`

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: archive-project-slug-scrub, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | f3108c4 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | f3108c4 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
