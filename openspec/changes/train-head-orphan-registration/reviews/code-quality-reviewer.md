Verdict: approved
Commit: 9baacd12f1375c3b1aecfe0b6e85a239ba51aa8c

## Quality review — train-head-orphan-registration (round 1, at the merged head)

### Findings
- [praise] plugins/openspec/hooks/train-head.mjs:64-74 — `dropHead` computes the realpath before the removal and matches both forms, acts only after the folder is really gone, and never prunes; AC-3, AC-4 and AC-6 follow from the control flow.
- [praise] plugins/openspec/hooks/train-head.mjs:80-100 — `forgetOwnWorktree` deletes an administrative folder only if its `gitdir` resolves to `<wt>/.git` and the entry is a real directory directly under the resolved common `worktrees/`; AC-5 holds in the code.
- [praise] plugins/openspec/hooks/train-head.test.mjs:545-680 — H20-H25 cover both sides of each condition on real git, with a pre-assertion that makes a wrong git belief fail loudly.
- [nit] plugins/openspec/hooks/train-head.test.mjs:675 — H25 relies on `chmod 500` blocking deletion; run as root the `assert.throws` would fail. Skip when `process.getuid() === 0` if the suite ever runs as root.
- [nit] plugins/openspec/hooks/train-head.mjs:70 — `existsSync(wt)` after `rmSync(force)` is reachable only for a path that cannot be unlinked without throwing; harmless defensive line.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 3 praise
- Justification: the delta since the prior pass is the clean merge of origin/main (the other plugin files in `git diff 99b2a715 HEAD -- plugins` come from the base, not from this change) and commit 31105f9b, a one-line test-only fix: H25's regex now accepts `EACCES|EPERM|ENOTEMPTY`. The widening is justified (macOS reports ENOTEMPTY on the parent of a read-only subfolder), and the test's other assertions (folder still there, registration kept, `gitdir` present) still pin the behaviour, so it does not weaken the invariant. `dropHead` does not read the error code, so there is no product change. train-head.mjs is unchanged by the merge. I ran no tests; the proof files after the merge were not re-executed.
