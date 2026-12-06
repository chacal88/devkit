Verdict: approved
Commit: 9c9537aee24940e67b142b1405ed898071bef72a

## Coverage analysis — train-sim-worktrees (docs only, ticks one roadmap line)

In-scope surfaces: plugins/openspec/hooks/train-head.mjs claim, read against plugins/openspec/hooks/train-head.test.mjs
Blocking gaps (8-10 without a plan): 0
Seams checked: the `finally` in `train-head.mjs` (`dropHead`, `worktree prune`, `rmSync(scratch)`, lines 216-219) -> caught by `nothingLeft(p)` (empty scratch folder and no registered `devkit-train-head-` worktree) in H4, H5 and H6; by `nothingLeft` plus `removed: true` in H9, for SIGTERM, SIGINT and SIGHUP; by `existsSync(out.worktree) === false` plus `headWorktrees(p) == []` in H13. Dead-run sweep (`sweepHeads`) -> caught by H10, which asserts the dead owner's folder is gone and deregistered and that five other worktrees stay (mutation runs: 0, no test run per the brief)

### Findings
- [nit] AC-1 proof is a negative `ls` and `git worktree list` run in one checkout, and `proof/worktrees.txt` shows no timestamp or host. The three paths are `/var/tmp` paths on avel and the file doesn't say which machine it ran on. If the run was not on avel, "gone" is unproven there. Say the host in `evidence.md`.
- [nit] The evidence row for AC-2 names H4/H5/H6/H9/H13/H10 as removal tests. Verified, each asserts removal. H5 (failed) and H6 (conflict) assert removal only through `nothingLeft`, which is a real assertion on the folder and on the registry, so it would go red if the cleanup broke. H4 also asserts `existsSync(worktree) === false` directly.
- [nit] The "errored before the command" path (join/fetch error, H11) goes through the same `finally`. I did not confirm that every H11 case calls `nothingLeft`. The claim's "passed or failed" does not need it.

### Well covered
- Worktree removed on pass: H4 (`removed: true`, `existsSync(worktree) === false`, `nothingLeft`).
- Removed on command failure: H5 (exit 1, `nothingLeft`).
- Removed on conflict, with no run: H6 (the marker file is absent, `nothingLeft`).
- Removed on interruption, with the process group killed: H9 (three signals, `alive(pid)` checked) and H13 (signal before spawn, command never runs).
- Leftover from a dead run is swept, and live, unowned and foreign worktrees are kept: H10, which also covers the sweep inside a real step run.
- `proof/train-head-tests.txt` shows 34 of 34 passing, from the real runner.
