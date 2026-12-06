<!-- devkit-stage requirements result=passed attempt=1 commit=44e649bb -->
# Requirements

## Request

> train-record-body-bound (after: train-failure-record) — found by the code-quality review of train-failure-record (2026-12-05): the 4,000-character name lists are bounded per owner, so a record with three leavers of some 1,500 failing files each reaches 67,582 characters, past the 65,536 of a pull request body; give the record one budget for the lists, or cut the body handed to `gh`; its test: a three-leaver record stays under 65,536 characters

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Confirmed by the coordinator under the owner's standing delegation, 2026-12-06 (no question to the owner: the request names the two options and the files settle the choice).
- The fix is one budget for the name lists, not a cut of the body handed to `gh`: the record file is the train's durable record, and a cut body would differ from it.
- In `plugins/openspec/hooks/train-loop.mjs`, `NAMES_LIST_CHARS` (4000, per list of an owner) is replaced by a record-wide budget `LISTS_TEXT_CHARS`, spent in record order by `tapsNotKept` and `reportsNotRead` through the `budget` object `writeTrainRecord` already passes to `renderDetails` (`budget.names`, beside `budget.left`). The lists the kept raw text of earlier owners holds spend it first, as D-9 does for the failing tests.
- A list the budget cannot name whole keeps its count line (`N more ... (the record's size limit of <LISTS_TEXT_CHARS> characters)`), as today; an owner after the budget is spent gets the count only.
- The numbers are chosen so that the record's whole text stays under 65,536 characters with three leavers: tests text 40,000 plus lists 8,000 plus the tails (80 lines each) and the tables.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: A record of three leavers, each with some 1,500 failing files beyond the TAP limit and unread reports, is under 65,536 characters; before the change the same input is 67,582.
- AC-2: The name lists of all owners of a record together name at most `LISTS_TEXT_CHARS` characters; the first owner is named in order, a later owner whose share is spent shows its count line only, and no owner's count is lost.
- AC-3: A rewrite of a record (an update after a red run) counts the lists its kept raw text holds, so the record's lists stay within the budget across rewrites.
- AC-4: A record with one leaver and a short list is unchanged, byte for byte, from what `writeTrainRecord` wrote before.

## Out of scope

- The failing-test text budget (40,000), the tails and the tables: their bounds stay as they are.
- Cutting the body at `gh`: the record is not cut at the call.
