<!-- devkit-stage decisions result=passed attempt=1 commit=100d2730c1ce7818d22392f84e3829ca2084f378 -->
# Decisions and ADRs

- ADR: `docs/adr/0042-coordination-panels.md` — The panels read the change state, a JSON board of every roadmap and the files of the change shown and of the session's own change

Numbering: the record is numbered 0042 by hand, on the coordinator's order of 2026-11-29: the train's join renumbers an unnumbered record and rewrites its citations, but test files are outside that rewrite and T-21 of `plugins/openspec/hooks/roadmap-board.test.mjs` pins the citation, so the train's renumbering would leave that test failing; numbered, it is nothing for the delivery to number.

Decisions that need no record of their own: who acts (`waiting-for-owner` and `blocked` the owner's, every other state Claude's) is a reading of ADR 0017's states inside the pane, easy to reverse and crossing no boundary; the new pane replacing the old one in this change is already set by ADR 0010 decision 7 and D-11 of `docs/coordination-design.md`.
