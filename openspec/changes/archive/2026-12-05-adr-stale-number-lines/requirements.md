<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] adr-stale-number-lines (after: adr-0039-number-line) — found by adr-0039-number-line's plan (2026-12-04): `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`, `docs/adr/0037-fast-suite.md`, `docs/adr/0038-fast-suite-own-files-by-content.md` and `docs/adr/0044-helper-conductor.md` (a second `Number:` item) are numbered and still say `Number: none`; each states its number and how it was given, from the commit that numbered it, and 0044 keeps one `Number:` item.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Classification: domain=process type=bug flags=[] (confirmed).
- Five records change, not four: `docs/adr/0045-train-draft-boarding.md` has the same stale item and is
  added by the coordinator's decision (the request above stays verbatim). A sweep of every header
  `Number:` item under `docs/adr/` on `origin/main` at `4cdd24e1` finds `Number: none` in a numbered file
  only in 0036, 0037, 0038, 0044 and 0045.
- Only the `Number:` items of those records change. Each stale item is replaced, in place and with no new
  `Note`, by:
  - 0036: `Number: 0036, given by the release step of change selective-tests-by-map-2 after its delivery's
    merge of the base, in pull request #158 (commit 9c290e5a on main, 2026-11-27)`
  - 0037 and 0038: `Number: <n>, given by the delivery train at the join of change fast-suite, in commit
    435e69ed (train 28, 2026-11-29)`
  - 0045: `Number: 0045, given by the delivery train at the join of change train-draft-boarding, in commit
    95813ca9 (2026-12-05)`
- 0044 keeps one `Number:` item: the first one gains `in merge commit 0f954e38 of change helper-conductor`
  after `the coordinator's exception of 2026-11-29`, the rest of it unchanged, and the second, stale item
  is deleted.
- Every cited commit is checked to be on `origin/main` and to have renamed that file to its numbered name,
  and every cited pull request number is checked; the output of the check goes to the evidence.
- The edits correct what accepted records state about how their files were numbered. No Status, no
  `Accepted by` and no decision text changes; the adr-reviewer judges it.
- No checker or test reads a `Number:` item (`scripts/check.py` reads the file names and the first line),
  and no test is added.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `number-lines-state`: the `Number:` item of each of ADRs 0036, 0037, 0038, 0044 and 0045 states its
  number and how it was given, with a commit that is on `origin/main` and renamed that file.
- AC-2: `one-item-0044`: ADR 0044 has one `Number:` item.
- AC-3: `no-other-line`: no other line of any record under `docs/adr/` changes.
- AC-4: `check-passes`: `python3 scripts/check.py` passes.

## Questions asked

All answered by the coordinator's session on the owner's delegation
(`Você tem que responder. Eu não vou responder.`), 2026-12-05.

1. [scope] Include ADR 0045, found with the same defect? -> Yes; and sweep `docs/adr/` for every
   `Number: none` item in a numbered file, each treated the same way and listed in the plan.
2. [end effect] In 0044, complete the first item with the commit and delete the second? -> Yes.
3. [end effect] The replacement texts above? -> Yes, provided every cited commit and pull request number is
   checked on `origin/main` and the output goes to the evidence.
4. [edges] AC-1 to AC-4 with no new test? -> Yes.

## Out of scope

- The rule that leaves the item stale (the train's join does not rewrite the `Number:` item): a roadmap
  line proposed in the retro.
- `Number:` items that state something else (0028, 0031, 0032, 0033): they do not say `none`.
