Verdict: approved
Commit: ff4690b1e28666680bfe60a8a965b25d406d970c

## Quality review — refused-commit-auto-merge-one-scan (round 1)

### Findings
- [praise] plugins/openspec/hooks/deliver-check.mjs:397 — heldOnHead distinguishes git exit 1 (not an ancestor, dropped) from any other failure (rethrown), so a git error is never swallowed as 'nothing held'; mirrors the scan's own git reads.
- [praise] plugins/openspec/hooks/refused-commit.test.mjs:O-3,O-4 — Tests pin the scan count per run across pr, merge and two-prs-before-merge modes, plus heldOnHead edges (no head, empty held, order kept, unreadable sha throws); red-before-fix and mutations M1-M4 are in proof/.
- [nit] plugins/openspec/hooks/deliver-check.mjs:3827 — heldOnHead runs one git process per held commit, whereas the replaced call was a single scan; held lists are tiny, so only a note, not a defect.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
