Verdict: approved
Commit: 4cde04e933ecfca84dfebb38ca670dc24351a8a4

## Coverage analysis — conductor-real-run-direct-train-merge (proof change)

### Findings
- [nit] proof/run/run-file-after-train-end.json:31-34 — AC-4 claim release is shown only after train-end (claim null); no file shows the claim non-null before, so a never-taken claim would look the same.
- [nit] proof/run/shas.txt:1-3 — AC-3 equality at the instant of the read rests on a hand-written file plus 30s polls; real guard is --match-head-commit (exit=0), which does make a mismatch fail the merge. Evidence already says so.
- [nit] proof/run/hook.jsonl — The hook log has no train-end line; AC-4 rests on the transcript call and output (train-session.txt:275-283). Accepted by AC wording (ledger or hook line) but the transcript is an extract.
- [praise] proof/run/train-session.txt:123-124, train-polls.txt:17, merge-commit-body.txt:3 — AC-1/AC-2 would go red: literal gh pr merge call has no --auto/--admin, autoMergeRequest null and CLEAN before, merge body carries the direct-merge sentence that auto-merge cannot produce.

In-scope surfaces: openspec change folder only (proof change, no tests added or changed; no plugins/scripts/docs diff).
Blocking gaps (8-10 without a plan): 0
Seams checked: merge-train direct branch -> caught by the literal gh pr merge call without --auto plus autoMergeRequest null at read (AC-1); merge body -> merge-commit-body.txt, sha equals mergeCommit.oid (AC-2); three SHAs -> shas.txt cross-checked against polls, train-pr.json and the call (AC-3); train-end merged -> transcript call and output, claim null in run file (AC-4); AC-5 -> run.md and proof files, no defect so no roadmap line; AC-6 -> empty diff over plugins/scripts/docs and a gate that selected no test (mutation runs: 0).

Overall the proof does not claim more than it shows: evidence.md states the 30s poll deviation, the unopened round 5 file and the missing hook train-end line. Proof files hold no home path (redacted as <home>); the GitHub login of the scratch repo is the owner's own, not another project.

### Well covered
- AC-1/AC-2: direct merge versus auto-merge is distinguishable in the proof (see F4).

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
