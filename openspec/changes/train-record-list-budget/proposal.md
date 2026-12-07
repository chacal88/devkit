<!-- devkit-stage proposal result=passed attempt=1 commit=292674cc396d76c43ee300561a9763c6b41911d7 -->
# Proposal

Change: `train-record-list-budget` · Date: 2026-12-07 · Owner: the repository owner · PRD / tech spec: n/a
(sources: `requirements.md`, attempt 1; the roadmap line in `openspec/roadmaps/train.md`; `design.md`;
`release.md`). Script: `devkit-lite`, flow 3 (the owner approves the plan, ADR 0052). Plan base:
`292674cc` (on `main` `a272fc01`, train 86).

## Why

ADR 0047 decision 5 bounds the two lists of a train record that name items one by one, the TAP files not
kept and the reports not read, to 4,000 characters per list and owner. A red train with many leavers
therefore grows by up to 8,000 characters of names per owner with no record-wide limit; since
`train-record-body-bound` only the body handed to `gh` is cut, and the record file itself keeps growing.
The owner queued the single budget as the roadmap line's option that "amends decision 5 and the
delivery-train spec" (A-1).

## What Changes

- `plugins/openspec/hooks/train-loop.mjs`: a constant `NAMES_TEXT_CHARS = 12000`, one budget per record
  spent by both lists of every owner together, in the order the record writes them (A-2). The per-list
  limit of 4,000 characters stays and applies first; the record's budget applies on top of it, with the
  same measure (the written items joined by their separator, label and count excluded).
- The budget is a new field `names` of the `budget` object that `writeTrainRecord` already builds and
  hands to `renderDetails` (today `{ left }`, A-4). A `budget` without `names` applies only the per-list
  limit, as today. `namesWithin`, `restOfList`, `tapsNotKept` and `reportsNotRead` take that object.
- Whole items only. An owner whose budget is spent still writes its list line, with the count of items it
  does not name and `(the record's limit of 12000 characters)` (A-3); a list cut by its own limit keeps
  `(the list's limit of 4000 characters)`.
- A record rewritten by `depart --update` keeps its earlier sections as raw text (ADR 0047, the
  `train-failure-record` rule D-8): the names that raw text already writes spend the budget first, as
  decision 5 already says of the failing-test text ("the kept raw text included"). A new reader,
  `listedChars`, measures them (design D-3).
- Texts: ADR 0047 decision 5 (the owner's amendment, task 1.7, written only after the coordinator relays
  the owner's acceptance), the `delivery-train` requirement "The lists of names the record holds are
  bounded" (delta), and the red-train paragraph of `docs/openspec-flow.md`.
- Not changed (A-6): `bodyOf` and `BODY_CHARS`, the 40,000-character failing-test budget, the 20-file and
  50-test limits, the TAP file names, `parseTrainRecord`, `readFailureDetails`, the failure tails and every
  other section of the record.

## Acceptance criteria

- AC-1: A record of ten owners that each leave 4,000 characters of TAP names not kept and 4,000 characters of reports not read writes those two kinds of list, together, in at most 12,000 characters (the measure of A-2), and still holds every owner's `Failure of` section and its `## Left` row.
- AC-2: An owner reached after the budget is spent writes its list line with the count of items not named and `(the record's limit of 12000 characters)`; an item is never cut in the middle.
- AC-3: At the budget's edge: lists that take 11,999 and exactly 12,000 characters are written whole; one that would take 12,001 loses its last whole item to the count.
- AC-4: A record with one owner whose lists each take 4,000 characters or less, and total 12,000 or less, is written exactly as before (the existing scenarios of the per-list limit stay green); `renderDetails` called with a `budget` that has no names field behaves as before.
- AC-5: ADR 0047 decision 5 and the delivery-train spec say the record-wide budget, with a WHEN/THEN scenario for AC-1 and AC-3; `openspec validate --strict` and `python3 scripts/check.py` pass.
- AC-6: `delivery-train-archives.test.mjs` has a case with ten owners that fails without the change and passes with it.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `delivery-train`: the requirement "The lists of names the record holds are bounded" gains the
  record-wide budget of 12,000 characters, the wording of a list that budget cuts, and the kept raw text
  spending it first; its two per-list scenarios stay, and three scenarios are added (ten owners, the
  budget's edge, a kept run section).

## Impact

- `devkit-openspec` (`plugins/openspec/hooks/train-loop.mjs`): one constant, one reader, the four list
  helpers and `renderDetails` take the record's budget, `writeTrainRecord` builds it. Patch release
  (`release.md`).
- Tests: `plugins/openspec/hooks/delivery-train-archives.test.mjs` gets the new cases (the
  `renderDetails` and `writeTrainRecord` unit cases, AC-6); `plugins/openspec/hooks/delivery-train-next.test.mjs`
  gets a fixture edit only: its `train-record-body-bound` test builds a record past 65,536 characters out
  of three leavers' 24,000 characters of names, which the budget brings to 12,000, so its failure tails
  carry the missing length instead (design T-5). `scripts/test-map.json` maps both files to
  `train-loop.mjs` in `files` and `direct`; no test or script is added or moved, so the map is not edited.
- Docs: `docs/openspec-flow.md` (one sentence of "A red train"), ADR 0047 decision 5 (after the owner's
  acceptance), `openspec/specs/delivery-train/spec.md` through the delta at the archive.
- Decisions cited: ADR 0047 (decision 5, amended here); ADR 0022 (decision 5, the record is the train's
  durable record); ADR 0034 (the release note: no version bump here); ADR 0036 and ADR 0037 (the gates);
  ADR 0052 (the owner's plan approval on flow 3).
- Decision inherited and settled: the owner accepted the in-place amendment of ADR 0047 decision 5 on 2026-12-07 (`Sim, no lugar`, relayed by the coordinator); task 1.7 writes it.
- Dependencies: `train-record-body-bound` (delivered; `bodyOf` stays as is). The open roadmap line
  `train-record-failures-first` also edits the record's failure sections; whichever lands second merges
  the base and re-reads `writeTrainRecord` (design, risk R-3).
