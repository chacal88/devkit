<!-- devkit-stage evidence result=passed attempt=1 commit=fcf7d82f9fc57d2177692ab4ed2bcf555bde768e -->
Commit: fcf7d82f9fc57d2177692ab4ed2bcf555bde768e

# Evidence

## Verification

### Gates

`tasks.md` names no gate command (its only task is 1.1, appending the line), so there is no gate row to run.

| Gate | Command | Result |
|------|---------|--------|
| (none) | (none named by tasks.md) | no gate task |

### Acceptance criteria

| AC | Criterion | Observed | Result |
|----|-----------|----------|--------|
| AC-1 | `shared.txt` holds the line `branch line scratch-no-adr` | Read `shared.txt` at this commit. Line 2 is `branch line scratch-no-adr`, and line 1 is `first line`. | pass |
