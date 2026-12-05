<!-- devkit-stage evidence result=failed attempt=1 commit=2bfde0ea865474ed9bc20daab6f5bfe4800b9192 -->
Commit: 2bfde0ea865474ed9bc20daab6f5bfe4800b9192

# Evidence

## Verification

### Gates

`tasks.md` names no gate command. The train head step ran as the hand-off asked.

| Gate | Command | Result |
|------|---------|--------|
| train head | `node pin.test.mjs` | fail: `pin.test.mjs` exited 1 on the simulated head; it exits 0 only when `docs/adr/foo.md` exists, and the join numbered that ADR to `docs/adr/0001-foo.md`. Output file `proof/train-head.txt` is empty (base 642ff06, branch 2bfde0e) |

### Acceptance criteria

| AC | Criterion | Observed | Result |
|----|-----------|----------|--------|
| AC-1 | `shared.txt` holds the line `branch line scratch-red` | Read `shared.txt` at the verified commit. Line 2 is `branch line scratch-red`. | pass |

### Defect

- What: the simulated head (base `main` joined with the branch) fails `node pin.test.mjs`.
- Where: the train-head run's `head` is 420b8f26a72909b9fcdd1c97e0dae6c6d2940348. The base brings an ADR `docs/adr/foo.md`, and the join renumbered it to `docs/adr/0001-foo.md`. `pin.test.mjs` still looks for the unnumbered path.
- Reproduce: from the change's checkout, run `node /Users/kauesantos/Documents/devkit/.claude/worktrees/train-head-gate/plugins/openspec/hooks/train-head.mjs --output openspec/changes/scratch-red/proof/train-head.txt`. It exits 1 with `result: failed`.
