<!-- devkit-stage evidence result=failed attempt=1 commit=90b538dcabfa8827a670b7c3276286b900881d20 -->
Commit: 90b538dcabfa8827a670b7c3276286b900881d20

# Evidence

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| train head | `node pin.test.mjs` | fail: exit 1; the simulated head renumbered `docs/adr/foo.md` to `docs/adr/0001-foo.md` and `pin.test.mjs` looks for `docs/adr/foo.md`, so it exits 1; the output names "records without an \"- Owner: <name>\" line: 0001-foo.md" (see `proof/train-head.txt`; head 089fa4a, numbered 1) (base 0445dc9, branch 90b538d) |

`tasks.md` names no gate task, so there are no other gate rows.

### Acceptance criteria

| AC | Criterion | Observed | Result |
|---|---|---|---|
| AC-1 | `shared.txt` holds the line `branch line scratch-red` | Read `shared.txt` at the verified commit: its second line is `branch line scratch-red`. | pass |

## Defect

The train head gate fails (`train-head` result `failed`, exit 1). On the base joined with the branch, the ADR `docs/adr/foo.md` is renumbered to `docs/adr/0001-foo.md`. `node pin.test.mjs` then exits 1 because `docs/adr/foo.md` no longer exists. The run's output names `0001-foo.md` as a record without an `- Owner: <name>` line. To reproduce, run `node /Users/kauesantos/Documents/devkit/.claude/worktrees/train-head-gate/plugins/openspec/hooks/train-head.mjs --output openspec/changes/scratch-red/proof/train-head.txt` from the change's checkout.
