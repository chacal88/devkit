Verdict: rejected
Commit: 6bfee5de488da086b4800495813dcc8ae3fec2d5

## Coverage analysis — panel-readable-roadmap (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/roadmap-loop.mjs:2950 — [5] Held place on the outside path: no test has an unlisted change that another machine claims and a run file holds (R-16 covers only the roadmap line `aaa`), so with `held: new Set()` at this call `status --board` would list that change in `outside` as an unmerged branch of the other machine and no test goes red, although the change-state spec conditions that row on no run file holding a place; write in: plugins/openspec/hooks/roadmap-board.test.mjs, section readable R-16 (`awayRepo(['loose'])` plus `writeRunFile(..., { occupied: { loose } })`, assert the outside row has `machine` null).
- [nit] plugins/panel/hooks/roadmap-panel.ts:210 — [4] No test gives a state error to an outside row: dropping `errorRows(v, row.id, ...)` there stays green, and a session on an unlisted change whose state read failed would show its row as `em andamento` with no error line above it (design D-8 row 2); write in: plugins/panel/hooks/screens.test.tsx, S-9, with `errors.states.loose`.
- [nit] plugins/panel/hooks/register.tsx:52 — [4] No test protects the view atom's shape bump to `panels-2`: with `panels-1` restored every test stays green, and a view stored by the previous pane (no `openLines` or `outsideLines`) would reach `selectedOf`/`listsChange` and throw after a reload; write in: plugins/panel/hooks/panel.test.tsx, if the harness can seed an old-shape view.
- [nit] plugins/panel/hooks/roadmap-panel.ts:235 — [3] The banner's warning tint and the drawn chip colours are not asserted: removing `warn` when changes wait, or swapping entries of `TONE` (rows.tsx:61), stays green because tests read only the row's `tone` value and the text form; write in: plugins/panel/hooks/panel.test.tsx beside P-7 (`backgroundColor` of the banner box with one change waiting).
- [nit] plugins/panel/hooks/panel.test.tsx:84 — Impossible fixture: `boardWith` defaults `total` to 1 while `left` counts every listed line, so the tests at lines 675 and 750 pin `Faltam 2 de 1` / `2 left of 1`, a state `boardJsonOf` cannot print; default `total` to at least `left`.
- [nit] plugins/panel/hooks/register.tsx:371 — [2] `status roadmap <name>` on a board with no roadmap has no test and prints the refusal with an empty list of names (evidence.md records it as unchecked); write in: plugins/panel/hooks/panel.test.tsx, P-6.
- [praise] plugins/openspec/hooks/roadmap-board.test.mjs (section readable) — The seams from data file, roadmap file, claim and run file to the printed board are asserted through `status --board`, the text board and `next`/`status --json` (R-10, R-12, R-14 to R-18), and both real runs cross producer and pane.

In-scope surfaces: plugins/openspec hooks (the status boards; `node --test` through scripts/test-suite.mjs), plugins/panel (`claude plugin test`), scripts/test-map.json.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; mutation runs: 0, no test run in this stage):

- `statusBoard` to `boardJsonOf` (names, roadmap markdown) → R-12
- `statusBoard` to `outsideJsonOf` (`dayOf`, `away`) → R-13, R-14; (`held`) → gap F1
- `collectRoadmap` `claimsPlace`: on for both boards → R-14, R-15; off for runs → R-17; held place on a roadmap line → R-16
- `boardPlaces` away row of another roadmap → R-15
- `parseBoard` new keys → M-1
- `register.tsx` pick, session and `status roadmap <name>` → P-1, P-2, P-5, P-6
- `roadmap-panel.ts` state words, unfolded forms, apart rows, delivered row, outside block → S-4 to S-9; outside row error line → gap F2
- `rows.tsx` press and choices drawing → P-7, S-6; colours → gap F4
- no `hostname` on opening → P-4
- view atom shape → gap F3

Recorded gate results (read from evidence.md, not rerun): panel 436 pass; `--own-files` 88 files, 6069 pass, 0 fail. The five mutations in proof/mutations.txt each failed their named test.

### Well covered

- What is left of a roadmap: one test per kind of line (R-1 to R-9), the file's own count (R-10) and the count line's forms (S-3).
- Hostile data files and leads: board-reads.test.mjs B-1 to B-4; commit day and its failures: B-6.
- A claim by another machine: every row of the away table (B-5) and the not-moved cases on real repositories (R-16).
- The pane's choice and selection order, including the conflicting cases: M-3, P-1.
- Banner counting, an id once: M-2.

### Summary
- 6 findings (0 blocking, 1 important, 5 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
