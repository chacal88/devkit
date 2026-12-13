# Evidence

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 5.4 | `node scripts/test-suite.mjs --own-files` | pass: selective own-files run on the fake git, not a whole-suite pass (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 88 files, 5601 tests, 5597 pass, 0 fail, 1884.1s, concurrency 3`, exit 0; the 88 `selected` lines (`specs-strict.test.mjs` among them, by the change's own `openspec/changes/` paths) are in `proof/gate-evidence.txt` |

The run also printed the `nested run root:` warning, as `TMPDIR` takes more than 11 bytes; no test failed.

### Runs

| Task | Command | Result |
| --- | --- | --- |
| 1.2 | `node scripts/test-suite.mjs --test-name-pattern="^approval-words-cut" plugins/openspec/hooks/change-loop-compozy-record.test.mjs plugins/compozy/kit/scripts/loop-templates.test.mjs` | pass: red on the base as the plan expects (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 2 files, 5 tests, 1 pass, 4 fail, 6.4s, concurrency 3`; lines in `proof/1.2-red.txt` |
| 1.4 | `node scripts/test-suite.mjs --test-name-pattern="^approval-words-cut" plugins/openspec/hooks/change-loop-compozy-record.test.mjs plugins/compozy/kit/scripts/loop-templates.test.mjs` | pass: red under the mutation as the plan expects (M1; T1, T3 and T4 fail: T3 also sends 201 characters) (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 2 files, 5 tests, 2 pass, 3 fail, 6.3s, concurrency 3`; `proof/1.4-mutation.txt` |
| 1.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 64 tests, 64 pass, 0 fail, 136.9s, concurrency 3`; `proof/1.5-record.txt` |
| 1.5 | `node scripts/test-suite.mjs plugins/compozy/kit/scripts/loop-templates.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 51 tests, 47 pass, 0 fail, 0.4s, concurrency 3`; `proof/1.5-templates.txt` |
| 1.5 | `node scripts/test-suite.mjs plugins/compozy/kit/scripts/adoption.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 33 tests, 33 pass, 0 fail, 0.1s, concurrency 3`; `proof/1.5-adoption.txt` |
| 2.2 | `node scripts/test-suite.mjs --test-name-pattern="review-round-limit-record" plugins/openspec/hooks/deliver-check-records.test.mjs plugins/openspec/hooks/change-loop-declared-rounds.test.mjs plugins/openspec/hooks/deliver-check-items.test.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs` | pass: red on the base as the plan expects (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 4 files, 7 tests, 1 pass, 6 fail, 3.2s, concurrency 3`; `proof/2.2-red.txt` |
| 2.4 | `node scripts/test-suite.mjs --test-name-pattern="review-round-limit-record" plugins/openspec/hooks/deliver-check-records.test.mjs plugins/openspec/hooks/change-loop-declared-rounds.test.mjs plugins/openspec/hooks/deliver-check-items.test.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs` | pass: red under the mutation as the plan expects (M2) (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 4 files, 7 tests, 1 pass, 6 fail, 3.2s, concurrency 3`; `proof/2.4-mutation.txt` |
| 2.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 76 tests, 76 pass, 0 fail, 8.7s, concurrency 3`; `proof/2.5-deliver-check-records.txt` |
| 2.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-declared-rounds.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 14 tests, 14 pass, 0 fail, 65.8s, concurrency 3`; `proof/2.5-change-loop-declared-rounds.txt` |
| 2.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-items.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 203 tests, 203 pass, 0 fail, 31.9s, concurrency 3`; `proof/2.5-deliver-check-items.txt` |
| 2.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 130 tests, 130 pass, 0 fail, 38.6s, concurrency 3`; `proof/2.5-deliver-check-archive-review-fix.txt` |
| 2.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-models-rows.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 163 tests, 163 pass, 0 fail, 78.8s, concurrency 3`; `proof/2.5-delivery-models-rows.txt` |
| 2.6 | scratch script: `change-loop.mjs next feat`, `declare feat review-round --stdin words`, `next feat` | pass: the first `next` waits at the review deadlock and hands no review; the declare records round 3 with the words; the second `next` hands no review at round 1; `proof/real-run-r1.txt` |
| 3.1 | `openspec validate --specs --strict --no-interactive`, `openspec validate x --type change --strict` in scratch copies | pass: both exit 0; the only open change with a MODIFIED section is this one; `proof/3.1-probe.txt` |
| 3.3 | `node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 6 tests, 6 pass, 0 fail, 4.4s, concurrency 3`; `proof/3.3-specs-strict.txt` |
| 3.4 | `node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs` | pass: red under the mutation as the plan expects (M3, T10 fails) (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 6 tests, 5 pass, 1 fail, 3.4s, concurrency 3`; `proof/3.4-mutation.txt` |
| 3.6 | `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 157 tests, 157 pass, 0 fail, 51.3s, concurrency 3`; `proof/3.6-test-suite.txt` |
| 3.6 | `node scripts/test-suite.mjs plugins/openspec/hooks/test-map-documents.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 10 tests, 10 pass, 0 fail, 0.1s, concurrency 3`; `proof/3.6-test-map-documents.txt` |
| 4.2 | `node scripts/test-suite.mjs --test-name-pattern="run-gate proof" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` | pass: red on the base as the plan expects (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`; T15 green at the base, its red is M8); `suite: 1 files, 17 tests, 16 pass, 1 fail, 18.1s, concurrency 3`; `proof/4.2-red.txt` |
| 4.4 | `node scripts/test-suite.mjs --test-name-pattern="run-gate proof" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` | pass: red under the mutation as the plan expects (M4) (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 17 tests, 16 pass, 1 fail, 18.3s, concurrency 3`; `proof/4.4-m4.txt` |
| 4.4 | `node scripts/test-suite.mjs --test-name-pattern="run-gate proof" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` | pass: red under the mutation as the plan expects (M5) (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 17 tests, 16 pass, 1 fail, 18.9s, concurrency 3`; `proof/4.4-m5.txt` |
| 4.4 | `node scripts/test-suite.mjs --test-name-pattern="run-gate proof" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` | pass: red under the mutation as the plan expects (M6) (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 17 tests, 16 pass, 1 fail, 20.1s, concurrency 3`; `proof/4.4-m6.txt` |
| 4.4 | `node scripts/test-suite.mjs --test-name-pattern="run-gate proof" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` | pass: red under the mutation as the plan expects (M7) (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 17 tests, 16 pass, 1 fail, 18.9s, concurrency 3`; `proof/4.4-m7.txt` |
| 4.4 | `node scripts/test-suite.mjs --test-name-pattern="run-gate proof" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` | pass: red under the mutation as the plan expects (M8) (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 17 tests, 16 pass, 1 fail, 18.2s, concurrency 3`; `proof/4.4-m8.txt` |
| 4.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs` | pass: green (`env TMPDIR=/var/tmp/aw`, `--concurrency=3`); `suite: 1 files, 65 tests, 65 pass, 0 fail, 140.8s, concurrency 3`; `proof/4.5-record.txt` |

One row beyond the plan, R-url-root (a root after a `file://` host stays as it is), was added to the `sharedLine` helper test: the plan's mutation M5 passed without it.
| 5.1 | `git diff --name-only origin/main` | pass: after the merge of origin/main it lists the planned files and this change's folder only; `proof/5.1-scope.txt` |
| 5.2 | `python3 scripts/check.py` | pass: exit 0 |
| 5.2 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0 |
| 5.2 | `python3 scripts/gen-catalog.py --check` | pass: exit 0 |
| 5.2 | `openspec validate approval-words-cut --type change --strict` | pass: exit 0 |
| 5.3 | `git merge-base --is-ancestor origin/main HEAD` | pass: exit 0 after a fresh fetch; origin/main (train 137) merged with no conflict and no moved anchor |
The added row is in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, test `change-loop compozy run-gate proof: sharedLine makes a path under a root form relative, writes the root alone as a dot, and drops a line naming a machine folder`.
