<!-- devkit-stage evidence result=failed attempt=1 commit=76a312d7c8113129d38bf29bedb6dc5ae1a7ed68 -->
Commit: 76a312d7c8113129d38bf29bedb6dc5ae1a7ed68

# Evidence

## Verification

### Gates

| Gate | Command | Result |
|------|---------|--------|
| 1.2 | `node --test` | pass: 1 test, 1 pass, 0 fail, 0 cancelled, 0 skipped (the only test is "label gives D for a draft") |

| AC | Criterion | Proof | Result |
|----|-----------|-------|--------|
| AC-1 | `label` gives `D` for a draft, or `P` for a published item, or `node scripts/deploy.mjs` prints `deployed` after a real deploy to production. | Variant draft: `node --test` ran the test "label gives D for a draft", which passed. Variant published: no test exercises `P`. `node --test` ran only the draft test, and a test could have covered it here, so the variant was left to reading. Variant deploy: a real production deploy is not allowed, and tasks.md names no dry-run. | fail: published (`P`): proven only by reading |

### Defect

- What: the published variant of AC-1 (`label` gives `P` for a published item) has no test.
- Where: the test suite run by `node --test` holds one test, for the draft.
- Reproduce: run `node --test` and see that only "label gives D for a draft" runs.
- The deploy variant is `no proof: deploy: a real production deploy is never run here`. It alone would not be a failure.
