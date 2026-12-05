<!-- devkit-stage evidence result=failed attempt=1 commit=2c03a57d0ca76a52ce2f3def8cc55afeb24e9747 -->
Commit: 2c03a57d0ca76a52ce2f3def8cc55afeb24e9747

# Evidence

## Verification

### Gates

| Gate | Command | Result |
|------|---------|--------|

`tasks.md` names no gate task, so there is no gate row.

### Acceptance criteria

| AC | Criterion | Observed | Result |
|----|-----------|----------|--------|
| AC-1 | `shared.txt` holds the line `branch line scratch-fetch` | Read `shared.txt`. It has two lines, `first line` and `branch line scratch-fetch`. An exact whole-line match count is 1. | pass |

### Defect

The simulated train head step did not complete, so the table has no `train head` row.

- Command: `node /Users/kauesantos/Documents/devkit/.claude/worktrees/train-head-gate/plugins/openspec/hooks/train-head.mjs --output openspec/changes/scratch-fetch/proof/train-head.txt`, run from the change's checkout.
- Result: `error`, exit 3.
- Error: `git fetch origin main failed: fatal: '/private/tmp/thg-v-fetch/missing.git' does not appear to be a git repository`.
- Cause: the `origin` remote points to a repository that doesn't exist, so the step can't fetch the base.
- Reproduce: run the command above in `/private/tmp/thg-v-fetch/scratch-fetch`.
- The step's answer changes no criterion row. A `not-needed`-style disagreement or an error is never a pass, so the change goes back.
