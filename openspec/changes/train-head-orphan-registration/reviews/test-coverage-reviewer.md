Verdict: approved
Commit: 9baacd12f1375c3b1aecfe0b6e85a239ba51aa8c

## Coverage analysis — train-head-orphan-registration (round 1 at the merged head, read-only: no test run)

In-scope surfaces: plugins/openspec/hooks/train-head.mjs (dropHead, forgetOwnWorktree, keptNote, sweepHeads, runTrainHead finally); suite: plugins/openspec/hooks/train-head.test.mjs on real git
Blocking gaps (8-10 without a plan): 0
Seams checked: dropHead(failed remove) -> unregistered -> H20; step finally callsite -> H21; sweepHeads callsite -> H22; other run's live-owner registration kept and no prune -> H20, H21, H22 (a prune would drop `other`, whose folder is gone); gitdir naming another path -> H23; admin folder resolving outside the common dir -> H24 (dropHead and step, stderr line asserted); undeletable folder -> H25 (throws, registration and admin folder stay); never-registered path -> H20 tail. Mutation runs: 0.

Since the earlier read: origin/main merged cleanly (no product change in train-head.mjs from it) and H25 now accepts `/EACCES|EPERM|ENOTEMPTY/`. The widened regex is a legitimate platform variance (macOS reports ENOTEMPTY on the parent); the test still goes red if dropHead stops throwing, and the follow-on asserts (folder exists, registration kept, gitdir file kept) carry the contract.

### Findings
- [nit] untested branch: dropHead `existsSync(wt)` "the folder ... is still there" is near-unreachable, since rmSync throws first (H25).
- [nit] untested sweep note: `keptNote` in sweepHeads is never asserted; H22 covers only success and H24b asserts stderr only for the step. Add a stderr assert to a sweepHeads case with an outside-resolving admin folder · write in: train-head.test.mjs next to H22/H24.
- [nit] untested error branch: "cannot read the git common dir" has no case; low value.
- [nit] AC-4 (successful remove unchanged) is protected only by the existing happy-path H cases, not by an assertion that dropHead returns null on success.

### Well covered
- AC-1 — H20 and H21 (removal forced to fail by a lock, for dropHead and the step's finally).
- AC-2 — H22 (sweepHeads of a dead run's locked head).
- AC-3 — H20/H21/H22 keep a live owner's gone-folder registration, which any prune would remove.
- Scope guard (only the worktree's own admin folder) — H23 and H24.
- Failure path — H25 asserts the throw and that registration and admin folder survive.
