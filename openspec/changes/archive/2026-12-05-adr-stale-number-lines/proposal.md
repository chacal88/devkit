<!-- devkit-stage proposal result=passed attempt=1 commit=851f77d3c083c2ebdade1c3aac026b38353fc21d -->
# Proposal

Change: `adr-stale-number-lines` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(source: [requirements.md](requirements.md); the how is in [tasks.md](tasks.md), devkit-lite has no
design stage). Plan base: the branch at `851f77d3`, opened on `origin/main` at `4cdd24e1`; no
sibling change has merged since.

## Why

Five accepted records live under numbered file names yet keep a header item that says
`Number: none` and that the delivery of their change will give them the next free number:
`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`, `docs/adr/0037-fast-suite.md`,
`docs/adr/0038-fast-suite-own-files-by-content.md`, `docs/adr/0045-train-draft-boarding.md`, and
`docs/adr/0044-helper-conductor.md`, which carries a correct first `Number:` item and a second, stale
one. The numbering happened, so each of those items states something false. A sweep of every header
`Number:` item under `docs/adr/` on `origin/main` at `4cdd24e1` finds `Number: none` in a numbered
file only in these five (requirements.md). ADR 0039's item was corrected the same way by the archived
change `adr-0039-number-line`.

## What Changes

- 0036, 0037, 0038 and 0045: the stale `- Number:` item (three lines each) is replaced in place, with
  no new `Note`, by the text requirements.md fixes, wrapped as the record's other header items are
  (two lines each):
  - 0036: given by the release step of change selective-tests-by-map-2 after its delivery's merge of
    the base, in pull request #158 (commit `9c290e5a` on main, 2026-11-27);
  - 0037 and 0038: given by the delivery train at the join of change fast-suite, in commit
    `435e69ed` (train 28, 2026-11-29);
  - 0045: given by the delivery train at the join of change train-draft-boarding, in commit
    `95813ca9` (2026-12-05).
- 0044: the first `- Number:` item (one long line) gains `, in merge commit 0f954e38 of change
  helper-conductor` right after `the coordinator's exception of 2026-11-29` and stays one line; the
  second, stale item (three lines) is deleted, so the record keeps one `Number:` item.
- Each cited commit is checked to be an ancestor of `origin/main` and to have renamed that record to
  its numbered name, and pull request #158 is checked to be the one `9c290e5a`'s subject names and
  merged; the output goes to the evidence.
- Nothing else changes: no Status, no `Accepted by`, no decision text, no other record, no script, no
  test. The edits correct what accepted records state about their numbering; the adr-reviewer of the
  review bench judges it.

Non-goals:

- The rule that leaves the item stale (the train's join does not rewrite the `Number:` item): the
  retro proposes a roadmap line for it (requirements.md, Out of scope).
- `Number:` items that state something other than `none` (0028, 0031, 0032, 0033).
- The roadmap line's text in `openspec/roadmaps/train.md`, which names four records: the archive ticks
  it and does not reword it.

## Acceptance criteria

- AC-1: `number-lines-state`: the `Number:` item of each of ADRs 0036, 0037, 0038, 0044 and 0045 states
  its number and how it was given, with a commit that is on `origin/main` and renamed that file.
- AC-2: `one-item-0044`: ADR 0044 has one `Number:` item.
- AC-3: `no-other-line`: no other line of any record under `docs/adr/` changes.
- AC-4: `check-passes`: `python3 scripts/check.py` passes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The change corrects facts in decision records; no spec-level behaviour changes, so the
change's `.openspec.yaml` sets `skip_specs: true`.

## Impact

- **Repository**: one header item in each of five files under `docs/adr/`. No pack changes; no file
  under `plugins/` or `scripts/` changes.
- **Tests**: none added or changed. No test pins the item: a search of the repository, archived
  changes aside, for `Number: none` finds only the five records, the roadmap line of this change in
  `openspec/roadmaps/train.md` and this change's own files; `scripts/check.py` reads the
  records' file names and first lines only. `scripts/test-map.json` has no key for any of the five
  records, so `node scripts/test-suite.mjs --own-files` classes them by rule S6 (a Markdown file
  outside `plugins/` selects nothing) and the change's own files under `openspec/` by rule S5
  (ADR 0036).
- **Dependencies**: adr-0039-number-line (archived on `main`, `2026-12-04-adr-0039-number-line`), the
  roadmap line's `after:`; the changes selective-tests-by-map-2, fast-suite, helper-conductor and
  train-draft-boarding, whose cited commits are ancestors of `origin/main` (checked while planning).

## Exit criteria

The evidence gate (`node scripts/test-suite.mjs --own-files && python3 scripts/check.py`) and
`openspec validate adr-stale-number-lines --type change --strict` exit 0; the `--own-files` run
prints `selected no test file: <n> own files, none maps to a test`. The train's whole suite runs at
the merge.

## Decisions cited

ADRs 0036, 0037, 0038, 0044 and 0045 (the records edited); ADR 0034 decision 3 and ADR 0040 (the
numbering rule the stale items cite); ADR 0036 and ADR 0037 decision 5 (the selective gates). No ADR
of this change. Open decisions inherited: none (the repository keeps no open-decisions log;
requirements.md has no open escalation).

## Release rule

The change carries [release.md](release.md) with `packs: []`: no version, no CHANGELOG line and no
ADR number to write at the merge (ADR 0034).
