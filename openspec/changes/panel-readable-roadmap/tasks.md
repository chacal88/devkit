<!-- devkit-stage tasks result=passed attempt=4 commit=9459c35a00d98fe3850df69bc1e85d27572e967d -->
# Tasks

- Change: `panel-readable-roadmap` · Date: 2026-12-28 · Owner: the repository owner
- PRD / tech spec: n/a ([proposal.md](proposal.md), [design.md](design.md))

**The plan's files.** After the plan approval no plan file, this one included, is edited, but for ticks: each
task's box is ticked here when the task is done, and the loop reads the ticks here. A tick does not make the
approval stale; any other edit of a plan file does.

**Who does what.** A task that starts with `Conductor:` is the conducting session's; the implementer gets the
others. The implementer commits nothing. The conducting session commits each phase after its gate, and commits
the files under `openspec/` before the gates of phases 4 and 5, since `--own-files` does not see an uncommitted path
there.

**How the tests run.** Every test file runs through `node scripts/test-suite.mjs`, never a bare `node --test`,
as a background command of the tool. The panel's tests run with `claude plugin test plugins/panel`; before the
first run `claude plugin test --help` prints `Run a mod's tests`. The suite never runs whole here; the train
runs it. In each phase the tests of a task are written and seen failing before the task that makes them pass.

**Proof files.** A file under `openspec/changes/panel-readable-roadmap/proof/` holds only the lines its task
names (test result lines, the `selected` lines, the `suite:` line, an exit line), never a raw log. Before it is
committed, home paths are `~`, a machine's name is `linux-box` or `another machine`, and
`grep -nE '/Users/|/home/'` on it prints nothing.

**Not in any task.** No version, CHANGELOG, catalog or ADR number: the delivery writes them from
[release.md](release.md). No line is added to a roadmap.

**Ordering rules.** Where the design says "first match wins" or that one fact wins over another, the test named
below holds both facts at once and names the winner: B-2, B-4 and R-12 (the names), B-5 and R-16 (a held place),
M-2 (the banner), M-3, P-1 and P-6 (the selection), S-4 (the state words). Tasks 4.1 and 4.2 show each rule on a
real run too; the four pairs no run can hold are in the design, "The real runs".

Test ids (B-, R-, M-, S-, P-) are those of [design.md](design.md), "The tests of each criterion's variants".

## 1. The board's count and names (phase 1)

- [x] 1.1 Tests B-1 to B-4 and B-6 in the new `plugins/openspec/hooks/board-reads.test.mjs`, with the comment
  that names their invariant, layer and suite, and one row per case of D-2, D-3 and D-4 of the design. B-2 has
  two leads before the first round, and B-4 a data file's text and a lead for the same line and the same
  roadmap. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/board-reads.test.mjs` fails on them.
- [x] 1.2 `plugins/openspec/hooks/board-reads.mjs`: the lead of a line and of a roadmap file (D-2), the names of
  a language with their fallback (D-3), and the day of a branch's last commit (D-4), each by its rule in the
  design; git only through the pack's git seam. In the same task `scripts/test-map.json` gains the module's and
  the test's entries under `files` and `direct`, and the new test under the `files` entry of
  `plugins/openspec/hooks/roadmap-loop.mjs`. Check: B-1 to B-4 and B-6 pass, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs plugins/openspec/hooks/git-seam.test.mjs`
  passes. The gates run those two scanners again, since a test file under `plugins/` in the change's own files
  selects every entry of the map's `scanners`; here they answer before the gate.
- [x] 1.3 Tests R-1 to R-13 and R-18 (AC-2, AC-3, AC-4) in a section `readable` of
  `plugins/openspec/hooks/roadmap-board.test.mjs`, one test per kind of line for R-1 to R-9; R-12 has a
  line and a roadmap with both a lead and data-file texts. `ROADMAP_KEYS`, the T-20 path list and every exact
  non-empty `outside` row (`anon`, `looseRow` and its uses, `loose`, `off`, `yes`, `zzz`) take the new keys, and
  so do the two exact `outside` rows of `zzz` in `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`,
  test `change-state-other-machine AC-2 AC-3 an outside change open only on another machine ...` (design,
  "Existing tests"). Check: the new tests and the edited rows fail, and no expected text of `/devkit status` is
  edited.
