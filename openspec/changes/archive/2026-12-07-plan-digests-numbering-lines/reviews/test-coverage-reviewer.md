Verdict: approved
Commit: d36fc6479393e83b921e6fed79ba0b4bba53e319

## Coverage analysis — plan-digests-numbering-lines (origin/main...HEAD, plugins and scripts)

In-scope surfaces: plugins/openspec/hooks (deliver-check.mjs, release-note.test.mjs).
Blocking gaps (8-10 without a plan): 0
Seams checked: approvalState(byPlan) -> coveredPlan (R1; red on the base, proof/red-1.txt shows 3 fail, green-1.txt 347 of 347), approvalState -> coveredReadiness / readinessHashOf (R2), planRevision -> coveredPlan (R1), planRevisedSince -> committedAt + planDigestAt(since) (R3), digestPlan baseline branch with numberingOnly (R5, R6, R7 reject extra edits in the three readers), committedAt null paths (F1 no commit, F3 dirty approval.md), planBaseline null paths (F2 no record numbered, F4 git error) (mutation runs: 0; no suite run, per the caller).

### Findings
- [nit] [3] plugins/openspec/hooks/release-note.test.mjs:617-640 (R1) — digestPlan reads tasks.md through uncheckedTasks on both sides before numberingOnly, but no test ticks a checkbox in tasks.md beside a numbering. Dropping `prepared` for the baseline side would only turn a ticked plan with a numbering into "changed". Write in: the same file, one more case of readNumbered with a tick in tasks.md, expecting ok.
- [nit] [3] plugins/openspec/hooks/release-note.test.mjs:664-670 (R5) — the readiness half asserts only `ok` false, not `recorded !== readiness`; it still goes red if coveredReadiness accepted a reworded line, so it is a weak assert, not a gap.
- [nit] [2] plugins/openspec/hooks/release-note.test.mjs:707-714 (F4) — a folder copied without .git proves "no throw, today's answers" only on real git (realGit(t) is called, good); on the fake git the answer may differ, as D-7 notes.

### Well covered
- The one-sided mask (a plan that quoted its number) goes red on the base and green after, in all three readers (R1, R2, R3); the red run is shown.
- AC-3 is pinned from three sides: a real edit on the rewritten line (R5), an edit in another file beside a numbering-only file (R6, which kills a per-file-only acceptance) and an added line (R7).
- Each fallback condition D-5 adds has its own test: no base commit (F1), no record numbered (F2, the hand-quoted number is an edit), uncommitted approval.md (F3), git error (F4).
- R4 guards the writers' own re-record: both readings current, uncommitted and committed.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit); no gap that leaves a seam uncaught.
