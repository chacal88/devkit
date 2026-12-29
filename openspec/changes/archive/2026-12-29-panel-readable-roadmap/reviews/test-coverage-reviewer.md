Verdict: approved
Commit: 7fddce2062a62a89bf14464f5e205606d1ab78c0

## Coverage analysis — panel-readable-roadmap (re-review, 6bfee5de..HEAD)

### Findings

- [important] plugins/openspec/hooks/roadmap-loop.mjs:2950 — [5] Held place on the outside path: no test had an unlisted change that another machine claims and a run file holds, so `held: new Set()` at the `awayIds` call stayed green; write in: plugins/openspec/hooks/roadmap-board.test.mjs, section readable R-16. · fixed in 6e94ce8bf8d9affa3dd280102713e49aa5c9e531
- [nit] plugins/panel/hooks/roadmap-panel.ts:210 — [4] No test gave a state error to an outside row, so dropping `errorRows(v, row.id, ...)` there stayed green; write in: plugins/panel/hooks/screens.test.tsx, S-9. · fixed in 6e94ce8bf8d9affa3dd280102713e49aa5c9e531
- [nit] plugins/panel/hooks/register.tsx:53 — [4] No test protects the view atom's shape bump to `panels-2`: with `panels-1` restored every test stays green, and a view stored by the previous pane (no `openLines` or `outsideLines`) would reach `selectedOf`/`listsChange` and throw after a reload; write in: plugins/panel/hooks/panel.test.tsx, if the harness can seed an old-shape view.
- [nit] plugins/panel/hooks/roadmap-panel.ts:237 — [3] The banner's warning tint and the drawn chip colours are not asserted: removing `warn` when changes wait, or swapping entries of `TONE` (rows.tsx:61), stays green because tests read only the row's `tone` value and the text form; write in: plugins/panel/hooks/panel.test.tsx beside P-7.
- [nit] plugins/panel/hooks/panel.test.tsx:84 — Impossible fixture: `boardWith` defaulted `total` to 1 while `left` counts every listed line, pinning `Faltam 2 de 1` / `2 left of 1`, which `boardJsonOf` cannot print. · fixed in 6e94ce8bf8d9affa3dd280102713e49aa5c9e531
- [nit] plugins/panel/hooks/register.tsx:371 — [2] `status roadmap <name>` on a board with no roadmap had no test and printed the refusal with an empty list of names; write in: plugins/panel/hooks/panel.test.tsx, P-6. · fixed in 6e94ce8bf8d9affa3dd280102713e49aa5c9e531
- [praise] plugins/openspec/hooks/roadmap-board.test.mjs (section readable) — The seams from data file, roadmap file, claim and run file to the printed board are asserted through `status --board`, the text board and `next`/`status --json` (R-10, R-12, R-14 to R-18), and both real runs cross producer and pane.

In-scope surfaces: plugins/panel (`claude plugin test`), plugins/openspec hooks (`node --test` through scripts/test-suite.mjs; this range changes only their tests), and the plan and documents where they describe tested behaviour.

Blocking gaps (8-10 without a plan): 0

Seams checked in the lines changed since round 1 (by reading; mutation runs by this reviewer: 0, no test run in this stage):

- `register.tsx#readOnce` drops the pick when a read board no longer lists it -> P-1 (the roadmap's return draws `beta`, not `gamma`)
- the same, pick kept when the board read fails -> P-1 (timed-out read keeps `gamma`)
- `register.tsx#statusText`, a name on a board with no roadmap -> P-6, in pt-BR and en
- `roadmap-panel.ts#outsideRow`, no board state and no pane state -> S-9 (plain line, error above it, nothing unfolds), in both languages
- the same condition, pane state only -> S-9 (press with Open); board state only with a failed read -> S-9 (press, no Open, error above)
- held place on an outside row -> `readable R-16 not moved` for an unlisted change (proof/mutations.txt, mutation 6, records it failing)
- AC-11 AC-14 read-only sweep still presses the outside row's Open -> the added `change:roadmap-run-preopens-sessions` expectation
- cut limit of 120 inclusive, line text uncut -> the two new B-3 cases

No new finding in the changed lines. F3 and F4 stand as they were; both are nits.

Recorded gate results (read from evidence.md and proof/, not rerun): panel 446 pass, 0 fail; `--own-files` 88 files, 6072 pass, 0 fail.

### Well covered

- The pick's lifetime: held over a refresh and a failed read, dropped with its roadmap, cleared on opening again (P-1).
- The three shapes of an outside row with no machine and no day, in both languages (S-9).

### Summary
- 6 findings (0 blocking, 1 important, 5 nit) + 1 praise; open: F3, F4; fixed: F1, F2, F5, F6; refuted: none