- [x] 1.4 `plugins/openspec/hooks/roadmap-loop.mjs#boardJsonOf` prints `left`, `title`, `about` and `openLines`,
  `#outsideJsonOf` prints `lastCommit` on every row, and `#statusBoard` passes the names and the days (D-1, D-4).
  `plugins/panel/hooks/fixtures/board.ts` gains the same keys, with a title, a description and a text on at
  least one line, one roadmap with `about` null and a header comment that says what is composed. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs plugins/openspec/hooks/roadmap-named-readers.test.mjs`
  passes, the last file with no edit.
- [x] 1.5 The texts of D-12: the leads of the 13 open lines and the name and sentence of the six roadmaps in
  `openspec/roadmap.md` and `openspec/roadmaps/{compozy,coordinator,panels,suite,train}.md`, with no other word
  of a line changed, and `openspec/roadmaps/titles.pt-BR.json` and `openspec/roadmaps/titles.en.json`. Check:
  `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR`, and again with `--lang en`, gives
  no open line a null `title` or `description`, no roadmap a null `title` or `about`, an empty `invalid`, and
  each `left` equal to `grep -c '^- \[ \]'` of its file; `grep -c '^- \['` of each file gives what it gives on
  `origin/main`; and both data files hold the same 13 ids.
- [x] 1.6 `docs/openspec-flow.md`, "Grouping changes: the roadmap": the lead of a line and of a roadmap, the
  data file with its shape, what a line without them shows, and that nothing requires them (AC-3, AC-4). Check:
  its example is the design's form, and `python3 scripts/check.py` passes.
- [x] 1.7 Gate: `claude plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`;
  AC-2, AC-3 and AC-4 on the board.

## 2. A line another machine claims (phase 2)

- [x] 2.1 Test B-5 in `plugins/openspec/hooks/board-reads.test.mjs`, one row per case of D-5's table, and tests
  R-14 to R-17 (AC-8) in `plugins/openspec/hooks/roadmap-board.test.mjs`, on a clone that holds a worktree of a
  change whose claim on `origin` names another machine, with the run files each case needs. B-5 and R-16 have a
  case where another machine's claim and a held place are true at once, and it stays here. Check: B-5, R-14 and
  R-15 fail before 2.2 for the roadmap lines and the JSON `outside` row; the rest of R-15, R-16 and R-17 pin
  what must not move, the text row of a change no roadmap lists and the text of a project with only a named
  roadmap among them.
- [x] 2.2 The rule in `plugins/openspec/hooks/board-reads.mjs`; the option `claimsPlace` of
  `plugins/openspec/hooks/roadmap-loop.mjs#collectRoadmap`, off by default; the row of an away line of another
  roadmap in `#boardPlaces`; the row of an away change no roadmap lists in `#outsideJsonOf`, from the outside
  claims `#statusBoard` already has; `#statusBoard` and `#statusCmd` pass the option. No `gh`, `git ls-remote` or
  SSH call is added, and no other function of that file is edited (design, "The sibling branch"). Check: B-5 and
  R-14 to R-17 pass, `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named-readers.test.mjs plugins/openspec/hooks/roadmap-board-gh-once.test.mjs`
  passes with neither file edited, and
  `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` shows hunks only in the functions listed
  there and the module's imports.
- [x] 2.3 The mutations of the design on this side: `left` counted from the class, the away rule without its
  run-file part, `claimsPlace` on by default. Make each, see its named test fail, revert it. Check: the
  test's fail line of each is in `proof/mutations.txt`, and `git diff` holds no mutation.
