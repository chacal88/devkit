Verdict: rejected
Commit: 6bfee5de488da086b4800495813dcc8ae3fec2d5

## Spec review — panel-readable-roadmap

### Findings
- [important] plugins/panel/hooks/model.ts:192-197; plugins/panel/hooks/register.tsx:262; plugins/panel/hooks/panel.test.tsx:2047-2052 — devkit-panel, 'The roadmap panel chooses which roadmap it opens on' ("A selection SHALL hold until the pane is opened again or its roadmap leaves the board"): `picked` is never cleared when its roadmap leaves, so the pick comes back when the roadmap returns, and test P-1 pins that; design D-7 ('picked, when the board has it') resolved the wording silently. Clear the pick or reword the requirement.
- [important] plugins/panel/hooks/roadmap-panel.ts:197 — devkit-panel, 'The roadmap panel draws the changes outside the roadmaps' ("A row of a change with no checkout in this clone SHALL carry no press"): the row is told apart only by `machine` or `lastCommit`, so a far change whose claim names no machine and whose branch day cannot be read (both null) is drawn as a row of this clone, with an unfold press and 'in progress'.
- [important] plugins/openspec/hooks/board-reads.mjs:9-10; openspec/changes/panel-readable-roadmap/design.md:111 — Unstated rule: titles and names are cut at 120 characters and descriptions and sentences at 400 with an ellipsis; only design D-2/D-3 says so, while roadmap-coordination 'The JSON board names each open line', 'A roadmap file may name its lines and itself' and 'A data file per language holds the translated names' give the value with no limit. Add the limits to the delta.
- [important] plugins/panel/hooks/roadmap-panel.ts:203-209 — devkit-panel, 'The roadmap panel draws the changes outside the roadmaps': a row of this clone reads 'waits for you' (tinted) or 'archived' by its state, and no requirement or scenario of that block says what such a row reads (its scenarios state only in progress and unmerged branch). State the words in the delta.
- [nit] docs/openspec-flow.md:368 — The `status --board` description does not list the new keys (`left`, `title`, `about`, `openLines`, outside `lastCommit`), still says `outside` rows have the keys of an `inProgress` row, and does not tell the rule of 'A roadmap line another machine claims is shown there' (the text board changes too).

In-scope specs: openspec/specs/devkit-panel/spec.md, openspec/specs/roadmap-coordination/spec.md, openspec/specs/change-state/spec.md, with the change's deltas under openspec/changes/panel-readable-roadmap/specs/.

Recorded decisions: docs/adr/panel-readable-roadmap.md (accepted by the owner, per approval.md) and the amendments to ADRs 0017, 0039, 0042, 0056 and 0059 were crossed with the code; no contradiction found, and no open decision is presupposed. No conflict between specs and nothing that needs a new spec change.

F3 is graded important, not blocking: the limits are a bound on values the requirements do ask for, and the approved design states them.

I ran no test (the round forbids it); the gates were read from proof/ (last own-files gate: 88 files, 6069 pass, 0 fail, on head 6c02e042).

### Coverage
| Requirement | Status |
|-------------|--------|
| change-state: The state's title keeps its form | covered |
| devkit-panel: The roadmap panel draws one roadmap at a time | covered |
| devkit-panel: The roadmap panel chooses which roadmap it opens on | partial (F1) |
| devkit-panel: The selected roadmap says what it covers | covered |
| devkit-panel: What is left is the count the board gives | covered |
| devkit-panel: Each open line is drawn by its title with its state in words | covered |
| devkit-panel: A press on an open line unfolds it | covered |
| devkit-panel: Every press carries one mark | covered |
| devkit-panel: Lines whose tick and archive disagree are listed apart | covered |
| devkit-panel: The delivered lines are folded | covered |
| devkit-panel: One banner holds the figures over every roadmap | covered |
| devkit-panel: The change panel's Now box shows how long the change has been in its state | covered |
| devkit-panel: The pane draws only in a devkit project | covered |
| devkit-panel: The session's branch decides the panel shown first | covered |
| devkit-panel: The change panel shows the change and its stages | covered |
| devkit-panel: The figures for the whole project count every roadmap | covered |
| devkit-panel: The pane is read-only | covered |
| devkit-panel: The pane reads the state, the board and the files of the shown and the session's change | covered |
| devkit-panel: The panels show no time a command does not give | covered |
| devkit-panel: The status command and tool print the last read | covered |
| devkit-panel: The roadmap panel draws the changes outside the roadmaps | partial (F2; F4 unstated) |
| devkit-panel: The figures over the boards leave the outside changes out | covered |
| devkit-panel: the eight REMOVED requirements | covered (removed from code) |
| roadmap-coordination: The JSON board counts what the roadmap file leaves unticked | covered |
| roadmap-coordination: The JSON board names each open line | covered (F3 unstated limit) |
| roadmap-coordination: A roadmap file may name its lines and itself | covered |
| roadmap-coordination: A data file per language holds the translated names | covered |
| roadmap-coordination: A roadmap line another machine claims is shown there | covered |
| roadmap-coordination: The board places each open change by its state | covered |
| roadmap-coordination: The status command prints every roadmap's board as JSON | covered |
| roadmap-coordination: The JSON board's outside array lists the unfinished changes no roadmap lists | covered |
| roadmap-coordination: An outside row open on another machine takes its state from that machine's probe | covered |
| roadmap-coordination: An outside row of this clone carries the state command's entry | covered |

### Summary
- 5 findings (0 blocking, 4 important, 1 nit) + 0 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
