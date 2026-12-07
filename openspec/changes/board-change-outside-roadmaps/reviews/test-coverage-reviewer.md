Verdict: approved
Commit: e98227b1235fa760576b66a9d1f7db719120d9d8

## Coverage analysis — board-change-outside-roadmaps (1faf5682..e98227b1)

### Findings
- [nit] plugins/panel/hooks/panel.test.tsx:216-243 (seam register.tsx:111-117 rowStatesOf -> view.states -> owesCounts) — No mounted-pane test has an outside row whose board-carried state waits for the owner, so the who-owes line fed by rowStatesOf's outside loop is only proven with hand-built states in screens/model tests; dropping that loop would still leave P-10 green only on its draw and no-state-read asserts (the no-read assert does catch removal, so the residual gap is the owes figure).
- [nit] plugins/panel/hooks/register.tsx:115 — The `!rows.has(l.id)` dedupe between a board in-progress row and an outside row of the same id has no mounted-pane test (owesCounts dedupe is tested in P-17).
- [praise] plugins/openspec/hooks/roadmap-board.test.mjs (O-1, O-4, O-6, O-7, O-9, O-11, O-12, O-14, O-16, O-17) — Backend seams are caught end to end through status --board: the outside option wiring in statusBoard (O-1/O-4), listed set across roadmaps (O-7), ticked-but-unfinished (O-9), LoopUsageError/FlowUsageError survival and other errors still stopping with code 3 (O-11/12/14), no GitHub call for unfetched branches (O-6), additivity of collectRoadmap and groups (O-16/O-17).

In-scope surfaces: plugins/openspec (roadmap-loop.mjs, JSON board), plugins/panel (parser, model, roadmap panel, register), docs.
Blocking gaps (8-10 without a plan): 0
Seams checked: statusBoard outside:i===0 -> O-1/O-4 (status --board through main); listedIds -> O-7/O-9; collectRoadmap outside facts -> O-16 and O-11/O-12/O-14 (error paths); boardPlaces unlisted flag -> O-15; outsideJsonOf remote merge and dedupe -> O-4/O-5/O-6/O-8; sharedReads outsideClaims offline -> O-6; parseBoard outside -> P-1/P-2; owesCounts -> P-12..P-18 and P-19/P-20; outsideRows placement and keys -> P-4..P-8, P-11; rowStatesOf outside -> P-10 (no state --change for outside ids); docs sentence guard -> T-21; key-path contract -> T-20 with fixture (mutation runs: 0).

### Well covered
- Contract key paths of the new outside key are pinned by T-20 against the types file and the fixture.
- Additivity (AC-8): O-15, O-16, O-17 assert text board, collectRoadmap facts and every roadmap's groups are unchanged.
- Error-path survival and propagation of an unlisted change's next-action failure (O-11, O-12, O-14).
- Who-owes figures: each condition of owesCounts (owner, running, never read, other machine, archived, duplicate id, in-progress/stuck overlap, empty) has its own test, and P-20 pins that counts line, Now box and band are unchanged.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
