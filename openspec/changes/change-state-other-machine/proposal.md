<!-- devkit-stage proposal result=passed attempt=1 commit=57d1def4f6a68abfe6cf6dbea63ccec45470d397 -->
# Proposal

Change: `change-state-other-machine` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md), grill passed, assumptions A1 to A6; ADR 0042's
consequence "the probe's object, out of scope"; [release.md](release.md); [decisions.md](decisions.md)).
Script: `devkit-lite`; the how is in [design.md](design.md) (D-1 to D-10, the test table) and the steps
in [tasks.md](tasks.md). Plan base: `57d1def4` on `main` `39087e63` (train 78); no fetch was made for
this plan. Task 1.1 merged `origin/main` `64de2284` (train 82, with `board-change-outside-roadmaps`):
merged head `23d7bd2c`. Revised on 2026-12-07 (the coordinator, as the owner's delegate, approved; the owner
accepted the ADR's second amendment): the probe computes a state only for the changes its machine claims
on `origin` or holds a place for (AC-1, design D-1), after the real run measured one change's state at
about 10 s under load (the first real run, its lines kept in `proof/base-probe-timeout.txt`). Revised
again on 2026-12-07 (the coordinator, as the owner's delegate): the selected changes' states are read in
one call, and a failure of that read makes every `state` null, as the accepted ADR's decision 1 and its
consequence say word for word; per-change isolation is a candidate follow-up. Third revision of
2026-12-07 (the coordinator, as the owner's delegate): the cost bound AC-7, from the loaded timing of
`proof/timing-loaded.txt`; the probe's 15 s limit stays as context.

## Why

A change open only on another machine reads `open on <machine>` on the JSON board and in the panels,
with no stage, no dots and no time, although that machine already answers a probe over SSH for every
board read (`status --json`, remote-worker D-4 and D-6). Its answer carries the change's place in words
and icon, not its state entry, so the board has nothing to draw from. ADR 0042 accepted the gap as "the
probe's object, out of scope"; this change fills it with the one entry the state command already
derives (ADR 0017 decision 1).

## What Changes

- `roadmap-loop.mjs status --json` gains, per change, a `state` key after `waitsForPlace`. For a change
  this machine claims on `origin` (the claim's machine is `thisMachine()`) or that is placed here (its
  id in the `occupied` record of one of this clone's run files), it is the entry `change-loop.mjs state`
  prints for that change (one `stateEntries` call for all the selected ids, through a new `ids` option
  of `stateEntries`), with `root` null; every other change prints `state: null`, so the probe computes
  no state another machine never asks it for. When that one read fails, every `state` is `null` (ADR
  [change-state-other-machine] decision 1), `status --json` still exits 0 and the four other keys are
  unchanged.
- `change-loop.mjs`'s exported `stateEntries` gains an `ids` option: the entries of those ids, in that
  order, with the run files and roadmaps read once, as for one `id`; its other callers are unchanged.
- `roadmap-loop.mjs status --board`: an in-progress row open on another machine carries, as `state`,
  the entry that machine's probe answered for the change, less `stageResults` and with `root` null;
  `null` when the machine did not answer, did not list the change, or answered with no `state` (an
  older devkit-openspec). One shared rule (`rowStateOf(f, p, lang, local = f)`, whose fourth parameter lets `outsideJsonOf` give its
  rows' own facts, `f.outsideFacts`; a claim with no machine name takes that local branch and stays
  `null`; tests B8 and B9) gives the state of every row, the rows of the
  board's `outside` key (the changes no roadmap lists, added by the merged sibling
  `board-change-outside-roadmaps`) included: an `outside` row open on another machine carries its
  machine's answer the same way, and an `outside` row of this clone keeps its entry. Rows of this clone,
  the text board, `entriesOf` and the asking of the machines are unchanged.
- The roadmap panel draws such a row from its own `state`: `aberta em <machine>` followed by the stage,
  who acts, the stage count, the dots and the time, with no press and no Open row; with no state,
  today's row; a row of the `outside` block open on another machine is drawn the same way. The Now box,
  the counts line, the owes line and the band keep reading only the states of this clone's rows, so a
  remote row never counts as waiting for the owner (an `outside` row on another machine stays among the
  agents of the owes line, whatever its state).
- A decision record, ADR [change-state-other-machine] (status `proposed`, numbered at the merge, ADR
  0034), amends ADR 0042 decision 2 and its consequence; `decisions.md` lists it.
- Documents: `docs/openspec-flow.md` ("Other machines", "What it reads"), `plugins/panel/README.md`
  (lines 20 and 32), the comment of `PanelsInProgress` in `plugins/panel/types/index.d.ts`.
- `release.md`: `devkit-openspec` minor, `devkit-panel` minor.

Non-goals (requirements, Out of scope): a press, an Open link or a change panel for a change of another
machine; any edit of the text board's row, the claim on `origin`, the `machines` setting or the way the
probe is asked (`askMachines`, `machine-probe.mjs`); the stage results of a remote change in the
panels; the change panel or stage detail of a remote change.

The JSON board and the probe are contracts between packs (ADR 0042 decision 2); both changes are
additive keys or values, and an older reader or an older answer keeps today's drawing (AC-3, AC-5).

## Acceptance criteria

- AC-1: `roadmap-loop.mjs status --json` prints, for each change this machine claims on `origin` or that is placed here (a place held for it in one of this clone's run files), a `state` key holding that change's state entry as the `state` command prints it, with `root` null, and `state` null for every other change; when the states cannot be read, every `state` is null, and the other keys of each entry (`id`, `where`, `icon`, `waitsForPlace`) are unchanged.
- AC-2: In `status --board`, an in-progress row open on another machine whose machine answered with a `state` carries that entry in its `state`; the entry has no `stageResults` and a null `root`, as a row of this clone has no `stageResults`.
- AC-3: A row open on another machine whose machine did not answer, or answered with no `state`, has `state` null, and the board is otherwise the same as before.
- AC-4: A row of this clone is unchanged: its `state` is still built from its own action, and no ssh probe is made for it.
- AC-5: The pane draws a row open on another machine that carries a state with its stage title, who acts, the stage count, the dots and the time the state began, and the words `open on <machine>`; it draws no press and no Open link. With no state it draws the row of today.
- AC-6: The Now box and the counts of who owes the owner ignore a row open on another machine.
- AC-7: Per selected change (a change the probe computes a `state` for, AC-1), the branch's `roadmap-loop.mjs status --json` adds at most 8 cpu-s (user plus sys), 400 git calls and 6 gh calls over the base's `status --json` on the same repository, measured as one back-to-back pair of the two commands with the load recorded; the git and gh call counts decide, the cpu-s is recorded beside them. A probe on a machine with n selected changes costs the base plus n times that. The real run of task 1.6 records each pair and states pass or fail for each of the three figures.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-coordination`: two ADDED requirements, "The probe carries the state of the changes its
  machine holds" (AC-1, one scenario per side of its rule) and "The probe's states cost a bounded amount
  per change" (AC-7, one scenario); the
  MODIFIED requirement "The status command prints every roadmap's board as JSON" (its text as
  `change-state-stage-results` left it, a remote row's state added, the scenario "The state entry on
  an in-progress row" no longer saying a remote row is always null, four scenarios added for AC-2 to
  AC-4); the MODIFIED requirement "The status board names the roadmap of a named roadmap's open change"
  (its last sentence, "`status --json` SHALL be unchanged", now says that rule leaves `status --json`
  as it is; scenarios kept); the MODIFIED requirement "The JSON board lists the unfinished changes no
  roadmap lists" (the sibling's text, a sentence on an `outside` row open on another machine, its
  scenario "A change open only on another machine" narrowed to no machine answering, one scenario
  added); the MODIFIED requirement "The outside list leaves the text board and the roadmaps' boards as
  they are" (the sibling's text, its scenario "The roadmaps' groups" narrowed to no machine asked).
- `devkit-panel`: five MODIFIED requirements. "A line under In progress shows the change's stages and
  who acts" (a remote line draws from its row's state; the scenario "Another machine" names a row with
  no state; two scenarios added for AC-5 and AC-6); "A line under In progress and the Now box show how
  long the change has been in its state" (a remote line's time from its row's state; the scenario "No
  time known" names a remote row with no state; one scenario added); "A card of this clone names its
  machine and opens its change" (the scenario "A card on another machine" names a row with no state;
  one scenario added); "The roadmap panel draws the changes outside the roadmaps" (the sibling's text, a
  remote row drawn with its state; its scenario "A change outside on another machine" names a row with no
  state, one scenario added); "The roadmap panel ends with who owes the next action" (the sibling's text,
  an `outside` change open on another machine among the agents whatever its state; its scenario "A change
  outside that is archived" names a row of this clone; one scenario added). The four requirements of the
  sibling's deltas are modified from its text, every sentence and scenario kept; the sibling's archive
  lands before this change's (design D-7).

## Impact

- `plugins/openspec` (minor): `hooks/roadmap-loop.mjs` (`statusJson`, a new `probeStates` that selects
  the changes this machine claims or holds a place for, a new exported `remoteStateOf` and `rowStateOf`,
  `boardJsonOf`'s `stateOf`, `outsideJsonOf`'s state, the imports of `stateEntries` and `runIndexOf`);
  `hooks/change-loop.mjs` (`stateEntries`' `ids` option only, test N1); tests in
  `roadmap-board.test.mjs`, `roadmap-loop-upfront-check.test.mjs` and `roadmap-named.test.mjs`
  (design.md, test table). `machine-probe.mjs` and `run-file.mjs` are not edited. The edit of
  `change-loop.mjs` makes the phase gates select that file's `direct` tests of `scripts/test-map.json`
  as well (the map is not edited: the key exists).
- `plugins/panel` (minor): `hooks/roadmap-panel.ts` (`inProgressRows`, a shared line builder),
  `types/index.d.ts` (a comment), a new capture `hooks/fixtures/remote-run.ts`, `README.md`, and
  `model.test.tsx`, `screens.test.tsx`, `panel.test.tsx`. `model.ts` (`owesCounts` included) and
  `register.tsx` are read, not edited (design D-5); `outsideRows` draws through `inProgressRows`.
- Docs: `docs/openspec-flow.md` (lines 328 and 362), the new ADR, `decisions.md`.
- Tests: no test file is added or moved under the suite's folders, so `scripts/test-map.json` is not
  edited; `plugins/panel/` is one prefix key of the map and covers the new fixture.
- Dependencies: `board-change-outside-roadmaps` landed first (coordinator's order, 2026-12-06; train
  82, PR 381; it adds the `outside` block, `outsideJsonOf`, `outsideRows` and `owesCounts`); task 1.1
  merged it at `23d7bd2c`, and its archive lands before this change's (four of this change's MODIFIED
  requirements start from its deltas). `change-state-stage-results` (archived 2026-12-06) gives
  `stageResults` and the canonical text of the JSON board requirement this plan modifies.
  `remote-worker` (archived) gives the probe and `askMachines`. Out of this change: the base's own `status
  --json` took 81.8 s under load on this repository, past the probe's 15 s limit
  (`proof/base-probe-timeout.txt`); that is a defect of `main`, named as a follow-up in tasks.md.
- Decisions cited: ADR 0017 decision 1; ADR 0020 decisions 2 and 7; ADR 0042 decisions 1 and 2, its
  consequence on a remote change; ADR 0053 decision 1 (the rows carry no `stageResults`); ADR 0034
  (release note, unnumbered ADR); ADR 0036 and ADR 0037 (gates); ADR 0041 (fake git); ADR 0046 (train
  head for a change that adds an ADR). New: ADR [change-state-other-machine].
- Open decisions inherited: none.

Exit criteria: the gates of tasks.md green (phase 1 `node scripts/test-suite.mjs --own-files --direct`
and `python3 scripts/check.py`; phase 2, the evidence gate, the panel's `plugin test`, `node
scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`, `python3 scripts/gen-catalog.py
--check` and `claude plugin validate .`); the real runs under `proof/`; `openspec validate
change-state-other-machine --type change --strict` passes.
