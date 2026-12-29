Verdict: approved
Commit: 7fddce2062a62a89bf14464f5e205606d1ab78c0

## Quality review — panel-readable-roadmap (round 2)

### Findings
- [nit] openspec/changes/panel-readable-roadmap/tasks.md:45-47 — Task 1.2 was ticked and read as putting board-reads.test.mjs under roadmap-loop.mjs's `files` and `direct` entries, but only `files` has it; fix: say 'under the `files` entry' in the task. · fixed in 4ab81b60920637d3d6f5f0e413da20c7979cc42e
- [nit] plugins/panel/hooks/model.ts:174 — The banner can read 'Nothing waits for you' while a local row outside the roadmaps reads 'waits for you' just below; it follows the approved spec (S-9 pins both), so a follow-up for the owner: count local outside rows, or word the banner as roadmap-only.
- [nit] plugins/panel/hooks/register.tsx (statusText) — On a board with zero roadmaps, `status roadmap x` printed 'This project has: .' with an empty list; fix: fall back to the no-roadmap screen. · fixed in 6e94ce8bf8d9affa3dd280102713e49aa5c9e531
- [nit] plugins/panel/hooks/roadmap-panel.ts:176 — With no archived id and only ticked lines, the unfolded delivered row says 'The other 2 are on the row...' with nothing before it to be 'other' than; fix: a wording without 'other' when archived is empty.
- [nit] plugins/panel/.claude-plugin/plugin.json:4 — The pack is still described as showing 'every roadmap's board' (also .claude-plugin/marketplace.json, README.md:14, docs/catalog.md), though the panel draws one roadmap at a time; fix: reword the manifest and regenerate the catalog, now or with the next manifest edit.
- [praise] plugins/panel/hooks/register.tsx:202 — The pick is dropped only after a board that was actually read lacks its roadmap, so a failed read keeps it, `selectedOf` stays pure, and P-1 pins the failed read, the drop and the roadmap's return in one test.

### Re-review scope
- Checked the previous findings and the lines changed in `6bfee5de..HEAD`. No new blocking finding in those lines.
- `register.tsx#readOnce`: the pick is cleared only when `board.value` is defined; a failed read keeps it (P-1).
- `roadmap-panel.ts#outsideRow`: a row with no machine, no day, no board state and no pane state is a plain line with no press; a row with either state keeps its press, and Open needs the pane's own state (S-9 in both languages).
- The `status --board` paragraph of `docs/openspec-flow.md` agrees with `outsideJsonOf`, `rowStateOf` and `remoteStateOf` on the row keys and on what a far row carries.
- `git diff 6e94ce8b HEAD` over the four product files changes comments only, as `evidence.md` says, so the real runs on `6e94ce8b` still describe the product code.

### Acceptance (read from saved output, no test run in this stage)
- Real runs 1 and 2, in pt-BR and en, on head `6e94ce8b`, with the six counts equal to `real-run-counts.txt`.
- Phase 5 gate: panel 446 pass, 0 fail; `--own-files` 88 files, 6072 pass, 0 fail (head `a0af2058`); train head passed on branch `c19781e5`, after which only files under `openspec/` changed.
- Mutation 6 (held places left out of the outside rows) failed the new R-16 case and was reverted, per `proof/mutations.txt`.
- Not demonstrated: the desktop surface (button outline, title wrapping), as `proof/desktop-look.txt` is cited by `evidence.md`.

### Summary
- 5 findings (0 blocking, 0 important, 5 nit) + 1 praise; open: F2, F4, F5; fixed: F1, F3; refuted: none
