<!-- devkit-stage evidence result=passed attempt=1 commit=5c807fbcf4ea6ab2cf06c2aee02518e97c51351e -->
Commit: 5c807fbcf4ea6ab2cf06c2aee02518e97c51351e

# Evidence: item-k

## Verification

### Gates

| Gate | Command | Result |
|------|---------|--------|
| 1 | `sh scripts/gate-k.sh` | pass: exit 0, run through roadmap-loop test-run --kind gate |

The train command (`sh scripts/suite.sh`) is not a part of this gate, so it was not substituted for the row above.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|----|-----------|-------|--------|
| AC-1 | `docs/k.txt` holds exactly `item k` and one newline; gate exits 0 | `sh scripts/gate-k.sh` exited 0; `printf 'item k\n' \| cmp - docs/k.txt` exited 0 with no output | pass |
| AC-2 | Only `docs/k.txt` changed outside `openspec/` | `git status --porcelain --untracked-files=all -- . ':!openspec' ':!docs/k.txt'` printed nothing; `git diff --name-only origin/main...HEAD` lists `docs/k.txt` and four files under `openspec/changes/item-k/` only | pass |
| AC-3 | One phase, one gate | `grep -c '^## [0-9]' tasks.md` printed `1`; `grep -c 'sh scripts/gate-k.sh' tasks.md` printed `3` (at least 1) | pass |
