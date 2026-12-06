<!-- devkit-stage evidence result=passed attempt=1 commit=7f5f90ce997fa9df8f793491aa1224fad13d3d3b -->
Commit: 7f5f90ce997fa9df8f793491aa1224fad13d3d3b
# Evidence

### Gates

| Gate | Command | Result |
|---|---|---|
| check | `python3 scripts/check.py` | pass: all checks passed |
| validate | `openspec validate train-sim-worktrees --type change --strict` | pass: valid, skip_specs |
| own files, direct | `node scripts/test-suite.mjs --own-files --direct` | pass: selected no test file (2 own files); see `proof/own-files-direct.txt` |
| own files | `node scripts/test-suite.mjs --own-files` | pass: selected no test file (2 own files); see `proof/own-files.txt` |

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | the three worktrees are gone | `proof/worktrees.txt`: `ls` finds none, `git worktree list` lists none | pass |
| AC-2 | train-head.mjs removes its worktree and tests pin it | `proof/train-head-tests.txt`: suite: 1 files, 34 tests, 34 pass, 0 fail; removal tests H4 (passed), H5 (failed), H6 (conflict), H9 and H13 (interrupted), H10 (sweep) | pass |
| AC-3 | line ticked, check passes | `openspec/roadmaps/coordinator.md` line `[x]`; check.py passed | pass |
