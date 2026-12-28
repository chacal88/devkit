Verdict: rejected
Commit: 6bfee5de488da086b4800495813dcc8ae3fec2d5

## ADR review — panel-readable-roadmap

### Findings
- [important] docs/adr/panel-readable-roadmap.md decision 6 (lines 102-104); plugins/panel/hooks/roadmap-panel.ts:131 — ADR [panel-readable-roadmap] (`docs/adr/panel-readable-roadmap.md`) decision 6 gives the Open press to the unfolded line of any change of this clone, but the panel gives it only to a line in progress here with its state read, so a stuck, blocked or state-unread line of this clone (a stuck one counts as waiting for the owner) unfolds with none; design D-8 and the devkit-panel delta state the narrower rule; fix by narrowing the record's sentence with the owner's approval, or by having the board say which other lines are of this clone.
- [nit] plugins/openspec/hooks/board-reads.mjs:95 (awayIds); plugins/openspec/hooks/roadmap-loop.mjs:903 (awayOthers) — ADR [panel-readable-roadmap] (`docs/adr/panel-readable-roadmap.md`) decision 5 scopes the away rule to unticked lines, but awayIds ignores the tick, so by reading (not run) a ticked line of a named roadmap with an unfinished worktree here and a claim naming another machine gets an under-way row on the text board; filter ticked lines or align the record's and the roadmap-coordination delta's wording.
- [nit] docs/adr/panel-readable-roadmap.md Amends (lines 14-16); docs/adr/0042-coordination-panels.md:18 — The amendment of ADR 0042 (`docs/adr/0042-coordination-panels.md`) decision 1 says the roadmap panel no longer draws who acts, but it still draws the waits-for-you mark derived from the state's who-acts value; say that only the who-acts label and dots are gone.

ADRs reviewed: ADR [panel-readable-roadmap] (`docs/adr/panel-readable-roadmap.md`), ADR 0003 (`docs/adr/0003-auto-merge-the-archive-pr.md`), ADR 0010 (`docs/adr/0010-openspec-as-the-harness.md`, decision section), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0020 (`docs/adr/0020-a-change-can-run-on-another-machine.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0039 (`docs/adr/0039-multi-roadmaps.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0049 (`docs/adr/0049-coordination-cleanup.md`), ADR 0053 (`docs/adr/0053-change-state-stage-results.md`), ADR 0056 (`docs/adr/0056-change-state-other-machine.md`, status proposed, rules in force), ADR 0059 (`docs/adr/0059-session-titles-show-stage.md`)

### Conformance checked
- No blocking violation found.
- The change's record is accepted and matches the owner's words in approval.md. The amended records (0017, 0039, 0042, 0056, 0059) gain only a header line and a Note; their decision text is not edited.
- The pane still parses no roadmap file, and the remote lines are not counted as waiting for the owner.
- The new git reads go through the git seam and the new script tests use the fake git (ADR 0041). The new module and its test are in the test map (ADR 0036).
- The train-head row is in evidence.md and the commits after it touch only openspec/ files (ADR 0046).
- The diff edits no version, changelog, manifest or catalog file.
- The titles data files are not in the archive exempt list (ADR 0003, ADR 0039), which the new record acknowledges.
- Open decisions: none touched that the change does not record.

### Scope of the reading
No test file was run, as instructed. Outside the ADR-conformance remit and not opened: the panel test bodies (model, screens and panel `.test.tsx`), the two HTML mocks, and the raw logs under proof/ for gates 1 to 3, the gate 4 panel run and the real and scratch runs in en and pt. Of gate-4-own-files.txt only the suite line was read, and of train-head.txt the selected, head and suite lines.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
