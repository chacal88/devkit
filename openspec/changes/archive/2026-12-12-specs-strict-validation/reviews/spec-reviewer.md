Verdict: approved
Commit: 6ac8128a5a99fbf832f5e781510ab3c07861b7c0

## Spec review — specs-strict-validation

### Findings
- [nit] openspec/roadmap.md:202 — A done roadmap line still cites the split header "A plain commit on the branch keeps its rule", which no spec holds now (now "...keeps the rule it had before the own-files rule"); historical record, plan's citation moves (D-5) do not list it.

In-scope specs: the 15 canonical specs the change splits (openspec/specs/{change-coordination,change-delivery,change-stages,change-state,commit-attribution,compozy-driver,coordination-locks,delivery-train,devkit-panel,project-definition,project-setup,reviews-check,roadmap-conductor,roadmap-coordination,verdict-files}/spec.md), with the change deltas under openspec/changes/specs-strict-validation/specs/.

### Coverage
| Requirement | Status |
|---|---|
| AC-1 strict validation exits 0 with no warning (29 specs) | covered (proof/strict-run.txt, green-strict.txt) |
| AC-2 the 44 long requirements replaced by requirements of 500 characters or fewer, every scenario under exactly one new requirement | covered: independently recomputed on 88c6e65b..HEAD, 44 headers gone, every new requirement body at most 500 characters and holds SHALL, no old scenario lost, no unsplit requirement body changed except the one planned MODIFIED |
| AC-3 new test red on main, green on branch | covered (specs-strict.test.mjs, test-map entries for the 15 specs, red-strict.txt) |
| AC-4 reader tests stay green, pins edited | covered (T87 pin and two comment citations moved) |
| Out of scope: no behaviour change | covered: the only scenario additions are the two planned ones (change-coordination masked merge; coordination-locks conducted run stop), each restating its own clause; ADRs 0046 and 0047 citations still match as header prefixes |

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
