<!-- devkit-stage evidence result=passed attempt=1 commit=43d3def7717986ca29e020361715ef99c1f60457 -->
Commit: 43d3def7717986ca29e020361715ef99c1f60457

# Evidence: specs-strict-validation

The runs under the machine slot were made by the conductor and are saved under `proof/`; this stage ran no
test and no suite. Each proof file names the commit it ran at in its first line. Every number below was read
from those files, or from the two no-slot commands this stage ran at the commit above.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 3.7 | `python3 scripts/check.py` | pass: prints `all checks passed`, exit 0, run at this commit |
| 3.8 | `node scripts/test-suite.mjs --own-files` | pass: `suite: 10 files, 710 tests, 710 pass, 0 fail, 122.1s, concurrency 3`, exit 0; ten files selected, among them `selected plugins/openspec/hooks/specs-strict.test.mjs by openspec/specs/change-coordination/spec.md, ... openspec/specs/verdict-files/spec.md, plugins/openspec/hooks/specs-strict.test.mjs` (the 15 specs and the new test), `selected plugins/openspec/hooks/change-loop-declared-ends.test.mjs by plugins/openspec/hooks/change-loop-declared-ends.test.mjs`, `selected plugins/openspec/hooks/guard.test.mjs by ...`, `selected plugins/openspec/hooks/test-suite.test.mjs by ...`; all `selected` lines and the `suite:` line in `proof/gate-own-files.txt` |

### Runs

| Run | Command | Result |
|---|---|---|
| 1.3 red on the base | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/specs-strict.test.mjs` on the base specs | pass: red on the base as the plan expects: the one failing test is `specs-strict-validation AC-3 the canonical specs pass openspec validate --specs --strict`, 44 lines `Requirement text is very long (>500 characters)`, `Totals: 14 passed, 15 failed (29 items)`, `suite: 1 files, 1 tests, 0 pass, 1 fail`, exit 1; `proof/red-strict.txt` |
| 3.2 strict run | `npx --no-install openspec validate --specs --strict` | pass: `Totals: 29 passed, 0 failed (29 items)`, 0 warning lines, exit 0; `proof/strict-run.txt`; run again at this commit with the same totals and no `WARNING` line, exit 0 |
| 3.3 new test green | the same test file on the branch | pass: `suite: 1 files, 1 tests, 1 pass, 0 fail`, exit 0; `proof/green-strict.txt` |
| 3.1 split check | python3 check of design.md D-10, reads files | pass: 15 lines, each `blocks-missing 0 removed-left 0 scenarios-missing 0`, `blocks sum: 136`; `proof/split-check.txt` |
| 3.9 scenario identity | the extractor of tasks.md 3.9 on `88c6e65b` and on the branch | pass: 2322 scenario blocks on main, 2324 on the branch; `comm -23` 0 lines; `comm -13` exactly 2; `proof/scenario-identity.txt` |
| 3.4 readers | `node scripts/test-suite.mjs` on the six reader files | pass: six files pass, `suite: 6 files, 649 tests, 649 pass, 0 fail`, exit 0; `proof/readers.txt` |
| 3.5 archive dry run | `openspec archive specs-strict-validation -y` in a scratch git copy of `openspec/` | pass: `Specs already in sync; no files changed.`, `git diff --stat -- openspec/specs` empty, exit 0; `proof/archive-dry-run.txt` |
| 2.17 change validation | `npx --no-install openspec validate specs-strict-validation --type change --strict` | pass: `Change 'specs-strict-validation' is valid`, run at this commit |

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `openspec validate --specs --strict` exits 0 on the branch, with no warning; its output lines are in `proof/`. | Variant "exits 0": `proof/strict-run.txt` holds `Totals: 29 passed, 0 failed (29 items)`, exit 0, and the run was made again at this commit with the same result. Variant "no warning": the same file records 0 warning lines, and the new test passes (`proof/green-strict.txt`, 1 pass, 0 fail) and is selected by the evidence gate (710 pass, 0 fail, `proof/gate-own-files.txt`). Variant "output in `proof/`": `proof/strict-run.txt`. | pass |
| AC-2 | Every one of the 44 requirements the plan lists is gone from the canonical specs after the change is applied, replaced by requirements of 500 characters or fewer; every scenario of each old requirement appears, unchanged, under exactly one new requirement. | Variant "each old requirement is gone": `removed-left 0` on each of the 15 lines of `proof/split-check.txt`. Variant "replaced by requirements of 500 characters or fewer": the strict run warns on any longer requirement and has 0 warnings (`proof/strict-run.txt`); 136 new blocks, `blocks-missing 0` (`proof/split-check.txt`). Variant "every scenario appears unchanged": `scenarios-missing 0` on each line, and `comm -23` of the sorted scenario blocks (main `88c6e65b` against the branch) is empty (`proof/scenario-identity.txt`); 2322 blocks on main, 2324 on the branch. Variant "under exactly one new requirement": the counts differ by the two scenarios the plan adds and by nothing else, `comm -13` holds exactly these two, accepted by the coordinator as restating their own requirement's clause: `A conflict only in the lines the masked merge resolves` (change-coordination) and `A run whose file records its task, its item sessions or its end` (coordination-locks); the archive dry run finds the specs in sync with the deltas (`proof/archive-dry-run.txt`). | pass |
| AC-3 | The new test fails on `main` (exit 1, the 44 warnings) and passes on the branch. | Variant "fails on the base": `proof/red-strict.txt`, exit 1, 44 warning lines, `Totals: 14 passed, 15 failed (29 items)`, one failing test of the new file. Variant "passes on the branch": `proof/green-strict.txt`, 1 pass, 0 fail, exit 0, and selected and passing in the evidence gate (`proof/gate-own-files.txt`). | pass |
| AC-4 | The specs' own tests (the files that read a canonical spec) stay green, the pin edited where a header is split. | Variants `change-loop-declared-ends.test.mjs` (its pin T87 edited, `coordinator-loop-fixes AC-14 T87 the change-coordination requirement words the archive sources as their union` passes), `delivery-train-next.test.mjs`, `train-head-gate.test.mjs`, `project-loop-documents.test.mjs`, `roadmap-loop-sessions.test.mjs` and `guard.test.mjs` (`setup AC-2 tree` passes): each reads `pass` by name in `proof/readers.txt`, `suite: 6 files, 649 tests, 649 pass, 0 fail`; `change-loop-declared-ends.test.mjs` and `guard.test.mjs` are also selected and green in the evidence gate (`proof/gate-own-files.txt`). | pass |

Outcome notes: no defect found. No test suite was run by this stage; the changed numbers were read from the proof files.
