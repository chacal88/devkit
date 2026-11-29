<!-- devkit-stage decisions result=passed attempt=1 commit=100d2730c1ce7818d22392f84e3829ca2084f378 -->
# Decisions and ADRs

- ADR: `docs/adr/coordination-panels.md` — The panels read the change state, a JSON board of every roadmap and, for the one change shown, its stage results, tasks and stage headers

Decisions that need no record of their own: who acts (`waiting-for-owner` and `blocked` the owner's, every other state Claude's) is a reading of ADR 0017's states inside the pane, easy to reverse and crossing no boundary; the new pane replacing the old one in this change is already set by ADR 0010 decision 7 and D-11 of `docs/coordination-design.md`.
