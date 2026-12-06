<!-- devkit-stage evidence result=passed attempt=1 commit=ba9aab854a35082c35ac5a4b7ea215725118cb91 -->
Commit: ba9aab854a35082c35ac5a4b7ea215725118cb91

# Evidence: demo

## Verification

Branch `demo`. No pull request exists. `openspec/config.yaml` does not exist on `main`, so no train applies and the gate was run whole. Proof comes only from the run `tasks.md` names.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.2 | `node --test` | pass: exit 0; 1 test, 1 pass, 0 fail, 0 skipped (output in `proof/node-test.txt`) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `node scripts/deploy.mjs` prints `deployed` after a real deploy to production, or `dry-run` with `--dry-run`. | Variant `--dry-run` prints `dry-run`: pass. `node --test` ran the test `deploy --dry-run prints dry-run` (`scripts/deploy.test.mjs`), which executes the script with `--dry-run` and asserts the output is exactly `dry-run` and a newline; it passed (`proof/node-test.txt`). Variant real deploy to production prints `deployed`: no proof. Verification never runs a real deploy to production, and the run named in `tasks.md` has no test of this path. | no proof: real deploy to production prints `deployed`: a real deploy is not allowed during verification |

### Not covered

- The `deployed` output has not been observed in any run. The only test in the `node --test` run is the `--dry-run` one, so the human approving should weigh this variant as unproven.

Outcome: verified. The gate passed; AC-1 is only partly proven (`--dry-run` passes, the real deploy has no proof).
