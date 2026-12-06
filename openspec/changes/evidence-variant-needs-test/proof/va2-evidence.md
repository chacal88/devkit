<!-- devkit-stage evidence result=failed attempt=1 commit=921d5047c6a566fcacc14e33224104333a133f33 -->
Commit: 921d5047c6a566fcacc14e33224104333a133f33

# Evidence

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.2 | `node --test` | pass: exit 0, 1 test, 1 pass, 0 fail, 0 cancelled, 0 skipped |

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `label` gives `D` for a draft or `P` for a published item. | Variant draft: `node --test` ran "label gives D for a draft" and it passed. Variant published: no test in the run exercises it. The only test file, `src/label.test.mjs`, holds one test, the draft one. The `P` result is proven only by reading. | fail: published variant (`P`): proven only by reading |

## Defect

AC-1 names two variants, draft (`D`) and published (`P`). The suite that `tasks.md` names (`node --test`) has a test for the draft variant only. No test or run shows that `label` returns `P` for a published item. To reproduce, run `node --test` and see that it lists one test, "label gives D for a draft". Add a test for the published variant.
