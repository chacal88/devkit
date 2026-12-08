<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> adr-stale-number-lines-2 (after: adr-stale-number-lines): the five records docs/adr/0049-coordination-cleanup.md, docs/adr/0051-tick-firing-in-another-folder.md, docs/adr/0053-change-state-stage-results.md, docs/adr/0054-roadmap-run-preopens-sessions.md and docs/adr/0055-refused-marker-unwritable.md are numbered and still say "Number: none"; each states its number and how it was given, from the commit that numbered it (5692fc7e release of coordination-cleanup 2026-12-06; train joins b0bcf61e, 98e887b9, 0b8ad7e3 on 2026-12-06 and 61d38866 on 2026-12-07), in the shape ADRs 0036, 0037 and 0044 use. No other edit, no code, no test.

## Assumptions

- Classification: domain=process type=bug flags=[] (confirmed by the owner: `2 - pode`, 2026-12-08).
- Only the `- Number:` item (two lines, `Number: none; ...` through `... rewrites its citations`) of
  each of the five records changes. Each is replaced in place, with no new `Note`, by:
  - `docs/adr/0049-coordination-cleanup.md`: `Number: 0049, given by the release step of change
    coordination-cleanup, in commit 5692fc7e (chore(release): assign the release of
    coordination-cleanup, 2026-12-06)`
  - `docs/adr/0051-tick-firing-in-another-folder.md`: `Number: 0051, given by the delivery train at
    the join of change tick-firing-in-another-folder, in commit b0bcf61e (2026-12-06)`
  - `docs/adr/0053-change-state-stage-results.md`: same shape, change change-state-stage-results,
    commit 98e887b9 (2026-12-06)
  - `docs/adr/0054-roadmap-run-preopens-sessions.md`: same shape, change roadmap-run-preopens-sessions,
    commit 0b8ad7e3 (2026-12-06)
  - `docs/adr/0055-refused-marker-unwritable.md`: same shape, change refused-marker-unwritable,
    commit 61d38866 (2026-12-07)
- Each cited commit is checked to be an ancestor of `origin/main` and to have added or renamed that
  record to its numbered name; the output goes to the evidence.
- No Status, no `Accepted by`, no decision text, no other record, no script and no test changes.

## Acceptance criteria

- AC-1: `number-lines-state`: the `Number:` item of each of the five records states its number and how
  it was given, with a commit that is on `origin/main` and numbered that file.
- AC-2: `no-other-line`: no other line of any record under `docs/adr/` changes.
- AC-3: `check-passes`: `python3 scripts/check.py` and `openspec validate --strict` pass.

## Questions asked

All settled by the owner's typed approval of this change (`2 - pode`, 2026-12-08) and the coordinator's
brief, which gives the commits and the shape.

1. [scope] Only these five records? -> Yes.
2. [end effect] The same shape as ADRs 0036, 0037 and 0044? -> Yes.
3. [edges] No test, no code? -> Yes.

## Out of scope

- The rule that leaves the item stale at the train's join.
