Verdict: approved
Commit: 6bfee5de488da086b4800495813dcc8ae3fec2d5

## Quality review — panel-readable-roadmap (round 1)

### Findings
- [nit] openspec/changes/panel-readable-roadmap/tasks.md:45-47 — Task 1.2 is ticked and reads as putting board-reads.test.mjs under roadmap-loop.mjs's entries (files and direct), but only the files entry has it (evidence.md discloses this; no coverage lost, the direct entry of board-reads.mjs runs it). Fix: say 'under the files entry' in the task, or note the deviation beside it.
- [nit] plugins/panel/hooks/model.ts:174 — The banner can read 'Nothing waits for you' while a local row outside the roadmaps reads 'waits for you' just below (S-9 pins both; the removed who-owes line counted it). It follows the approved spec and mock, so follow-up for the owner: count local outside rows, or word the banner as roadmap-only.
- [nit] plugins/panel/hooks/register.tsx:372 — With a board that holds zero roadmaps, `status roadmap x` prints 'This project has: .' with an empty list (evidence.md notes it is untested). Fix: fall back to the no-roadmap screen when names is empty.
- [nit] plugins/panel/hooks/roadmap-panel.ts:176 — With no archived id and only ticked lines, the unfolded delivered row says 'The other 2 are on the row...' with nothing before it to be 'other' than. Fix: a wording without 'other' when archived is empty.
- [nit] plugins/panel/.claude-plugin/plugin.json:4 — The pack is still described as showing 'every roadmap's board' (also .claude-plugin/marketplace.json, README.md:14, docs/catalog.md), though the panel now draws one roadmap at a time. Fix: reword in the manifest and regenerate the catalog, now or with the next manifest edit.
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:812 — The away rule is opt-in (claimsPlace) for the two status boards only, so what a run drives is untouched, and R-17 plus mutation 3 show the test fails if the default flips.
- [praise] plugins/openspec/hooks/board-reads.mjs:44 — The data file is read through own-key lookups with every hostile shape degrading to absent, and B-3 tables them, __proto__ and constructor included.

### Acceptance
- Real output exists: proof/real-run-pt.txt and real-run-en.txt (head 8f0122d0, the last product code) show the six counts equal to real-run-counts.txt, one roadmap at a time, sentences, titles, states in words and the claimed line on the other machine; scratch-run-pt.txt, scratch-run-en.txt and scratch-text.txt cover the line states, the session's roadmap and the text board.
- Gates as recorded: the last --own-files gate 88 files, 6069 pass, 0 fail; panel 436 pass, 0 fail; train-head.txt passed.
- Not demonstrated: the desktop surface (button outline, title wrapping), as proof/desktop-look.txt says; the text form and the tests carry AC-5.

### Checked and not raised
- Away lines of other roadmaps: the roadmap name lookup cannot miss (same filter as otherIds) and they carry no JSON group.
- Away unlisted changes: a claim with `placed` null has no machine, so no outside row is dropped from both lists.
- An outside row with both machine and lastCommit null is drawn as a press; reaching it needs a failed local git read, already noted in readiness.md.
- look.ts is unchanged under task 3.9: its two unused colours were not used by these screens before the change.

### Summary
- 5 findings (0 blocking, 0 important, 5 nit) + 2 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
