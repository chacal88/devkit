# Review: train-head-selection-nits, round 1

Path: agents · range `origin/main..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 4d9742f |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 4d9742f |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 4d9742f |
| test-coverage-reviewer | rejected | 0 | 1 | 2 | 1 | 4d9742f |

Consensus: FAIL (round 1/2)

## Open findings
- test-coverage-reviewer — [important] plugins/openspec/hooks/train-head.test.mjs:105-125 (H3) — [6] H3 compares only the built tree and the leftover worktrees, so a train-loop.mjs that inlines its own merge (or a second 'release-merge --merge' call) yields the same tree and no scratch and stays green; the invariant 'joins nowhere else' that the old text test pinned is no longer caught; the drop half is caught only through noScratch/registered leaks, not by dropHead being the one used. Write in: train-head.test.mjs H3, e.g. spy through the git-fake log or the env-injected spawn for how many release-merge/--merge calls the departure made, or accept and name the weakened invariant in the test comment.

## Refuted by verification
- test-coverage-reviewer — [important] plugins/openspec/hooks/train-loop.mjs:626 (pathsDetail -> joinPaths seam) — [5] AC-4 says pathsDetail and classifyJoin both call joinPaths, but only classifyJoin has a mixed/release-only conflict test (train-head-gate T15, 804-805) and the joinPaths unit test T-4; every departure test that reads a left entry's detail (delivery-train-depart.test.mjs:243,264; after-real-run:305) conflicts on product paths only, so pathsDetail reverting to raw out.conflicts (or to a release-only filter) leaves all of them green. Write in: delivery-train-depart.test.mjs next to :243, a departure whose conflicting join also conflicts on CHANGELOG.md and asserts detail names only the product path, plus a release-only case asserting the files are named. · refuted: mutating pathsDetail to raw out.conflicts makes delivery-train-depart.test.mjs:264 (AC-8 mixed conflict) fail: expected the product path only, got CHANGELOG.md too / with pathsDetail reverted in a scratch copy, delivery-train-depart.test.mjs AC-8 fails (mixed case covered at :284/:286) (2 of 3)

## Notes
- The test-coverage and spec reviewers' files were written with a Bash heredoc in the change folder after the Write tool refused it (the app's isolation to the launcher's worktree); the owner allowed this in his own message, and the guard accepted both files as written by the reviewer agents.
- F1 (important) is fixed in fda62cbc (H3 also compares each join's merge); round 2 re-checks it. F2 refuted by 2 of 3 verifiers.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: train-head-selection-nits, round 2

Path: agents · range `origin/main..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | a92f22f |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- The round 2 file was written with a Bash heredoc in the change folder after the Write tool refused it; the owner allowed this in his own message.

## Next
Ready to ship.

# Review: train-head-selection-nits, round 1

Path: agents · range `origin/main..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 27924ca |

Consensus: PASS (round 1/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- Re-review only because the code-quality verdict went stale after the test-only fix fda62cbc; no round is used. The file was written with a Bash heredoc in the change folder after Write refused it; the owner allowed this in his own message.

## Next
Ready to ship.
