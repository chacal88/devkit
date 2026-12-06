Verdict: approved
Commit: ed7f44e21a6305ac2797e5f18864959dd6c486c1

## Quality review — panels-board-extras (round 1)

### Findings
- [important] openspec/changes/panels-board-extras/.openspec.yaml:5 — The file holds `x-devkit-machine: MacBook-Pro-2`, the real hostname (`hostname -s` prints it), in the diff; the stated rule is that it appears in no repository file. Written by the loop, and archived changes carry the same key, but this change's own purpose is to keep the name out. · refuted: proposal.md:49 and readiness.md:16 exclude the loop-written x-devkit-machine line in .openspec.yaml (ADR 0020) from AC-6; proposal.md:59 says change-loop.mjs open commits it (commit 45e7d5b3); archived changes carry the same key / proposal.md:49 AC-6 expressly exempts the flows own x-devkit-machine claim in .openspec.yaml (ADR 0020); readiness.md:16 records this, and tasks.md:178 / evidence.md:35 scan with that file excluded and find 0 matches
- [nit] plugins/panel/hooks/roadmap-panel.ts:102 — openPress duplicates the action of changePress under another key; a shared action constant would avoid drift, though the separate key is intentional for the press id.
- [nit] plugins/panel/hooks/reads.ts:73 — The header comment line is now over-long after the edit; reflow for readability.
- [praise] plugins/panel/hooks/model.ts:173 — owedIds is extracted and shared by actingCount and boardCounts, so the Now box count, the counts line and the who-owes line cannot drift; machineOf mirrors the claim-name rule with a validating regex and is covered by model tests.
- [praise] plugins/panel/hooks/register.tsx:156 — The machine name lives in module memory only, is passed to the pane render alone (isPane flag) and never to the text forms; hostname failure and rejection degrade to `esta máquina` without stopping the other reads; tests use mesa-7.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 2 praise; open: F2, F3; fixed: none; refuted: F1
