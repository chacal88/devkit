<!-- devkit-stage proposal result=passed attempt=1 commit=9b2bc113c6d7ec8ff46ec70d5566dddf46a4ccc2 -->
# Proposal

Change: `adr-stale-number-lines-2` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(source: [requirements.md](requirements.md); the how is in [tasks.md](tasks.md), devkit-lite has no
design stage). Plan base: the branch at `9b2bc113`, opened on `origin/main` at `39107512`; no sibling
change has merged since. Precedent: the archived change `adr-stale-number-lines`
(`openspec/changes/archive/2026-12-05-adr-stale-number-lines/`), which made the same correction for
ADRs 0036, 0037, 0038, 0044 and 0045.

## Why

Five accepted records live under numbered file names yet keep a header item that says
`Number: none` and that the delivery of their change will give them a number:
`docs/adr/0049-coordination-cleanup.md`, `docs/adr/0051-tick-firing-in-another-folder.md`,
`docs/adr/0053-change-state-stage-results.md`, `docs/adr/0054-roadmap-run-preopens-sessions.md` and
`docs/adr/0055-refused-marker-unwritable.md`. The numbering happened, so each item states something
false. `grep -l 'Number: none' docs/adr/0*.md` on the plan base lists exactly these five files.

## What Changes

- In each of the five records the whole `- Number:` item (from its `- Number: none;` line to the line
  before the next `- ` header item) is replaced in place, with no new `Note`, by the two-line text
  requirements.md fixes, wrapped as the records' other header items are (continuation indented by two
  spaces):
  - 0049: given by the release step of change coordination-cleanup, in commit `5692fc7e`
    (`chore(release): assign the release of coordination-cleanup`, 2026-12-06);
  - 0051, 0053, 0054 and 0055: given by the delivery train at the join of change
    tick-firing-in-another-folder (`b0bcf61e`, 2026-12-06), change-state-stage-results (`98e887b9`,
    2026-12-06), roadmap-run-preopens-sessions (`0b8ad7e3`, 2026-12-06) and refused-marker-unwritable
    (`61d38866`, 2026-12-07).
- The items removed are two lines (0049), three lines (0051, 0053, 0055) and five lines (0054) at the
  plan base. requirements.md describes each as two lines ending `rewrites its citations`; the plan
  resolves that drift by replacing the whole item. For 0054 this removes the item's last sentence,
  which said how the requirements' line "the number is the next free one on `origin/main`" was read
  (given at the merge, not by hand); the number has since been given that way, so the sentence states
  a plan that the new item records as done. The adr-reviewer of the review bench judges it.
- Each cited commit is checked to be an ancestor of `origin/main` and to have added or renamed that
  record to its numbered name; the output goes to the evidence. Checked while planning: all five are
  ancestors; `5692fc7e` (one parent) renames `docs/adr/coordination-cleanup.md`; each of the four train
  joins renames the unnumbered record against its second parent (the joined head) and adds it against
  its first (the train's head).
- Nothing else changes: no Status, no `Accepted by`, no decision text, no other record, no script, no
  test.

Non-goals:

- The rule that leaves the item stale at the train's join: the change `train-join-number-item`, in
  flight on `main`, makes the join write the item (requirements.md, Out of scope).
- `Number:` items that state something other than `none`.

## Acceptance criteria

- AC-1: `number-lines-state`: the `Number:` item of each of the five records states its number and how
  it was given, with a commit that is on `origin/main` and numbered that file.
- AC-2: `no-other-line`: no other line of any record under `docs/adr/` changes.
- AC-3: `check-passes`: `python3 scripts/check.py` and `openspec validate --strict` pass.

AC-1 has five variants, one per record; tasks.md maps each to its edit and its commit check.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The change corrects facts in decision records; no spec-level behaviour changes, so the change's
`.openspec.yaml` sets `skip_specs: true`.

## Impact

- **Repository**: one header item in each of five files under `docs/adr/`. No pack changes; no file
  under `plugins/` or `scripts/` changes.
- **Tests**: none added or changed. No test reads the five records: a search of the `.mjs`, `.py` and
  `.json` files for their file names finds none. The `Number: none` text that tests hold
  (`plugins/openspec/hooks/release-merge.test.mjs`,
  `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`) is fixture constants of
  `train-join-number-item`, not read from `docs/adr/`. `scripts/test-map.json` has no key for any of
  the five records, so `node scripts/test-suite.mjs --own-files` classes them by rule S6 (a Markdown
  file outside `plugins/`) and the change's own files under `openspec/` by rule S5, and selects no
  test file (ADR 0036).
- **Sibling**: `train-join-number-item` (in flight) cites `docs/adr/0049-coordination-cleanup.md`,
  lines 7 and 8, as an example of the header shape in its tasks.md; no file overlaps, and its tests
  hold the shape as constants.
- **Dependencies**: adr-stale-number-lines (archived, `2026-12-05-adr-stale-number-lines`), the
  request's `after:`; the changes coordination-cleanup, tick-firing-in-another-folder,
  change-state-stage-results, roadmap-run-preopens-sessions and refused-marker-unwritable, whose cited
  commits are ancestors of `origin/main` (checked while planning).

## Exit criteria

`node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py` and
`openspec validate adr-stale-number-lines-2 --strict` exit 0, each its own row in `evidence.md`; the
`--own-files` run prints `selected no test file: <n> own files, none maps to a test`. The train's
whole suite runs at the merge.

## Decisions cited

ADRs 0049, 0051, 0053, 0054 and 0055 (the records edited); ADR 0034 decision 3 (the numbering rule the
stale items cite); ADR 0036 (the selective gate and its rules S5 and S6). No ADR of this change. Open
decisions inherited: none (the repository keeps no open-decisions log; requirements.md has no open
escalation).

## Release rule

The change carries [release.md](release.md) with `packs: []`: no version, no CHANGELOG line and no ADR
number to write at the merge (ADR 0034).
