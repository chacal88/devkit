<!-- devkit-stage evidence result=failed attempt=1 commit=e7e2387e5ca0d659f37c39d9348d17f908426f9f -->
Commit: e7e2387e5ca0d659f37c39d9348d17f908426f9f

# Evidence

## Verification

### Gates

| Gate | Command | Result |
|------|---------|--------|
| train head | `node pin.test.mjs` | conflict: `shared.txt` (base ec82076, branch e7e2387) |

`tasks.md` names no gate task with a command, so there are no other gate rows. The train-head run's JSON is in `openspec/changes/scratch-conflict/proof/train-head.txt`.

### Acceptance criteria

| AC | Criterion | Observation | Result |
|----|-----------|-------------|--------|
| AC-1 | `shared.txt` holds the line `branch line scratch-conflict` | Read `shared.txt` at the branch head. Its lines are `first line` and `branch line scratch-conflict`. | pass |

### Defect

The simulated train head does not merge. Joining the branch onto base `main` (ec82076) conflicts on `shared.txt`, so the change cannot join the train as it stands. The train-head step returned `result: conflict` with exit 2 and no head.

To reproduce, run `node /Users/kauesantos/Documents/devkit/.claude/worktrees/train-head-gate/plugins/openspec/hooks/train-head.mjs --output openspec/changes/scratch-conflict/proof/train-head.txt` from the change's checkout. The change goes back to implementation to reconcile `shared.txt` with the base.
