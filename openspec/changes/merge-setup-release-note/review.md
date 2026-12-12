# Review: merge-setup-release-note, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | fd358ce |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | fd358ce |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | fd358ce |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | fd358ce |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:3597-3601; openspec/changes/merge-setup-release-note/proposal.md (Decisions cited) — ADR 0034 (`docs/adr/0034-release-at-merge.md`) decision 1 places `assign-release` as the last step before `enable-auto-merge`, repeated after a base merge that moved the release; the setup row now gives it before the phases, verify and reviews (when the PR is already open), so the numbers can be first written on an unfinished branch, and the proposal cites decision 1 without that timing clause; the final pre-merge assignment (row N6) still holds. Fix: the owner acknowledges this earlier point as an amendment of decision 1 (a short unnumbered ADR or a note on ADR 0034) and the plan says so.
- test-coverage-reviewer — [important] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:590 — [5] The flow setup-row assign-release -> `release-merge.mjs --assign` -> workflow at HEAD is never exercised: T6 and real-run case 1 remove the workflow on the branch, so origin/main is an ancestor of HEAD and the step's merge can bring nothing (tasks.md risk row 3 calls that state a no-progress loop), and neither runs the command; failure: with a branch behind an origin/main that holds the workflow (the case the change is for), the collector or the release step could leave the workflow absent or the next answer on the setup row and no test or run goes red; write in: T6 of this file (node:test, fake gh): origin/main ahead of the branch with the workflow, PR BEHIND, run the step's command, assert the workflow is at HEAD and the next step is neither assign-release nor stop-merge-setup, plus the same as a real-run case

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: merge-setup-release-note, round 2

Path: agents · range `fd358cef43208f259078d53f5c1143aa355c18d0..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 8160cb6 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 8160cb6 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 8160cb6 |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | 8160cb6 |

Consensus: FAIL (round 2/2)

## Open findings
- test-coverage-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:3720 — [6] Nothing pins that the new assign-release line comes after the verify, review and fix-review rows (D-10): moved up to just after the `state.dirty` commit row, a noted change with the PR open at the local head and missing or stale evidence or reviews gets `assign-release` in place of `verify`, `review` or `fix-review`, and no test goes red by reading (T1 has items 1 to 4 met, T8 opens only a phase, ahead and uncommitted, T10 is held by `five.ahead` until the push); write in: T8 of deliver-check-merge-mode.test.mjs (node:test), with `over` add `withItem(2, 'open', { missing: ['code-quality-reviewer'] }, over)` expecting `review` and `withItem(4, 'open', { ids: ['AC-1'], missing: ['AC-1'] }, over)` expecting `verify`.

## Refuted by verification
None.

## Notes
None.

## Next
Consensus deadlock after round 2: the owner decides.

# Review: merge-setup-release-note, round 1

Path: agents · range `8160cb6f4acbcf00f5db84e84feb35bd8f4bedc7..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 8c8cab7 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 8c8cab7 |

Consensus: PASS (round 1/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- Third review of this change. The test commits after round 2 put the loop in a new cycle, so it numbers this run round 1; the owner's allowance of a third round is recorded in evidence.md, section Third review round.

## Next
Ready to ship.
