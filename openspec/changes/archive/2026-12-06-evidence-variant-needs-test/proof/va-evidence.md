<!-- devkit-stage evidence result=failed attempt=1 commit=49051ee611896a6bada0affa2385cecddac06616 -->
Commit: 49051ee611896a6bada0affa2385cecddac06616

# Evidence: demo

## Verification

No pull request exists for branch `demo`. `openspec/config.yaml` does not exist on `main`, so no train is set and the gate ran here. The change touches no API, UI, worker or deploy surface (`src/label.mjs` and its test).

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.2 | `node --test` | pass: exit 0; 1 test, 1 passed, 0 failed, 0 skipped (output in `openspec/changes/demo/proof/node-test.txt`) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `label` gives `D` for a draft or `P` for a published item. | Variant draft: `node --test` ran the test `label gives D for a draft`, which passed (`openspec/changes/demo/proof/node-test.txt`): pass. Variant published: no test in `src/label.test.mjs` and no run named by `tasks.md` exercises it; only reading `src/label.mjs` suggests it gives `P`, which proves no behaviour. A test could exercise it in this environment. | fail: published: proven only by reading |

### Defect

- What: the published variant of AC-1 has no proof. This is a gap in proof; no wrong behaviour was observed.
- Where: `src/label.test.mjs` holds only the draft test; the published branch is in `src/label.mjs`.
- How to reproduce: run `node --test` at the commit above. The only test that runs is `label gives D for a draft`.

Outcome: defect-found — AC-1 variant "published" is proven only by reading; the gate `node --test` passes and the draft variant is proven.
