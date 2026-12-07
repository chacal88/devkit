Verdict: approved
Commit: 4d9742fc87ce2af9bbe46ecae9845716ec72af89

## Spec review — train-head-selection-nits

### Findings
- [nit] plugins/openspec/hooks/train-head.test.mjs H3 — AC-3 says H3 finds that the train joins through the shared join; comparing trees with joinHead would also pass for an independent join that yields the same tree, so the 'joins nowhere else' half of the invariant is only weakly pinned (behaviour-only, as the AC asks; flagged, not a gap).

In-scope specs: openspec/specs/delivery-train/spec.md (requirements 'The simulated train head is the train's join of the change', 'A join conflict outside the release files takes the change off', 'The step leaves no worktree behind'), openspec/specs/test-suite/spec.md (selective map), the change's requirements.md AC-1..AC-5. skip_specs is consistent: no spec behaviour changes; the diff only edits the map, extracts joinPaths (same result as both old copies) and rewrites a test.

### Coverage
| Requirement | Status |
|---|---|
| AC-1 map key of train-head.mjs lists the seven delivery-train-* tests | covered |
| AC-2 test-suite case pins both map links | covered |
| AC-3 H3 on real git, no source text | covered |
| AC-4 one joinPaths called by classifyJoin and pathsDetail, pinned for product/release-only/none | covered |
| AC-5 no output change, existing cases unedited | covered (H3 is the one deliberate rewrite, per AC-3) |
| delivery-train join-conflict / no-worktree-left requirements | covered, behaviour unchanged |

No scope creep: RELEASE_FILE import dropped from train-loop.mjs is the unused-import consequence of the refactor; no version bump, no spec delta, as declared.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
