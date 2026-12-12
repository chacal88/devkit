<!-- devkit-stage proposal result=passed attempt=1 commit=14a4f4b6f97e2d6c00e1f30653b4bcab3389f769 -->
# Proposal

Change: `overlap-mediator-adr` · Date: 2026-12-12 · Owner: the coordinator, for the owner · PRD / tech spec: n/a
(`requirements.md`, roadmap line `overlap-mediator-adr` of `openspec/roadmaps/coordinator.md`). Plan base:
`14a4f4b6` on `main` `5728575d`.

## Why

The change overlap-mediator moved the overlap map out of the run file into its own advice-only file
after its first review round, because ADR 0013 decision 4 and ADR 0044 decision 8 close the run file's
field list; no ADR records that structure. The owner chose to record it as the code has it, with no
behaviour change.

## What Changes

- A new ADR, `docs/adr/overlap-mediator-adr.md`, cited ADR [overlap-mediator-adr], status `proposed`,
  with five decisions, each true of the code at the plan base: (1) the map lives in
  `roadmap-overlaps.json` (`roadmap-overlaps-<name>.json` for a named roadmap), beside the run file in
  the `devkit` folder of the git common directory, in no commit; (2) the file has its own lock and one
  entry per group (members, fingerprints, a map of at most 4000 characters, the time), written only
  through the run's commands `overlaps` and `overlap-record`; (3) the run file keeps its closed field
  list and holds no overlap field; (4) the map is advice only: its text's one use is the prior map of
  the group's next mediator, and an entry's members and fingerprints decide only whether a mediator
  is started again; (5) no command deletes the file, and stale entries are pruned by `overlaps` and
  `overlap-record`. It relies on ADR 0013 decision 4 and ADR 0044 decision 8 and amends or supersedes
  no record.
- The ADR is written before the plan approval, so the owner reads its text when approving:
  `decisions.md` lists it, and the owner's approval, in the owner's own words, accepts it (the loop's
  `accept-decisions` step, `openspec/specs/change-coordination/spec.md`, "Approved decisions are
  accepted before the implementation"). Until then it stays `proposed`. No one records an approval
  but from the owner's own words.
- The implementation verifies the ADR against the code and runs the gates; it does not rewrite the ADR.
- `release.md` with `packs: []`: no pack changes. The delivery numbers the ADR at the merge (ADR 0034).
- Non-goals: moving the map into the run file; changing the overlap check, its mediator or its spec;
  editing any accepted ADR, `CLAUDE.md` or `openspec/standing-answers.md`; the live proof of the
  overlap check (roadmap line `overlap-check-live-proof`).

## Acceptance criteria

- AC-1 `adr-proposed`: `docs/adr/overlap-mediator-adr.md` exists with status `proposed` until the owner's plan approval, which accepts it only from the owner's own words, and states where the overlap map is kept, that the run file's field list stays closed, and that the map is advice only.
- AC-2 `adr-matches-code`: every statement the ADR makes about the file, its name, its lock, its entries and what reads it is true of the code and the spec at the change's head.
- AC-3 `no-behaviour-change`: no behaviour changes.
- AC-4 `checks-pass`: `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`, `claude plugin validate .` and `openspec validate overlap-mediator-adr --strict` pass.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. `openspec/specs/roadmap-conductor/spec.md` already states the behaviour (requirements "The
overlap map is kept in a file beside the run file, one entry per group", "A superseded overlap entry
is kept until its group's new map is recorded", "The mediator's proposal decides nothing"), so the
change carries no spec delta and its `.openspec.yaml` sets `skip_specs: true`.

## Impact

- `docs/adr`: one new unnumbered record; no other record changes.
- `plugins/`, `scripts/`, `openspec/specs/`: unchanged.
- Change folder: `proposal.md`, `tasks.md`, `decisions.md`, `release.md`, `requirements.md`
  (AC-1 and Out of scope reworded for the owner's acceptance through the plan approval).
- Dependencies: overlap-mediator, archived on 2026-12-06 (`openspec/changes/archive/2026-12-06-overlap-mediator/`).
- Decisions cited: ADR 0013 decision 4, ADR 0044 decision 8, ADR 0034 (unnumbered ADR and release note).
  Open decisions inherited: none.
- Exit criteria: the gate of `tasks.md` (`node scripts/test-suite.mjs --own-files`, expected to select no
  test file for these paths, and `python3 scripts/check.py`), plus the AC-4 commands.
