<!-- devkit-stage tasks result=passed attempt=1 commit=924928ac10b15fa63fb6ec8a8986ee8d244d28b5 -->
# Tasks

Docs only: no product code, no test, no spec, no release note. Plan approval is delegated by the owner through the coordinator (2026-12-06). Run tests through `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 <file>`, only while `/var/tmp/devkit-suite/whole-suite.lock` does not exist and the load is under 8.

| Id | Tasks |
|---|---|
| AC-1 | 1.1 |
| AC-2 | 1.2 |
| AC-3 | 1.3, 1.4 |

## 1. Close the line

- [ ] 1.1 Save `ls -d /var/tmp/devkit-hc-train*` and `git worktree list` under `proof/worktrees.txt` (AC-1)
- [ ] 1.2 Run `plugins/openspec/hooks/train-head.test.mjs` through `scripts/test-suite.mjs` and save the output, with the names of the removal tests, under `proof/train-head-tests.txt` (AC-2)
- [ ] 1.3 Tick `train-sim-worktrees` `[x]` in `openspec/roadmaps/coordinator.md` (AC-3)
- [ ] 1.4 Run `python3 scripts/check.py` and `node scripts/test-suite.mjs --own-files --direct`, and record both in `evidence.md` (AC-3)
