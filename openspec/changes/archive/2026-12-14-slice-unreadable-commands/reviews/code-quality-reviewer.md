Verdict: approved
Commit: e9ac78707b512b50813896f854697f15fabe9628

## Quality review — slice-unreadable-commands (round 1)

### Findings
- [praise] plugins/openspec/hooks/project-loop.mjs:275 — One helper, `unreadableOf`, decides for `status`, `next`/`wait` and `archive` alike, and reuses `computeFlow`'s lost-marker rule for the previous-script reading instead of copying it.
- [praise] plugins/openspec/hooks/project-loop-rounds.test.mjs:275 — Each reason and the readable slice have their own test through the real entry points, backed by a red run at the tests-only commit, one mutation per branch of the helper and real runs before and after.
- [nit] plugins/openspec/hooks/project-loop-rounds.test.mjs:256 — The two `null-stages AC-2 archive` tests (lines 256 and 261) still say the slice is refused "with the checker's reason", but they now assert the slice's own `slice-marker-missing` text; the plan kept the names unchanged.
- [nit] plugins/openspec/hooks/change-loop.mjs:2459 — By code reading (not run): `/devkit project <slice>` on a still-unrestored slice read as previous answers its resume line through `whereOf` with "begun under the previous script", which this change holds is never true for a slice; out of scope by requirements, note it in the retro.
- [nit] openspec/changes/slice-unreadable-commands/proposal.md:12 — "Why" quotes the `status` failure as "of null (reading 'id')", while the recorded base run shows "of undefined (reading 'id')" (proof/real-runs-base.txt); the defect is the same, so no plan edit is worth staling the approval.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 2 praise; open: F3, F4, F5; fixed: none; refuted: none
