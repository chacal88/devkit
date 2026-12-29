<!-- devkit-stage review result=passed attempt=2 commit=7fddce2062a62a89bf14464f5e205606d1ab78c0 -->

# Review: panel-readable-roadmap, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | 6bfee5d |
| spec-reviewer | rejected | 0 | 4 | 4 | 0 | 6bfee5d |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 6bfee5d |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | 6bfee5d |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | 6bfee5d |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] docs/adr/panel-readable-roadmap.md decision 6 (lines 102-104); plugins/panel/hooks/roadmap-panel.ts:131 — ADR [panel-readable-roadmap] (`docs/adr/panel-readable-roadmap.md`) decision 6 gives the Open press to the unfolded line of any change of this clone, but the panel gives it only to a line in progress here with its state read, so a stuck, blocked or state-unread line of this clone (a stuck one counts as waiting for the owner) unfolds with none; design D-8 and the devkit-panel delta state the narrower rule; fix by narrowing the record's sentence with the owner's approval, or by having the board say which other lines are of this clone.
- spec-reviewer — [important] plugins/panel/hooks/model.ts:192-197; plugins/panel/hooks/register.tsx:262; plugins/panel/hooks/panel.test.tsx:2047-2052 — devkit-panel, 'The roadmap panel chooses which roadmap it opens on' ("A selection SHALL hold until the pane is opened again or its roadmap leaves the board"): `picked` is never cleared when its roadmap leaves, so the pick comes back when the roadmap returns, and test P-1 pins that; design D-7 ('picked, when the board has it') resolved the wording silently. Clear the pick or reword the requirement.
- spec-reviewer — [important] plugins/panel/hooks/roadmap-panel.ts:197 — devkit-panel, 'The roadmap panel draws the changes outside the roadmaps' ("A row of a change with no checkout in this clone SHALL carry no press"): the row is told apart only by `machine` or `lastCommit`, so a far change whose claim names no machine and whose branch day cannot be read (both null) is drawn as a row of this clone, with an unfold press and 'in progress'.
- spec-reviewer — [important] plugins/openspec/hooks/board-reads.mjs:9-10; openspec/changes/panel-readable-roadmap/design.md:111 — Unstated rule: titles and names are cut at 120 characters and descriptions and sentences at 400 with an ellipsis; only design D-2/D-3 says so, while roadmap-coordination 'The JSON board names each open line', 'A roadmap file may name its lines and itself' and 'A data file per language holds the translated names' give the value with no limit. Add the limits to the delta.
- spec-reviewer — [important] plugins/panel/hooks/roadmap-panel.ts:203-209 — devkit-panel, 'The roadmap panel draws the changes outside the roadmaps': a row of this clone reads 'waits for you' (tinted) or 'archived' by its state, and no requirement or scenario of that block says what such a row reads (its scenarios state only in progress and unmerged branch). State the words in the delta.
- test-coverage-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:2950 — [5] Held place on the outside path: no test has an unlisted change that another machine claims and a run file holds (R-16 covers only the roadmap line `aaa`), so with `held: new Set()` at this call `status --board` would list that change in `outside` as an unmerged branch of the other machine and no test goes red, although the change-state spec conditions that row on no run file holding a place; write in: plugins/openspec/hooks/roadmap-board.test.mjs, section readable R-16 (`awayRepo(['loose'])` plus `writeRunFile(..., { occupied: { loose } })`, assert the outside row has `machine` null).

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: panel-readable-roadmap, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 7fddce2 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 7fddce2 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 7fddce2 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 7fddce2 |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | 7fddce2 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