- [x] 2.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`; AC-8 on the
  boards.

## 3. The roadmap screen (phase 3)

- [x] 3.1 Tests M-1 to M-3 (AC-1, AC-2, AC-7) in `plugins/panel/hooks/model.test.tsx`; the existing label-table
  tests are M-4. M-2 has a change both in progress and waiting, and one in progress here and stuck on another
  roadmap, each counted once as waiting; M-3 has the picked roadmap, the session's and the one with most open
  lines all different. The `parseBoard`, `outside P-1` and `outside lines P-1` tests are edited or inverted as
  the design's `model.test.tsx` table says. Check: the new and the edited ones fail.
- [x] 3.2 `plugins/panel/types/index.d.ts` and `plugins/panel/hooks/model.ts`: `parseBoard` keeps `left`,
  `title`, `about`, `openLines`, `outsideLines` and `lastCommit`; the banner's figures (D-9); the order of the
  choices and the selection (D-7). Check: M-1 to M-3 pass.
- [x] 3.3 Tests S-1 to S-11 (AC-1 to AC-9) in `plugins/panel/hooks/screens.test.tsx`, in place of the
  tests the design's `screens.test.tsx` table lists as deleted, replaced or inverted; the ones it lists as
  edited take the new title and refresh label, and no other test of the file is touched. S-4 has a line on
  `linux-box` whose state waits for the owner, an archived and unticked line that is also in progress, and one
  with `machine` and `state` both null. Check: the new ones fail, and every test the table does not name passes.
- [x] 3.4 `plugins/panel/hooks/text.ts`: the labels of D-8 and D-9 in both tables, singular and plural, the usage
  line and the refusal of an unknown roadmap name (D-7), and
  `refresh` as `› Atualizar` and `› Refresh` (AC-10). Check: M-4 passes.
- [x] 3.5 `plugins/panel/hooks/rows.tsx`: the row kinds `press` and `choices`, the title's button without
  `plain`, and their text form (AC-5, D-10). Check: S-6's cases on a hand-made list of rows pass.
- [x] 3.6 `plugins/panel/hooks/roadmap-panel.ts#roadmapRows`: the screen in the order of D-8, with the state
  words, the unfolded forms and the outside block, and no round, group heading or empty group (AC-1, AC-3,
  AC-4, AC-5, AC-6, AC-7, AC-8, AC-9). Check: S-1 to S-11 pass.
- [x] 3.7 Tests P-1 to P-6 (AC-1, AC-3, AC-5) in `plugins/panel/hooks/panel.test.tsx`, with the fate the
  design's `panel.test.tsx` table gives each existing test: a press on a line becomes unfold then Open, the
  machine row and the `hostname` run go. In P-1 the session's change is a line of one roadmap and the person
  picks another. `plugins/panel/hooks/fixtures/remote-run.ts` gains the keys the parser reads. Check: they fail,
  and every test the table does not name passes.
- [x] 3.8 `plugins/panel/hooks/register.tsx`: the action `pick`, the atom `picked` cleared on opening, the
  drawing context without the machine's name, and the optional name of `status roadmap` with its description and
  argument hint (D-7). Check: P-1 to P-6 pass.
- [x] 3.9 Delete what D-10 lists from `plugins/panel/hooks/{roadmap-panel.ts,model.ts,rows.tsx,reads.ts,register.tsx,text.ts,look.ts}`
  and the tests of the deleted functions, which are the ones the design's three tables list as deleted (in
  `plugins/panel/hooks/{model,screens,panel}.test.tsx`), after a search of `plugins/panel/` by name for each. Check: a search
  for each deleted name finds nothing, and `claude plugin test plugins/panel` passes.
- [x] 3.10 The mutations of the design on this side: two rows of the screen swapped, the mark left out of one
  press. Make each, see its named test fail, revert it. Check: the fail lines are in `proof/mutations.txt`.
- [x] 3.11 `plugins/panel/README.md`, `docs/openspec-flow.md` ("The panel: devkit-panel") and
  `docs/coordination-design.md` (D-6), as D-13 says. The README and the flow page also name `status roadmap <name>`. Check: a search of the three for `who owes`, `quem deve`,
  `wagon`, `hostname` and `Now box` finds no sentence about the roadmap panel, and `python3 scripts/check.py`
  passes.
- [x] 3.12 The header line and the Note of D-13 on
  `docs/adr/0017-a-change-state-is-derived-in-one-place.md`, `docs/adr/0039-multi-roadmaps.md`,
  `docs/adr/0042-coordination-panels.md`, `docs/adr/0056-change-state-other-machine.md` and
  `docs/adr/0059-session-titles-show-stage.md`. Check: `git diff origin/main -- docs/adr` shows no removed line
  and no hunk inside a `## Decision` section.
- [x] 3.13 Gate: `claude plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`;
  AC-1 to AC-10.

## 4. The proof on the real roadmaps (phase 4)

