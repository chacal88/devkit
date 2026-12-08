<!-- devkit-stage proposal result=passed attempt=1 commit=1e8aea47fbbc3bcf8ce37a6edd71c470c70a8e77 -->
# Proposal

Change: `auto-merge-requirement-openspec-only` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line `auto-merge-requirement-openspec-only`
of `openspec/roadmaps/train.md`, found by the spec review of the archived `flow-readout-openspec-only`
change; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in
[tasks.md](tasks.md), section "How"). Plan base: the branch at `1e8aea47`, opened on `main` at
`9d6ed0cc` (train 88); no fetch was made for this plan.

## Why

The `delivery-train` requirement "Auto-merge is never enabled on a boarded pull request"
(`openspec/specs/delivery-train/spec.md`, line 91) says devkit never enables auto-merge on any change
or archive pull request of a train project. The `roadmap-conductor` requirement "A pull request of
openspec files only boards no train" (`openspec/specs/roadmap-conductor/spec.md`, line 548) says
the opposite for one case: in a conducted run, a ready pull request whose every changed file is under
`openspec/` boards no train, merges on its required checks, and its scenario "An archive in a
conducted run" has auto-merge enabled on it. The code already follows the conductor
(`plugins/openspec/hooks/delivery-train-next.test.mjs`, the `train AC-22 openspec-only` tests: under
`trunk-auto` such an archive gets the step `enable-auto-merge`); only the `delivery-train` text is out
of line, so a reader of that capability alone gets the rule wrong.

## What Changes

- `openspec/changes/auto-merge-requirement-openspec-only/specs/delivery-train/spec.md`: a MODIFIED
  delta of the requirement "Auto-merge is never enabled on a boarded pull request". It copies the
  requirement whole (its text and its three scenarios, unchanged), adds one exception paragraph after
  the existing text and one scenario:
  - the exception (the sentence the test pins, whitespace-normalized): "In a conducted run, a ready
    pull request whose every changed file is under `openspec/` boards no train and is exempt: it
    merges on its required checks as in a project with no train (`roadmap-conductor`, "A pull request
    of openspec files only boards no train"). Outside a conducted run the rule holds.";
  - the scenario "An archive of openspec files only in a conducted run": WHEN such an archive pull
    request is ready in a conducted run of a `trunk-auto` train project, THEN it is not boarded and
    the next step enables auto-merge on it instead of disabling it.
  The requirement's description stays under 500 characters (468), so the requirement adds no
  `openspec validate --strict` warning of its own to the canonical spec after archive.
- `plugins/openspec/hooks/delivery-train-next.test.mjs`: one text test appended at the end of the
  file (a sibling change appends to the same file, so nothing above the last line moves). It reads the
  delta while the change folder holds it and the canonical spec once the change is archived (tasks.md,
  H-2).
- `scripts/test-map.json` needs no edit: no test file is added or moved, and the test file is a
  suite test (rule S1 of `scripts/test-suite.mjs#selectTests` selects it by its own path).
- `release.md` states `packs: []`: a spec text and a test file change no pack's behaviour; no
  version, no `CHANGELOG.md` line, no ADR.

Non-goals: any change of what the train hooks, the delivery checker or the conductor do; the
`roadmap-conductor` spec text; `docs/openspec-flow.md` (its "Boarding" paragraph already says that a
pull request of `openspec/` files only boards no train in a conducted run, and keeps "Auto-merge is
never enabled on a boarded pull request", which stays true, since such a pull request is not boarded);
`plugins/openspec/skills/ship-change/SKILL.md` (its `boarded` row is about a boarded change only).

## Acceptance criteria

- AC-1: `openspec/specs/delivery-train/spec.md`, after the change is archived, states that the never-enable rule does not apply to a pull request of `openspec/` files only in a conducted run, and refers to the `roadmap-conductor` requirement; its existing scenarios stay.
- AC-2: `openspec validate --specs` exits 0, `openspec validate auto-merge-requirement-openspec-only --strict` passes, and `openspec validate --specs --strict` reports no warning beyond the base's count of "Requirement text is very long" warnings at the named base commit (35 on `9d6ed0cc`, 36 on `fa3f560d`, the base merged before the evidence gate; 12 specs; the strict run exits 1 on that base before this change).
- AC-3: a test at the end of `plugins/openspec/hooks/delivery-train-next.test.mjs` fails when the exception sentence is missing from the `delivery-train` requirement or from its change delta.
- AC-4: no file under `plugins/` other than that test file changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: the requirement "Auto-merge is never enabled on a boarded pull request" gains
  the conducted run's `openspec/`-only exception and one scenario; its three scenarios stay.

## Impact

- `openspec/specs/delivery-train/spec.md`: changed at archive by the delta; nothing else of the
  capability changes.
- `plugins/openspec/hooks/delivery-train-next.test.mjs`: one test appended; no import added (the
  file already imports `existsSync`, `readFileSync`, `join`, `dirname` and `fileURLToPath`).
- Packs: none (`release.md`, `packs: []`).
- Dependencies: the `roadmap-conductor` requirement comes from `helper-conductor` (archived
  2026-11-30); the code path the scenario states comes from it and from `flow-readout-openspec-only`
  (archived 2026-12-05), the roadmap line's `after:`. Both are on `main`.

## Resolved question

At the plan base (`9d6ed0cc`) `openspec validate --specs --strict` already exits 1: 12 of the 29
canonical specs carry 35 warnings (36 on `fa3f560d`, which train 89 brought in a spec this change does not touch) "Requirement text is very long (>500 characters)", none in the
requirement this change modifies. The coordinator (the owner's delegate) chose AC-2 as stated
above; splitting those requirements is a follow-up proposal recorded in `retro.md`.

## Decisions cited

- ADR 0044 (`docs/adr/0044-helper-conductor.md`), decision 13, the scope sentence of the exception:
  "A ready pull request whose files are all under `openspec/` (an archive or a roadmap edit) boards no
  whole-suite train and merges on its required checks (field fact 12)". The same record's Amends line
  on ADR 0022, "Decisions 2 and 5, in a conducted run", states the side: the exception holds in a
  conducted run, and outside one the train boards as before.
- ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), decision 10: "Auto-merge
  is never enabled on a boarded change's own pull request." Unchanged: the exception's pull request
  is not boarded.
- ADR 0036 and ADR 0037 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`,
  `docs/adr/0037-fast-suite.md`): the gates select by `scripts/test-map.json`; the phase gate uses the
  `--direct` tier.
- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`): the owner approves this plan before `implement`.

No new ADR. Open decisions inherited: none.

## Exit criteria

`node scripts/test-suite.mjs --own-files --direct`, `openspec validate --specs`,
`openspec validate auto-merge-requirement-openspec-only --strict` and `python3 scripts/check.py`
(phase 1 gate) and `node scripts/test-suite.mjs --own-files` with the same three (evidence gate) exit
0; the red runs of tasks 1.2 are saved under `proof/`.
