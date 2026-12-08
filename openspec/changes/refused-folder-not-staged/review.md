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


# Review: refused-folder-not-staged, round 2

Path: agents · range `649da1587cf8b0a7005262d15b2792fa2200bd80..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | c5e9ff7 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | c5e9ff7 |
| adr-reviewer | approved | 0 | 0 | 0 | 0 | c5e9ff7 |
| spec-reviewer | approved | 0 | 0 | 1 | 1 | c5e9ff7 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
- spec-reviewer — [important] openspec/changes/refused-folder-not-staged/specs/commit-attribution/spec.md (requirement 'The guard refuses a commit that would take a refusal marker') — Partial: the amended requirement SHALL-covers a git add or commit pathspec naming a marker, the folder or .claude, and git commit -a on a tracked marker (code T7-T10, T12-T14), but the delta has no scenario for any of them, only the 7 index-based ones; add scenarios or the behaviour is specified by prose alone. · refuted: spec.md in the change delta has 15 `#### Scenario:` headings; lines 45, 49, 53, 57, 61, 65, 69 cover add/commit pathspec naming a marker, folder or .claude, and commit -a on a tracked marker / spec.md in the change delta has 15 `#### Scenario:` headings; lines 45, 49, 53, 57, 61, 65, 69 cover add/commit pathspec naming a marker, folder or .claude, and commit -a on a tracked marker / spec.md in the change delta has 15 `#### Scenario:` headings; lines 45, 49, 53, 57, 61, 65, 69 cover add/commit pathspec naming a marker, folder or .claude, and commit -a on a tracked marker (3 of 3)

## Notes
- Workflow not used: the turn was not typed by the owner; agents path.
- The spec-reviewer F2 (important) was refuted 3/3: the delta holds 15 scenarios covering each case it named.

## Next
Ready to ship.

