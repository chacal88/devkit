<!-- devkit-stage requirements result=passed attempt=1 commit=292674cc396d76c43ee300561a9763c6b41911d7 -->
# Requirements

## Request

> train-record-list-budget (after: train-record-body-bound) — found by train-record-body-bound (2026-12-06): ADR 0047 decision 5 bounds each name list to 4,000 characters per owner, so a record with many leavers still grows without a record-wide limit, and only the body handed to `gh` is cut; if a single budget for all the lists is wanted, it amends decision 5 and the delivery-train spec; its test: a record of ten leavers stays under one stated number of characters with every owner still named

## Assumptions

- A-1: The single budget is wanted: the roadmap line is the owner's queued request and names it as the option that "amends decision 5 and the delivery-train spec". The coordinator relays the owner's acceptance of that amendment of ADR 0047 decision 5 before the plan's approval.
- A-2: One record-wide budget, `NAMES_TEXT_CHARS = 12000`, is spent by the two lists that name items one by one: the TAP files not kept (`tapsNotKept`) and the reports not read (`reportsNotRead`), of every owner together, in the order the record writes them. The per-list limit of 4,000 characters stays and applies first; the record-wide budget applies on top of it, with the same measure (the written items joined by their separator, label and count excluded).
- A-3: Whole items only, as today. An owner whose budget is spent still gets its list line, which says how many items it does not name and why: `(the record's limit of 12000 characters)`. So every owner is still named in the record by its section and its `## Left` row, and no owner is dropped.
- A-4: The budget is a field of the object `renderDetails` already receives as its second argument (`budget`, one per record, built in `writeTrainRecord`, today `{ left }` for the failing tests). The new field is optional for a caller: a `budget` with no names field applies only the per-list limit, as today.
- A-5: The code is `plugins/openspec/hooks/train-loop.mjs` (`namesWithin`, `restOfList`, `tapsNotKept`, `reportsNotRead`, `renderDetails`, `writeTrainRecord`); the amended texts are `docs/adr/0047-train-failure-record.md` decision 5 and the requirement `The lists of names the record holds are bounded` of `openspec/specs/delivery-train/spec.md`; the tests go in `plugins/openspec/hooks/delivery-train-archives.test.mjs` (it holds the `renderDetails` cases, and `scripts/test-map.json` already maps it).
- A-6: Not changed: the body cut `bodyOf` (`BODY_CHARS`), the 40,000-character failing-test budget, the 20-file and 50-test limits, the TAP file names, `parseTrainRecord`, and the record's other sections. The failure tails (80 lines each) are not bounded by this change.

## Acceptance criteria

- AC-1: A record of ten owners that each leave 4,000 characters of TAP names not kept and 4,000 characters of reports not read writes those two kinds of list, together, in at most 12,000 characters (the measure of A-2), and still holds every owner's `Failure of` section and its `## Left` row.
- AC-2: An owner reached after the budget is spent writes its list line with the count of items not named and `(the record's limit of 12000 characters)`; an item is never cut in the middle.
- AC-3: At the budget's edge: lists that take 11,999 and exactly 12,000 characters are written whole; one that would take 12,001 loses its last whole item to the count.
- AC-4: A record with one owner whose lists each take 4,000 characters or less, and total 12,000 or less, is written exactly as before (the existing scenarios of the per-list limit stay green); `renderDetails` called with a `budget` that has no names field behaves as before.
- AC-5: ADR 0047 decision 5 and the delivery-train spec say the record-wide budget, with a WHEN/THEN scenario for AC-1 and AC-3; `openspec validate --strict` and `python3 scripts/check.py` pass.
- AC-6: `delivery-train-archives.test.mjs` has a case with ten owners that fails without the change and passes with it.

## Out of scope

- Bounding the failure tails, the `## Left` table or the whole record by one total of characters.
- Any change to `bodyOf`, the 65,000-character body, or the 40,000-character failing-test budget.
- A setting for the number: it is a constant of the departure, as decision 5 says of the other limits.
