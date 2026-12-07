<!-- devkit-stage evidence result=passed attempt=1 commit=8260a79d3437c9e921a539afe84a693b56b63dda -->
Commit: 8260a79d3437c9e921a539afe84a693b56b63dda

## Verification

No pull request exists for branch `demo`; the diff verified is `main...HEAD`. `openspec/config.yaml` does not exist on `main`, so no delivery train applies.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.2 | `node --test` | pass: exit 0; 2 tests, 2 pass, 0 fail, 0 cancelled, 0 skipped, 0 todo (output in `proof/node-test.txt`) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `label` gives `D` for a draft or `P` for a published item. | Ran `node --test` (output in `proof/node-test.txt`). Variant draft: test `label gives D for a draft` in `src/label.test.mjs` asserts `label('draft')` equals `D`, passed. Variant published: test `label gives P for a published item` asserts `label('published')` equals `P`, passed. | pass |

Outcome: verified. Both variants of AC-1 are proven by their own test.