- [x] 4.1 Conductor: real run 1 (AC-11, and AC-1, AC-2, AC-4, AC-7, AC-8, AC-9 on real data): the headless
  sessions of the design, "The real runs", in this worktree, in `pt-BR` and `en`, cases N-1 to N-8. Save
  `proof/real-run-pt.txt` and `proof/real-run-en.txt` (the text of `status roadmap`, `status roadmap panels`,
  `status roadmap suite` and `status roadmap nope`), and `proof/real-run-counts.txt` (each file's
  `grep -c '^- \[ \]'` beside the count each run printed: N-1). Check: each case has its line in its file; the six
  counts are equal in both languages; the redaction search prints nothing.
- [x] 4.2 Conductor: real run 2 (AC-1, AC-3, AC-4, AC-7, AC-8, AC-9): `proof/scratch-setup.sh` builds the scratch
  project of the design under `/var/tmp/d` (`mkdir -p /var/tmp/d` first), with a bare `origin` beside it and a
  `gh` that exits 1, and writes no path of this machine in itself. The sessions run in the worktree of `bsess`, in
  `pt-BR` and `en`. Save `proof/scratch-run-pt.txt` and `proof/scratch-run-en.txt` (C-1 to C-10: `status roadmap`
  and `status roadmap default`) and `proof/scratch-text.txt` (C-11 and C-12: the text and the JSON board). Check:
  each case C-1 to C-12 prints what the design's table says, one line per case with its id at the end of each
  file; a case that prints another thing is a defect to fix, never a table to edit; the redaction search prints
  nothing.
- [x] 4.3 Conductor: when a desktop session is at hand, open the pane once and record in
  `proof/desktop-look.txt` whether a press is outlined and whether a long title wraps; with none at hand, the
  file says "not seen". Check: the file exists. The mark's sign holds either way (AC-5).
- [x] 4.4 Gate: `claude plugin test plugins/panel && node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate panel-readable-roadmap --strict`;
  AC-1 to AC-11.
- [x] 4.5 Conductor: hand `proof/` to the pr-verifier, which writes `evidence.md` with one row per gate part,
  each selective part's `selected` and `suite:` lines, and one row per criterion. Check: every criterion AC-1 to
  AC-11 has a row.
- [x] 4.6 Conductor: before the pull request, run `node scripts/test-suite.mjs --own-files` on a simulated train
  head and record the `train head` row (ADR 0046). Check: the row is `pass`, with its `head` and `suite:` lines.

## 5. Review round 1 fixes (phase 5)

The findings and the fix of each are in [design.md](design.md), "Review round 1".

- [x] 5.1 Test in `plugins/panel/hooks/panel.test.tsx`: P-1 `the pick holds over a refresh, ...` (AC-1). After the
  refresh whose board has no `gamma`, a refresh with `gamma` back draws `BETA`, where the test expects `GAMMA`
  today; before that, a refresh whose board read fails keeps `GAMMA`. Its name and the block's invariant comment
  say so. Check: `claude plugin test plugins/panel` fails on this test, at the line of the roadmap's return.
- [x] 5.2 Tests S-9 in `plugins/panel/hooks/screens.test.tsx` (AC-7, AC-8), one per case of D-8's outside table and
  words: `loose`, with `machine`, `lastCommit` and `state` null and no state read (the row the board also gives a
  change begun under the previous script), is a `line` reading its id and `em andamento` / `in progress`, tone
  `running`, unfolds to nothing with its key in `unfolded`, and keeps a state error above it; the same row with the
  pane's own read is a press with Open; a row with a state whose own read failed is a press reading
  `em andamento` / `in progress` with no machine, the error above and no Open; `blocked` reads `espera você`, tinted, as `waiting-for-owner` does. The two
  existing tests that expect `› loose` or its unfolded id are edited. In `panel.test.tsx` the board of
  `AC-11 AC-14 read-only ...` gives the row `roadmap-run-preopens-sessions` a state entry, so its press stays in the sweep;
  `fixtures/board.ts` is not edited. Check: the all-null cases fail, and the other new ones pass.
