Verdict: approved
Commit: 7fddce2062a62a89bf14464f5e205606d1ab78c0

## Spec review — panel-readable-roadmap

### Findings
- [important] plugins/panel/hooks/register.tsx:199-206 — devkit-panel, 'The roadmap panel chooses which roadmap it opens on': a pick survived its roadmap leaving the board and came back with it; readOnce now clears it on a read board that drops the roadmap, the delta has a scenario for it and P-1 asserts it. · fixed in 6e94ce8bf8d9affa3dd280102713e49aa5c9e531
- [important] plugins/panel/hooks/roadmap-panel.ts:201-204 — devkit-panel, 'The roadmap panel draws the changes outside the roadmaps': a far row with no machine and no day was drawn with a press; with no state either it is now a plain line with no press, as the delta says and S-9 asserts. · fixed in 6e94ce8bf8d9affa3dd280102713e49aa5c9e531
- [important] openspec/changes/panel-readable-roadmap/specs/roadmap-coordination/spec.md — roadmap-coordination, 'The JSON board names each open line', 'A roadmap file may name its lines and itself' and 'A data file per language holds the translated names': the cuts of 120 and 400 characters were unstated; the three requirements now state them. · fixed in 4ab81b60920637d3d6f5f0e413da20c7979cc42e
- [important] openspec/changes/panel-readable-roadmap/specs/devkit-panel/spec.md — devkit-panel, 'The roadmap panel draws the changes outside the roadmaps': the words of a row of this clone that waits for the owner or is archived were unstated; the delta now states them and has a scenario for each. · fixed in 4ab81b60920637d3d6f5f0e413da20c7979cc42e
- [nit] docs/openspec-flow.md:368 — The `status --board` paragraph missed the new keys, the keys of an `outside` row and the claimed-line rule; it now states all three. · fixed in 6e94ce8bf8d9affa3dd280102713e49aa5c9e531

Spec review — pass. Full coverage; no scope creep.

Re-review (round 2): only the five previous findings and the lines changed in `6bfee5de..HEAD` were checked. All five are fixed, and no new finding came out of the changed lines.

In-scope specs: openspec/specs/devkit-panel/spec.md, openspec/specs/roadmap-coordination/spec.md, openspec/specs/change-state/spec.md, with the change's deltas under openspec/changes/panel-readable-roadmap/specs/ (the change-state delta has not changed since round 1).

Recorded decisions: the narrowed decision 6 of docs/adr/0063-panel-readable-roadmap.md agrees with the devkit-panel delta, design D-8 and the code; the reworded ADR 0042 Note agrees with the record. No conflict between specs and nothing that needs a new spec change.

No test or suite was run (the round forbids it). The gates were read from proof/ and evidence.md: panel 446 pass, 0 fail; own-files 88 files, 6072 pass, 0 fail; train head 4c6075a3, passed.

### Coverage
| Requirement | Status |
|-------------|--------|
| change-state: The state's title keeps its form | covered |
| devkit-panel: The roadmap panel draws one roadmap at a time | covered |
| devkit-panel: The roadmap panel chooses which roadmap it opens on | covered |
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
| devkit-panel: The roadmap panel draws the changes outside the roadmaps | covered |
| devkit-panel: The figures over the boards leave the outside changes out | covered |
| devkit-panel: the eight REMOVED requirements | covered (removed from code) |
| roadmap-coordination: The JSON board counts what the roadmap file leaves unticked | covered |
| roadmap-coordination: The JSON board names each open line | covered |
| roadmap-coordination: A roadmap file may name its lines and itself | covered |
| roadmap-coordination: A data file per language holds the translated names | covered |
| roadmap-coordination: A roadmap line another machine claims is shown there | covered |
| roadmap-coordination: The board places each open change by its state | covered |
| roadmap-coordination: The status command prints every roadmap's board as JSON | covered |
| roadmap-coordination: The JSON board's outside array lists the unfinished changes no roadmap lists | covered |
| roadmap-coordination: An outside row open on another machine takes its state from that machine's probe | covered |
| roadmap-coordination: An outside row of this clone carries the state command's entry | covered |

### Summary
- 5 findings (0 blocking, 4 important, 1 nit) + 0 praise; open: none; fixed: F1, F2, F3, F4, F5; refuted: none
