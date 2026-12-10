Verdict: approved
Commit: 272425ad351a5ebd4e21bfbdaca1a97e6edb5300

## Quality review — archive-home-path-scrub (round 1)

### Findings
- [praise] scripts/check.py:442 — The fix is minimal: the archive skip and the unused parts line are removed, the HOME_PATH pattern and the archive-notes behaviour stay, and the decisions.md reader keeps its own archive skip.
- [praise] plugins/openspec/hooks/check-home-path.test.mjs:221 — P-1..P-5 give one test per form plus a non-.md proof file with the exact path:line assertion, P-6 pins the $HOME negative, and the old I1 case that pinned the replaced rule was removed and renamed. Red runs M0 and M1 each fail exactly P-1..P-5.
- [praise] openspec/changes/archive-home-path-scrub/proof/scrub.txt — The scrub is a separate commit with whole-file (537/537) and per-line (3164/3164) equality proofs, an idempotent second dry run, and a sampled line diff showing only the home folder becoming $HOME.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 3 praise; open: none; fixed: none; refuted: none
