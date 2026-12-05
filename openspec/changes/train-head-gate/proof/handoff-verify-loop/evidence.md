<!-- devkit-stage evidence result=failed attempt=1 commit=8ef34901195fce5af7861428bbf05d85ca715606 -->
Commit: 8ef34901195fce5af7861428bbf05d85ca715606

# Evidence

## Verification

### Gates

| Gate | Command | Result |
|------|---------|--------|
| train head | `node pin.test.mjs` | conflict: `shared.txt` (base a8c5075, branch 8ef3490) |

`tasks.md` names no gate command, so the train head is the only gate row.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|----|-----------|-------|--------|
| AC-1 | `shared.txt` holds the line `branch line scratch-conflict` | Read `shared.txt` at the verified commit: it holds `first line` and `branch line scratch-conflict`. | pass |

## Defect

The train head step answered `conflict` (exit 2). Joining the branch to base `main` conflicts on `shared.txt`. The JSON listed `docs/adr/foo.md` under `adrs`, an empty `numbered`, `head` null and `exit` null. The tests never ran. The step's output file is `proof/train-head.txt`.

To reproduce, run `node /Users/kauesantos/Documents/devkit/.claude/worktrees/train-head-gate/plugins/openspec/hooks/train-head.mjs --output openspec/changes/scratch-conflict/proof/train-head.txt` from the change's checkout. The change goes back to implementation to resolve the conflict with `main` in `shared.txt`.
