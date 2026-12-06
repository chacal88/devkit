Verdict: approved
Commit: c17d853fbb86d0f8132c287169181a81e148e195

## Coverage analysis — merge-check-record-per-clone, round 1

In-scope surfaces: plugins/openspec/hooks (change-loop.mjs, deliver-check.mjs), tests in change-loop-post-merge.test.mjs
Blocking gaps (8-10 without a plan): 0
Seams checked (by reading; no suite run, results are in evidence.md; mutation runs: 0):
- nextAction -> mergeCheckRecordOf (folder record read from the HEAD blob, merge equality) -> caught by "next skips the check for a committed folder record..." (no record, a per-clone green and a committed record each asserted) and by "mergeCheckRecordOf reads green only from the folder record committed at HEAD..." (worktree-only record, another merge, empty, truncated, other change).
- mergeCheck -> commitMergeCheck (named-path add and commit, other staged and modified files untouched) -> caught by "a green check commits merge-check.json alone..." (HEAD^ is the old head, diff --name-only is exactly the path, `status --porcelain` unchanged, exact record keys).
- commitMergeCheck refusal -> cannot-run, per-clone record cannot-run, blocked/merge-check-failed naming git -> caught by "a record git refuses to commit..." (merge in progress).
- Second clone at the same head and at a new merge of the base (the request's literal test) -> caught by "a second clone of the pushed branch..." (real clone, push, record read from the origin blob, same head not asked, new merge asked with the new merge sha).
- deliver-check reviewRecord (merge-check.json) -> caught by "a commit of the merge-check record alone leaves the evidence and every verdict current..." (the rejected verdict and the approved-with-finding verdict would go stale if reviewRecord lost the path; a plan-file commit is the control).

AC map: AC-1 "a green check commits merge-check.json alone" and the push test. AC-2 "a second clone..." and "next skips...". AC-3 the parseMergeCheck damaged table (empty, truncated, not JSON, array, version, other change, short and non-hex sha, red, cannot-run, unknown result) plus the committed-damaged loop of mergeCheckRecordOf. AC-4 the staleness test. AC-5 "next skips..." (per-clone green asked again) and "a per-clone green is never green". AC-6 "a red check, a check that cannot run and a branch with no merge commit nothing" (count of reds kept) plus the existing red, ceiling and cannot-run tests of post-merge-validate 2.

### Findings
- [nit] [4] a second run of `merge-check` on a merge whose record is already committed — `commitMergeCheck` keeps the record (`kept.merge === merge`), `git add` is a no-op and `git commit -- <path>` has nothing to commit; if git exits non-zero this reads as a refused commit and a green check becomes `cannot-run`. No test runs the command twice on one merge with a committed record. Reachable only by a manual re-run (`next` skips the step). The "kept" branch is exercised only for the uncommitted leftover after a refused commit. Pin the intended outcome (green with no new commit, or cannot-run) · write in: plugins/openspec/hooks/change-loop-post-merge.test.mjs, beside the "commits merge-check.json alone" test, with pmvRepo/pmvMerge/pmvCheck called twice.
- [nit] implementation-coupled: the refusal tests assert `/partial commit/`, git's own wording; a git upgrade that rewords it turns them red with no behavior change. The structural asserts (result, HEAD unchanged, blocked/merge-check-failed) already protect the contract.

### Well covered
- Green record committed alone with unrelated staged and modified files preserved, by name, with the exact key set.
- A record only in the working tree, a per-clone green, a record of another merge or of another change, and a damaged record all read as no record.
- Second clone from a real push: same head not asked, new base merge asked; per-clone red and cannot-run still reach the loop and the count of reds stays.
- The record commit stales no evidence or verdict, with a plan-file commit as the control.
