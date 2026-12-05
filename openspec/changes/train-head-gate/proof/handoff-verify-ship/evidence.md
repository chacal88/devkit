<!-- devkit-stage evidence result=failed attempt=1 commit=911c55bf54bf532627119ef99ceccc7c6196febc -->
Commit: 911c55bf54bf532627119ef99ceccc7c6196febc

# Evidence

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| train head | `node pin.test.mjs` | fail: `pin.test.mjs` exited 1 on the simulated head (`head` 54373bf7907b0e2a09f7de735fe8ef900c87b8bd); it checks `docs/adr/foo.md`, which the train numbered to `docs/adr/0001-foo.md`; `proof/train-head.txt` is empty, `numbered` has 1 entry, `conflicts` is empty (base 8dc894d, branch 911c55b) |

`tasks.md` names no gate command, so the train head is the only gate row.

### Acceptance criteria

| AC | Criterion | Observation | Result |
|---|---|---|---|
| AC-1 | `shared.txt` holds the line `branch line scratch-red` | Read `shared.txt` at the verified commit: line 2 is `branch line scratch-red`. | pass |

## Defect

- What: the simulated train head fails. `node pin.test.mjs` exits 1 because `docs/adr/foo.md` is absent from the head. The train renumbered the ADR to `docs/adr/0001-foo.md`.
- Where: `pin.test.mjs` on the head the base `main` (8dc894d) and the branch (911c55b) produce together.
- Reproduce: `node /Users/kauesantos/Documents/devkit/.claude/worktrees/train-head-gate/plugins/openspec/hooks/train-head.mjs --output openspec/changes/scratch-red/proof/train-head.txt` exits 1 with `result: failed`.
- Proof file: `openspec/changes/scratch-red/proof/train-head.txt` (empty; the test prints nothing).

Outcome: defect-found
