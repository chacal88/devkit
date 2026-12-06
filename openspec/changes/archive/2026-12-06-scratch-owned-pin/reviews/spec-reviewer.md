Verdict: approved
Commit: 7d82f816b296948e41b6f706953a4fbd3078cf1c

## Spec review — scratch-owned-pin

In-scope specs: openspec/roadmaps/train.md (line scratch-owned-pin), openspec/changes/scratch-owned-pin/requirements.md (AC-1..AC-3). No capability spec in openspec/specs/ is touched: the diff outside the change folder is a test helper, one test case and one test-map entry, so `skip_specs: true` is right (no delta, no product behavior).

### Coverage
| Requirement | Status |
|-------------|--------|
| AC-1 owned-pin-case (approvalState ok, APPROVED, tasks line names pin.test.mjs, pin tracked by branch) | covered (S1, train-head.test.mjs) |
| AC-2 approval-follows-plan (readiness.md change gives ok false) | covered (S1 second half) |
| AC-3 map-and-suite (map entry under files; --own-files selects train-head.test.mjs) | covered (test-map.json; proof/own-files-after-merge.txt line 5) |

### Findings
- [nit] openspec/changes/scratch-owned-pin/release.md:5 — the release note names `plugins/openspec/hooks/train-head-scratch.mjs`; the helper is `train-head-scratch-fixtures.mjs`. Fix the name (all copies).

Scope creep: none. The diff outside openspec/changes touches only the three out-of-product files the requirements name; train-head.mjs, train-loop.mjs, CLAUDE.md untouched. Extra assertions in S1 (base lacks pin, recordedRelease set) back AC-1 and the approval's binding; they are not new behavior.

### Summary
- 1 finding (0 scope creep, 0 gaps)
