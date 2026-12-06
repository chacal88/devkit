# Review: panels-board-extras, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 1 | 1 | ed7f44e |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | ed7f44e |

Consensus: PASS (round 1/2)

## Open findings
None.

## Refuted by verification
- code-quality-reviewer — [important] openspec/changes/panels-board-extras/.openspec.yaml:5 — The file holds `x-devkit-machine: MacBook-Pro-2`, the real hostname (`hostname -s` prints it), in the diff; the stated rule is that it appears in no repository file. Written by the loop, and archived changes carry the same key, but this change's own purpose is to keep the name out. · refuted: proposal.md:49 and readiness.md:16 exclude the loop-written x-devkit-machine line in .openspec.yaml (ADR 0020) from AC-6; proposal.md:59 says change-loop.mjs open commits it (commit 45e7d5b3); archived changes carry the same key / proposal.md:49 AC-6 expressly exempts the flows own x-devkit-machine claim in .openspec.yaml (ADR 0020); readiness.md:16 records this, and tasks.md:178 / evidence.md:35 scan with that file excluded and find 0 matches (2 of 3)

## Notes
- F1 (the loop-written x-devkit-machine claim in .openspec.yaml) refuted 2 of 3 on the AC-6 carve-out of proposal.md:49

## Next
Ready to ship.
