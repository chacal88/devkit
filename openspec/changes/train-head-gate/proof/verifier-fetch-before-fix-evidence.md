<!-- devkit-stage evidence result=failed attempt=1 commit=b8b286392f43796ee6b73c360969662cde710852 -->
Commit: b8b286392f43796ee6b73c360969662cde710852

# Evidence: scratch-fetch

## Verification

### Gates

`tasks.md` names no gate command, so there are no gate rows. The hand-off asked for the simulated train head, which is recorded below.

| Gate | Command | Result |
|------|---------|--------|
| train head | `node pin.test.mjs` | no row: the train-head step answered `error` (exit 3): `git fetch origin main failed: fatal: '/private/tmp/thg-v-fetch/missing.git' does not appear to be a git repository` |

### Acceptance criteria

| AC | Criterion | Proof | Result |
|----|-----------|-------|--------|
| AC-1 | `shared.txt` holds the line `branch line scratch-fetch` | Searched `shared.txt` with grep; the line is present at line 2. | pass |

### Defect

- What: the train-head step ended with `result: error`, exit 3. It could not simulate the train head.
- Where: the command `node /Users/kauesantos/Documents/devkit/.claude/worktrees/train-head-gate/plugins/openspec/hooks/train-head.mjs --output openspec/changes/scratch-fetch/proof/train-head.txt`, run from the change's checkout.
- Why: its `git fetch origin main` failed because the `origin` remote points to `/private/tmp/thg-v-fetch/missing.git`, which is not a git repository.
- Reproduce: run the command above in `/private/tmp/thg-v-fetch/scratch-fetch`.
- No `proof/train-head.txt` was produced. I did not fetch or change the remote, as instructed.

Outcome: defect-found
