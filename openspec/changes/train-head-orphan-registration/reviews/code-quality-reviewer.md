Verdict: approved
Commit: 99b2a7155831cf331d5397d174f06b4a15236a06

## Quality review — train-head-orphan-registration (round 1)

### Findings
- [praise] plugins/openspec/hooks/train-head.mjs:64-74 — `dropHead` computes the realpath before the removal and matches both forms (O-1), acts only after the folder is really gone, and never prunes; AC-3, AC-4 and AC-6 follow from the control flow.
- [praise] plugins/openspec/hooks/train-head.mjs:80-100 — `forgetOwnWorktree` deletes an administrative folder only if its `gitdir` resolves to `<wt>/.git` and the entry is a real directory directly under the resolved common `worktrees/` (the symlink-escape case is reported, not followed): AC-5 holds in the code.
- [praise] plugins/openspec/hooks/train-head.test.mjs:545-680 — H20-H25 cover both sides of each condition (deleting, foreign gitdir, outside link, undeletable folder, live-owner registration kept) on real git, with a pre-assertion that makes a wrong git belief fail loudly.
- [nit] plugins/openspec/hooks/train-head.test.mjs:660 — H25 relies on `chmod 500` blocking deletion; run as root the `assert.throws` would fail. Skip when `process.getuid() === 0` if the suite ever runs as root.
- [nit] plugins/openspec/hooks/train-head.mjs:70 — `existsSync(wt)` after `rmSync(force)` is reachable only for a path that cannot be unlinked without throwing; harmless defensive line.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 3 praise
- Justification: read the full diff of train-head.mjs and train-head.test.mjs, the callers (`runTrainHead` finally, `sweepHeads`, train-loop `removeWorktree = dropHead`, which ignores the new return value, so no contract break), and plan O-1..O-3 against the code: all three match. AC-1..AC-6 each map to a named test (H20-H25); evidence rows cite real-git.txt (suite: 2 files, 124 pass, 0 fail) plus a hand demonstration of lock plus deleted folder. No new output field or message key, no scope outside train-head. I ran no tests, as instructed; the proof files were read, not re-executed.
