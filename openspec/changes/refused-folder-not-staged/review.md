# Review: refused-folder-not-staged, round 1

Path: agents · range `a6beec3a..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 649da15 |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | 649da15 |
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 649da15 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 649da15 |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] plugins/openspec/hooks/guard.mjs:1085-1092 — Rule reads the index before the command runs, so `git add -f .claude/devkit-refused/<sha> && git commit`, `git commit -a` (tracked marker) and `git commit -- <marker>` pass; proposal claims every way of staging is covered and T1 only tests a chain whose marker was staged beforehand
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.test.mjs:T1 / guard.mjs stagedMarkerViolation — A chain that stages the marker and commits in one command (git add -f <marker> && git commit, git commit -a on a tracked marker, git commit -- <marker>) is read before the add runs; no test pins the intended outcome (allowed or refused), so a later change is undetected; the T1 chain case pre-stages the marker.

## Refuted by verification
None.

## Notes
- Workflow not used: the turn was not typed by the owner; agents path.

## Next
Fix the open findings, then run review-change again (round 2).

