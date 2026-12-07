Verdict: approved
Commit: 99b2a7155831cf331d5397d174f06b4a15236a06

## Coverage analysis — train-head-orphan-registration (round 1, read-only: no test run)

In-scope surfaces: plugins/openspec/hooks/train-head.mjs (dropHead, forgetOwnWorktree, keptNote, sweepHeads, runTrainHead finally); suite: plugins/openspec/hooks/train-head.test.mjs on real git
Blocking gaps (8-10 without a plan): 0
Seams checked: dropHead(failed remove) -> unregistered -> H20 (locked head, `registered(p)` excludes it); step finally callsite -> H21 (train_head locks its own worktree, `headWorktrees(p)` equals only the other run's); sweepHeads callsite -> H22 (dead run's locked head, sweep return and registration list); other run's live-owner registration kept / no prune -> H20, H21, H22 (a prune would drop `other`, whose folder is gone, so each goes red); gitdir naming another path -> H23; admin folder resolving outside the common dir -> H24 (dropHead and step, stderr line asserted); folder undeletable -> H25 (throws, registration and admin folder stay); never-registered path -> H20 tail (null, list unchanged). Mutation runs: 0.

### Findings
- [nit] untested branch: train-head.mjs dropHead `existsSync(wt)` -> "the folder of ... is still there" — rmSync throws first for a real undeletable folder (H25), so the line is near-unreachable; no test, no risk to the verdict.
- [nit] untested sweep note: `keptNote` in sweepHeads (train-head.mjs ~line 146) is never asserted; H22 covers only the success path and H24b asserts stderr only for the step. Dropping the note from the sweep goes green. Add a stderr assert to a sweepHeads case with an outside-resolving admin folder, if wanted · write in: train-head.test.mjs next to H22/H24.
- [nit] untested error branch: "cannot read the git common dir" (git rev-parse failing) has no case; low value.
- [nit] AC-4 (successful remove unchanged) is protected only by the existing happy-path H cases, not by an assertion that dropHead returns null on success; a regression that ran forgetOwnWorktree after a good remove would still be green (it is harmless, as the list check returns null).

### Well covered
- AC-1 — H20 and H21 (dropHead and the step's own finally, removal forced to fail by a lock).
- AC-2 — H22 (sweepHeads of a dead run's locked head).
- AC-3 — H20/H21/H22 keep a live owner's gone-folder registration, which any prune would remove.
- Scope guard (only the worktree's own admin folder) — H23 (gitdir pointing elsewhere is untouched) and H24 (symlink escaping the common dir is kept and reported).
- Failure path — H25 asserts the throw and that the registration and admin folder survive.
