<!-- devkit-stage evidence result=failed attempt=1 commit=eaea68370b2c93ea54b1fdbcdb74435834c23f34 -->
Commit: eaea68370b2c93ea54b1fdbcdb74435834c23f34

# Evidence: scratch-conflict

## Verification

### Gates

| Gate | Command | Result |
|------|---------|--------|
| train head | `node pin.test.mjs` | conflict: `shared.txt` (base a3abeda, branch eaea683) |

`tasks.md` names no gate command; the only gate is the simulated train head.

### Acceptance criteria

| AC | Criterion | Observation | Result |
|----|-----------|-------------|--------|
| AC-1 | `shared.txt` holds the line `branch line scratch-conflict` | Read `shared.txt` at the branch head: the second line is `branch line scratch-conflict`. | pass |

### Defect

The train head step exited 2 with result `conflict`. Joining the branch to the base `main` (a3abeda) conflicts on `shared.txt`, so the simulated head could not be built and `node pin.test.mjs` did not run on it. The JSON is in `proof/train-head.txt`: `head` null, `numbered` empty, `conflicts` = [`shared.txt`], `adrs` = [`docs/adr/foo.md`]. Reproduce by running `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/scratch-conflict/proof/train-head.txt` from the change checkout. Resolve it by rebasing the branch on `main` and reconciling `shared.txt`.
