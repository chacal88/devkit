Verdict: approved
Commit: c339d50f42a9b73579cfeb4d10469265217163d3

## Quality review — project-archive-rewrite-links (round 1)

### Findings
- [nit] plugins/openspec/hooks/project-loop.mjs:586 — Follow-up (read from the code, not run): after a failed rewrite the folder stays moved, so a later `next` walks the slice as archived and never retries the rewrite, and the message names no recovery step; keeping the move and exiting 3 is the approved behaviour, so one option is to add to the message that the links must be fixed before the commit (`archive-links.mjs --change <slice>`, once only one archived folder remains).
- [praise] plugins/openspec/hooks/project-loop.mjs:583 — The slice archive reuses the exported rewriteArchivedLinks instead of copying it, calls it only after the move is confirmed, and turns every failure into the command's usage-error form with a message that states the partial state.
- [praise] plugins/openspec/hooks/project-loop-rounds.test.mjs:255 — The two tests compare whole file texts and the exact body, check on the failure path that the move is kept and neither folder is rewritten, and were shown red before the code (proof/red-1.txt).


### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
