<!-- devkit-stage proposal result=passed attempt=1 commit=bec7b9be0d4e4adb79475433ad0068507f2f0211 -->
# Proposal

Change: `train-join-number-item` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), roadmap line `train-join-number-item` of
`openspec/roadmaps/train.md`, found by the archived change `adr-stale-number-lines`). devkit-lite has no
design stage: the how is in [tasks.md](tasks.md). Plan base: the branch at `bec7b9be`, opened on
`origin/main` at `9d6ed0cc`; no sibling change has merged since. Paths outside this folder are written in
backticks, not linked.

## Why

The delivery train's join (`numberRelease` with `merging: true` in
`plugins/openspec/hooks/release-merge.mjs`) renames an unnumbered record to `docs/adr/<NNNN>-<slug>.md`
and rewrites its citations, but leaves its header item `- Number: none; ...`, so every record numbered
by a train states that it has no number. Five records on `main` say so today; fixing them by hand
after each train repeats the work the archived change `adr-stale-number-lines` did.

## What Changes

- **The join writes the item.** When the join numbers a record whose header holds an item starting
  `- Number: none` (with its continuation lines, each indented by two spaces, up to the next line
  starting `- ` or the end of the header block), that whole item becomes one line:
  `- Number: <NNNN>, given by the delivery train at the join of change <id>`, plus ` (train <n>)` only
  when the checkout's branch is named `train/<n>`. Any other header form, an item outside the header
  block, and every record the join does not number stay as they are. The item holds no commit sha.
- **Where the branch comes from.** The join reads the branch with `git symbolic-ref --short -q HEAD`
  and nothing else. The train's departure joins in a detached scratch worktree before `train/<n>`
  exists (`joinHead` in `plugins/openspec/hooks/train-head.mjs`, `departTrain` in
  `plugins/openspec/hooks/train-loop.mjs`), so a departure writes the item with no train suffix; the
  suffix appears only where a join runs on a `train/<n>` branch. Passing the number from the departure
  would change two more modules and is left out (Open question 1).
- **The give-back.** A record the join wrote the item into is given back its original
  `- Number: none` item wherever the delivery reads a numbered record against the unnumbered one:
  (a) in the join and the step's merge path, step 2 of `numberRelease`, before the side's own numbered
  record is renamed back and numbered again; (b) in the train's `devkit-reviews` check, whose
  `release-edit` and `join-citations` items compare the renamed record with its unnumbered form. The
  D-20 give-back (`givenBackBySpan` and its merge-file path) and the D-18 masks are not changed: they
  serve the step, which writes no item.
- **The step stays as it is.** The step (`--assign`, `merging: false`) writes no item; tasks.md says why.
- Documentation: the `--merge` bullet and "A noted change on the train" in `docs/openspec-flow.md`.

Non-goals:

- **Separate data fix, needs the owner's word:** `docs/adr/0049-coordination-cleanup.md`,
  `docs/adr/0051-tick-firing-in-another-folder.md`, `docs/adr/0053-change-state-stage-results.md`,
  `docs/adr/0054-roadmap-run-preopens-sessions.md` and `docs/adr/0055-refused-marker-unwritable.md`
  still state `Number: none`. This change edits none of them; a test pins that the join leaves a
  record like them unchanged.
- No commit sha in the item; no change to the step's output, to `train-loop.mjs` or `train-head.mjs`,
  or to any other `Number:` form.

## Acceptance criteria

- AC-1: When the join numbers an ADR whose header holds `- Number: none; ...`, the item and its
  continuation lines read `- Number: <NNNN>, given by the delivery train at the join of change <id>`,
  with ` (train <n>)` when the branch is `train/<n>`.
- AC-2: A header that holds another `Number:` form, or none, is left as it is.
- AC-3: The give-back of the join returns the item to its original text, so a later merge sees no
  conflict on it.
- AC-4: A test in `release-merge.test.mjs` pins each of AC-1 to AC-3.

No behaviour changes outside the numbered record's header item and the train check's acceptance of
it: the step, a join of a head with no note, the branch's own `devkit-reviews` check and every other
file the join writes behave as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: the join that numbers a boarded change's ADR also writes its header `Number:` item,
  and gives it back before it numbers that record again.
- `reviews-check`: the train's own-commit rule accepts the item the join wrote in a record it numbered.

devkit-lite still fits: both deltas are one behaviour of the delivery train's numbering (what the join
writes, and the train check accepting it), nothing is hard to roll back, and no public contract,
secret or data model changes (Open question 2).

## Impact

- **Code**: `plugins/openspec/hooks/deliver-check.mjs` (the shared item helpers, and the train check's
  give-back behind a context flag only `trainOwnAccepts` sets) and
  `plugins/openspec/hooks/release-merge.mjs` (the write in step 3 and the give-back in step 2 of
  `numberRelease`).
- **Tests**: new tests in `plugins/openspec/hooks/release-merge.test.mjs` (AC-1 to AC-3) and in
  `plugins/openspec/hooks/delivery-train-after-citations.test.mjs` (the train check). No existing test
  changes: no test or fixture under `plugins/` or `scripts/` writes a `- Number:` item (tasks.md lists
  the search). No file is added or moved, so `scripts/test-map.json` is not edited.
- **Docs**: `docs/openspec-flow.md`. **Release**: [release.md](release.md), devkit-openspec patch.
- **Decisions cited**: ADR 0034 decisions 3 and 5 (the delivery numbers the record; the renamed record
  is the train's own work, which the check allows), ADR 0040 decision 1, ADR 0022. No new ADR: the
  item is part of the numbering ADR 0034 already decides.
- **Dependencies**: `adr-stale-number-lines` (archived). No open decision is touched.

## Open questions

1. The train suffix never appears on a departure (detached worktree). If the coordinator wants it
   there, the departure must hand the train number to the join (a `--train <n>` option through
   `joinHead`), a follow-up change on `train-loop.mjs` and `train-head.mjs`.
2. The change edits two modules (`release-merge.mjs` and `deliver-check.mjs`); the devkit-lite rule
   names "more than one module changes behaviour" as a reason for the `devkit` script. The plan keeps
   devkit-lite because the check change only accepts what the join writes; the coordinator may move it.
