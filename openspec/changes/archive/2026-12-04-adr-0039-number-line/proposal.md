<!-- devkit-stage proposal result=passed attempt=1 commit=64963dc0d5934e3e5a9d6a7b3da5f635123baa5d -->
# Proposal

Change: `adr-0039-number-line` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(source: [requirements.md](requirements.md); the how is in [tasks.md](tasks.md), devkit-lite has no
design stage). Plan base: the branch at `64963dc0`, opened on `origin/main` at `ab50de69`; no
sibling change has merged since.

## Why

`docs/adr/0039-multi-roadmaps.md` is titled `ADR 0039` and lives under a numbered file name, yet its
`- Number:` item still says `none` and that the delivery of its change gives it the next free number
on the base. That is false: commit `1fcd12d9` of change multi-roadmaps (2026-11-29) gave the record
its number by hand, before the delivery train, because the train renumbers a record at the join and
the links of the change's files did not follow (the commit's own message). The readiness review of
git-seam-tests found the stale item; ADR 0041 (`docs/adr/0041-git-seam-tests.md`) already states its
number and how it was given, and this record should read the same way.

## What Changes

- The `- Number:` item of `docs/adr/0039-multi-roadmaps.md` (lines 7 to 9 at the plan base) is
  replaced by an item that states 0039, that it was given by hand before the delivery train, in
  commit `1fcd12d9` of change multi-roadmaps, on 2026-11-29, and why: the train renumbers a record
  at the join and the links of the change's files did not follow. The text is the one
  requirements.md fixes, wrapped as the record's other header items are (three lines).
- Nothing else changes: no other line of ADR 0039, no other record under `docs/adr/`, no decision,
  no script, no test. The edit corrects a fact the accepted record states wrong and changes none of
  its decisions; the adr-reviewer of the review bench judges it.

Non-goals:

- The same stale `Number: none` item in ADRs 0036, 0037, 0038 and 0044 (requirements.md, Out of
  scope): the retro proposes one roadmap line for them, after checking that each was numbered and
  still says none.
- The record's citation of ADR 0034 decision 3 inside the old item goes with the item; ADR 0034 and
  ADR 0040, which describe the numbering rule, are not edited.

## Acceptance criteria

- AC-1: `number-line-states`: the `Number:` item of `docs/adr/0039-multi-roadmaps.md` states 0039, that it
  was given by hand before the delivery train, the commit, the date and the reason.
- AC-2: `no-other-line`: no other line of any record under `docs/adr/` changes.
- AC-3: `check-passes`: `python3 scripts/check.py` passes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The change corrects a fact in a decision record; no spec-level behaviour changes, so the
change's `.openspec.yaml` sets `skip_specs: true`.

## Impact

- **Repository**: `docs/adr/0039-multi-roadmaps.md` (one header item). No pack changes; no file
  under `plugins/` or `scripts/` changes.
- **Tests**: none added or changed. No test pins the item: a search of the repository for
  `Number: none` and for the item's old sentence finds only ADR records, the roadmap line of this
  change (`openspec/roadmaps/train.md`), this change's requirements and archived change files;
  `plugins/openspec/hooks/guard.test.mjs` pins the `ADRs:` line of `openspec/config.yaml` only, which
  this change leaves unchanged. `scripts/test-map.json` has no key for the record, so
  `node scripts/test-suite.mjs --own-files` classes it by rule S6 (a Markdown file outside `plugins/`
  selects nothing) and the change's own files under `openspec/` by rule S5 (ADR 0036).
- **Dependencies**: git-seam-tests (archived on `main`, `2026-11-29-git-seam-tests`), the roadmap
  line's `after:`; multi-roadmaps (archived on `main`), whose commit `1fcd12d9` is an ancestor of
  `origin/main`.

## Exit criteria

The evidence gate (`node scripts/test-suite.mjs --own-files && python3 scripts/check.py`) and
`openspec validate adr-0039-number-line --type change --strict` exit 0; the `--own-files` run prints
`selected no test file: <n> own files, none maps to a test`. The train's whole suite runs at the
merge.

## Decisions cited

ADR 0039 (the record edited), ADR 0034 decision 3 and ADR 0040 (the numbering rule the old item
cited), ADR 0041 (the form of a hand-given number), ADR 0036 and ADR 0037 decision 5 (the selective
gates). No ADR of this change. Open decisions inherited: none (the repository keeps no
open-decisions log; requirements.md has no open escalation).

## Release rule

The change carries [release.md](release.md) with `packs: []`: no version, no CHANGELOG line and no
ADR number to write at the merge (ADR 0034).