- [x] 5.3 Tests in `panel.test.tsx`: P-6, `status roadmap alpha` on a board with no roadmap prints what
  `status roadmap` prints, `Este projeto não tem roadmap` / `This project has no roadmap` in it, in both languages; and
  `boardWith` defaults `total` to the larger of 1 and its `left`, with the two strings `Faltam 2 de 1` and
  `2 left of 1` now `Faltam 2 de 2` and `2 left of 2`. Check: of this task's edits only the P-6 test
  fails.
- [x] 5.4 Test R-16 in `plugins/openspec/hooks/roadmap-board.test.mjs` (AC-8), beside the rows of `not moved`:
  `awayRepo(['loose'])` with a run file of `default` that holds a place for `loose`; `outside` has one row, `loose`,
  with `machine` and `lastCommit` null and a state that is not null. Check: it passes with no product edit, as the
  gap is of tests: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs`.
- [x] 5.5 `plugins/panel/hooks/register.tsx`: `#readOnce` clears `picked` after it stores the view, when a board was
  read and does not list the picked roadmap (D-7); `#statusText` answers a name with the roadmap screen when the
  board lists no roadmap. The comments that say how long a pick holds, in this file and in
  `plugins/panel/types/index.d.ts`, say it too. Check: P-1 and P-6 pass.
- [x] 5.6 `plugins/panel/hooks/roadmap-panel.ts#outsideRow`: the plain line of D-8 for a row with no machine, no day
  and no state, its comment with it. Check: S-9 passes, and `claude plugin test plugins/panel` passes whole.
- [x] 5.7 `docs/openspec-flow.md`, the paragraph on `status --board`: `left`, `title`, `about` and `openLines` per
  roadmap; an `outside` row has `id`, `machine`, `phases`, `state` and `lastCommit`, and no longer "the keys of an
  `inProgress` row"; and a roadmap line another machine claims, with no place held here, is shown there on the JSON
  board and, with `openspec/roadmap.md`, by the text of `/devkit status`. `plugins/panel/README.md`: the choice is
  also cleared when its roadmap leaves the board, and an outside row with no machine, day or state has no press.
  The Note of `docs/adr/0042-coordination-panels.md` reads as the design's D-13 table has it. Check:
  `grep -c 'with the keys of an .inProgress. row' docs/openspec-flow.md` prints 0,
  `grep -c 'no who acts' docs/adr/0042-coordination-panels.md` prints 0, and `python3 scripts/check.py` passes.
- [ ] 5.8 Gate: `claude plugin test plugins/panel && node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate panel-readable-roadmap --strict`;
  AC-1, AC-7 and AC-8 after the fixes.
- [x] 5.9 Conductor: the mutation of R-16's outside row: `held: new Set()` in the call of `awayIds` in
  `plugins/openspec/hooks/roadmap-loop.mjs#statusBoard`. Make it, run
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs`, see 5.4's test fail, revert it. Check:
  its fail line and `suite:` line are appended to `proof/mutations.txt` as mutation 6, and
  `git diff -- plugins/openspec/hooks/roadmap-loop.mjs` is empty.
- [x] 5.10 Conductor: real runs 1 and 2 again on the head with the fixes, in `pt-BR` and `en`, as 4.1 and 4.2 say,
  replacing `proof/real-run-{pt,en,counts}.txt`, `proof/scratch-run-{pt,en}.txt` and `proof/scratch-text.txt`. Check:
  the checks of 4.1 and 4.2, N-1 to N-8 and C-1 to C-12, on files that name the new head.
- [ ] 5.11 Conductor: after the last commit of product code or tests, run `node scripts/test-suite.mjs --own-files` on
  a simulated train head again and replace `proof/train-head.txt` (ADR 0046). Check: it ends in a pass, with its
  `head` and `suite:` lines.
- [ ] 5.12 Conductor: hand `proof/` to the pr-verifier, which rewrites `evidence.md`: one row per gate part of 5.8,
  each selective part with its `selected` and `suite:` lines, the `train head` row, and one row per criterion.
  Check: AC-1 to AC-11 each have a row, and the rows name the new head.

## Workflow follow-up

- After the merge, the archive ticks `panels-owner-look` and `roadmap-panel-outside-lines` in
  `openspec/roadmaps/panels.md`, and removes nothing else from it.
- The retro, with the owner's answers, and what `proof/desktop-look.txt` leaves open.
- The owner opens the pane in the desktop app after both packs are updated.
