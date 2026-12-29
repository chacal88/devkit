Verdict: approved
Commit: 7fddce2062a62a89bf14464f5e205606d1ab78c0

## ADR review — panel-readable-roadmap

### Findings
- [important] docs/adr/panel-readable-roadmap.md decision 6 (lines 103-108); plugins/panel/hooks/roadmap-panel.ts (lineRows, outsideRow) — ADR [panel-readable-roadmap] (`docs/adr/panel-readable-roadmap.md`) decision 6 gave the Open press to the unfolded line of any change of this clone, wider than what the panel, design D-8 and the devkit-panel delta state; the record now names the two rows that carry it, as the code does, and approval.md of 2026-12-29 covers the revised plan and record. · fixed in 3bcb8569357bb03f8dfefda1a4fb175d62c597c8
- [nit] plugins/openspec/hooks/board-reads.mjs:89 (awayIds); plugins/openspec/hooks/roadmap-loop.mjs:903 (awayOthers) — ADR [panel-readable-roadmap] (`docs/adr/panel-readable-roadmap.md`) decision 5 scopes the away rule to unticked lines, but awayIds ignores the tick, so by reading (not run) a ticked line of a named roadmap with an unfinished worktree here and a claim naming another machine gets an under-way row on the text board; filter ticked lines or align the record's and the roadmap-coordination delta's wording.
- [nit] docs/adr/panel-readable-roadmap.md Amends (lines 14-17); docs/adr/0042-coordination-panels.md Note — The amendment of ADR 0042 (`docs/adr/0042-coordination-panels.md`) decision 1 said the roadmap panel no longer draws who acts, although it keeps the waits-for-you mark; the record and the Note on ADR 0042 now say that only the who-acts label and the dots are gone. · fixed in 4ab81b60920637d3d6f5f0e413da20c7979cc42e
- [nit] docs/adr/panel-readable-roadmap.md:3-5 (Status, Accepted by, Date) — ADR [panel-readable-roadmap] (`docs/adr/panel-readable-roadmap.md`) still dates its acceptance 2026-12-28 although decision 6 was narrowed afterwards and accepted again with the plan on 2026-12-29 (approval.md); add that second date to the Accepted by line.

ADRs reviewed: ADR [panel-readable-roadmap] (`docs/adr/panel-readable-roadmap.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0056 (`docs/adr/0056-change-state-other-machine.md`, status proposed, rules in force)

### Conformance checked
Re-review: the previous findings and the lines changed since `6bfee5de`.
- No blocking violation found. No important finding is open.
- The narrowed decision 6 matches `lineRows` and `outsideRow` in `plugins/panel/hooks/roadmap-panel.ts`. approval.md (2026-12-29) records the owner's approval of the revised plan and record.
- Dropping a pick the board no longer lists writes only session state, and the pane still reads no roadmap file.
- The status --board paragraph of `docs/openspec-flow.md` agrees with decisions 2 and 5 of the record, apart from the tick scope of F2.
- The train-head row is of branch head `c19781e5`, and the commits after it touch only openspec/ files (ADR 0046).
- The range edits no version, changelog, manifest or catalog file.
- Open decisions: none touched that the change does not record.

### Scope of the reading
No test file was run, as instructed. Of proof/gate-5-own-files.txt and proof/train-head.txt the header, suite and result lines were checked, not each selected line.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 0 praise; open: F2, F4; fixed: F1, F3; refuted: none
