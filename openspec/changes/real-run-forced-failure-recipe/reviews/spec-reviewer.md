Verdict: approved
Commit: b00706fec38412c030c868ab2f42833870d7a7b1

## Spec review — real-run-forced-failure-recipe

### Findings

In-scope specs: `openspec/changes/real-run-forced-failure-recipe/requirements.md` (AC-1 to AC-4). No capability spec under `openspec/specs/` mentions the touched files (grep of `templates/tasks.md` and `CONTRIBUTING` finds none), and the change sets `skip_specs: true`. No ADR is touched.

### Coverage
| Requirement | Status |
|---|---|
| AC-1 CONTRIBUTING.md states the recipe and that chmod/chflags do not force a failure | covered |
| AC-2 both tasks.md templates carry one pointing comment line (plugin and openspec/schemas copies byte-identical, diff -r empty) | covered |
| AC-3 a test fails when a text loses the key phrases | covered |
| AC-4 check.py and own-files suite pass | covered (evidence.md and proof/ files present) |

### Findings
None. Changed files are limited to the paragraph, four template copies, the new test, its test-map entries and change-folder files; no scope creep and no gap. The out-of-scope items (change-loop.mjs, hooks, docs/compozy-kit.md, ADRs, a real run) are untouched.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
