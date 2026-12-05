<!-- devkit-stage evidence result=failed attempt=1 commit=8fd9c12d1b50208b0d46447b8e59670afd53dd36 -->
Commit: 8fd9c12d1b50208b0d46447b8e59670afd53dd36

# Evidence: scratch-red

## Verification

### Gates

`tasks.md` names no gate command. The simulated head of the train is the only gate.

| Gate | Command | Result |
|---|---|---|
| train head | `node pin.test.mjs` | fail: `node pin.test.mjs` exited 1 on the simulated head (`proof/train-head.txt`; head 14cf8d2, `docs/adr/foo.md` numbered to `docs/adr/0001-foo.md`, no conflicts). `pin.test.mjs` expects `docs/adr/foo.md` and it no longer exists after numbering. (base 6557e5a, branch 8fd9c12) |

### Acceptance criteria

| AC | Criterion | Observed | Result |
|---|---|---|---|
| AC-1 | `shared.txt` holds the line `branch line scratch-red` | Read `shared.txt` at 8fd9c12: line 2 is `branch line scratch-red`. | pass |

## Defect

- What: the train head gate fails. `node pin.test.mjs` exits 1 on the base joined with the branch.
- Where: `pin.test.mjs` checks `existsSync('docs/adr/foo.md')`. The train head run numbers the ADR `docs/adr/foo.md` to `docs/adr/0001-foo.md`, so the check no longer finds it.
- Reproduce: run `node /Users/kauesantos/Documents/devkit/.claude/worktrees/train-head-gate/plugins/openspec/hooks/train-head.mjs --output openspec/changes/scratch-red/proof/train-head.txt` from the change's checkout. It prints `"result": "failed"` and exits 1.
