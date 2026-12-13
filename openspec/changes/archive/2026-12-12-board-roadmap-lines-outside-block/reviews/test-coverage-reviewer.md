Verdict: approved
Commit: 5ac05632c092f5f1ad258261eec1276206f8ecfc

## Coverage analysis — origin/main...HEAD (board-roadmap-lines-outside-block)

### Findings
- [praise] plugins/openspec/hooks/roadmap-board.test.mjs (section 'outside lines', L-1 to L-5) — Both guards of the new condition in boardJsonOf have their own failing test (L-4 for the text-block guard, L-1 for the kind guard), and L-5 goes through status --board in en and pt-BR, comparing each text with the row status prints, with a named roadmap included.
- [praise] plugins/panel/hooks/model.test.tsx (P-1), plugins/panel/hooks/screens.test.tsx (P-2) — P-1 asserts that the fixture carries four rows before comparing the parsed boards, so the with/without equality is not vacuous; a parser that started copying outsideLines would turn it red.

In-scope surfaces: devkit-openspec (`roadmap-loop.mjs#boardJsonOf`), devkit-panel (board fixture and two tests, no source change), `docs/openspec-flow.md` (one clause)
Blocking gaps (8-10 without a plan): 0
Mutation runs by this reviewer: 0 (no test was run, as the round asked; the two recorded in `proof/mutations.md` were read).

Seams checked, each by reading the test and its assertion:

- `p.block === 'outside'` guard (`roadmap-loop.mjs:538`): caught by `outside lines L-4` (the run's end line on ticked id `t` would add a second row). `ticked`, `archived-unticked` and `previous` lines get no entry from `entriesOf`, so the run's end line is the only place outside the block that can carry one of their ids.
- Kind guard: caught by `outside lines L-1 (en/pt-BR)` (the `off` row would appear) and `L-5`.
- Each of the three kinds, `kind`, `text` per language and file order (t, p, d2 and tk, d1, p1): `L-1` and `L-5`, exact `deepEqual`.
- Row beside the group chain, not inside it (`archived-unticked` stays in `groups.archived`): `L-2`, `L-5`.
- Key always present, `[]` with none, `version` 1: `L-3`, `L-5` (`beta`), edited `T-7`.
- Path `status --board` to printed JSON, `previous` known through `collectRoadmap`, named roadmap: `L-5`; all three kinds on a named roadmap also in the real run (`probe`).
- Loop to panel fixture contract: the `T-20` key-path and key-set tests (red in `proof/red-run.md`). The default board's counts in the fixture add up (74 lines, 74 ids across groups and `outsideLines`), as do the other five.
- Panel ignores the key: `P-1` (parser) and `P-2` (drawn rows).
- Text `status` unchanged: the six `T-9` goldens; top-level `outside` unchanged: `O-1` to `O-17`; base-against-branch diffs in `proof/real-run.md`.
- The clause in `docs/openspec-flow.md`: prose, no test owed.

### Well covered
- AC-1 to AC-4 and both guards: `outside lines L-1` to `L-5`.
- AC-5: `outside lines P-1`, `P-2`.
- AC-6: `T-9` goldens, `O-*` tests and the real run's empty diffs.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 2 praise; open: none; fixed: none; refuted: none
