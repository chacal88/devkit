Verdict: approved
Commit: 68b22dfa0992ed46ecf29a7af65c2ba4733e6566

## Quality review — train-pr-typed-and-roadmap-line (round 1)

### Findings
- [praise] plugins/openspec/hooks/guard.mjs:1109 — roadmapOnlyHead fails closed: no base, no head, an unreadable diff or an empty diff all return false, so the old judgement stays. It reuses isRoadmapFile, the roadmap reader's own list, instead of a second list.
- [praise] plugins/openspec/hooks/guard.mjs:1109 — The diff uses three-dot (merge base), -z and --no-renames. The merge-base case and the rename bypass each have a test that fails without that choice.
- [praise] plugins/openspec/hooks/guard.test.mjs — Nine tests, one per condition, negatives included: mixed file, look-alike paths, empty diff, no origin, missing head, -H/--head/owner:branch forms, no --head fallback. The 9 pass when run alone.
- [nit] plugins/openspec/hooks/guard.mjs:1109 — The head is read from the local ref. A local branch that is stale against the pushed head would be judged on its local files. This is acceptable because gh pr create pushes the local branch, but the comment could say so.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 3 praise; open: F4; fixed: none; refuted: none
