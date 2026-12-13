Verdict: rejected
Commit: 2b54a1f4488f1fe0a62913cb1a7773ce70421488

## Quality review — load-and-machines-stale-texts (round 1)

### Findings

- [important] plugins/openspec/hooks/change-loop.mjs:330 — The new promise "then it starts by itself" (pt-BR at :679, and the delta's THEN "its start begins by itself") is not true of `conduct` when no other turn comes: orderReady runs only inside conductCmd, owner-watch ends only on an owner line or no-task, nothing watches the load, and ADR 0054 says "nothing periodic wakes the run's session; an order waits for its next turn"; with every item held from the start, nothing is ordered after the load falls until the owner types something - fix: say that the start happens on a later turn of this session once the load eases (for example, send any message), in the key, the delta scenario, the tests and the troubleshooting row (the compozy-tick line may keep "by itself", its loop ticks on a timer); this edits H-1 and a spec scenario, so it is a plan revision
- [important] openspec/changes/load-and-machines-stale-texts/evidence.md:28 — The AC-2 row says `conduct` at the limit is proven by `sessions T-19`, but that test passes load 95 against the limit 80 (roadmap-loop-sessions.test.mjs, its `conduct(root, { load: 95 })` call), despite "at the limit" in its name; no test drives the new conduct line at load 80 - fix: have the row cite `sessions T-17 orderReady condition 7` (load 80) for the boundary and T-19 for above it, or run T-19 at load 80
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:299 — Pre-existing comment in decideRoadmap still says "With the machines setting set a line goes to the machine with the fewest open changes", while the only candidate the code builds is this machine, the opposite of the new setting description - fix: reword the comment here or in a follow-up
- [praise] plugins/openspec/hooks/roadmap-loop-followups.test.mjs:785 — A second message key instead of a rewrite of the shared one, pinned per key and per caller in both languages, with the kept `next` offer proven by mutations (M2, M5) and not only by a green run

### Summary
- 3 findings (0 blocking, 2 important, 1 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
