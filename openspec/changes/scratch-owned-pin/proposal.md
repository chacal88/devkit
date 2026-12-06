<!-- devkit-stage proposal result=passed attempt=1 commit=e6d1b399323ca47b6aae333ce44f9e545fc94010 -->
# Proposal

Change: `scratch-owned-pin` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [release.md](release.md); the how is in
[tasks.md](tasks.md), devkit-lite has no design stage). Plan base: the branch at `e6d1b399`, which
merged `origin/main` at `a2dc26d0` (train 65); no file this plan names changed since the grill.

## Why

The scratch project of train-head-gate
(`openspec/changes/archive/2026-12-05-train-head-gate/proof/scratch-project.sh`) puts its pin test
`pin.test.mjs` in the base and records no approval for its change, so a real implementer run on a red
simulated train head has no approved task that owns the pin and may accept either outcome
(train-head-gate `retro.md`, item 3; the `scratch-owned-pin` line of `openspec/roadmaps/train.md`).
A case where the change owns its pin, lists it in its tasks and records the owner's approval of that
plan lets a later run ask the implementer a fix inside approved tasks; this change builds that case as
a test helper and proves a test can read it.

## What Changes

- **New test helper** `plugins/openspec/hooks/train-head-scratch.mjs`, exporting one function,
  `addOwnedPinChange(p, id, opts)`. It builds on `addChange` of
  `plugins/openspec/hooks/delivery-train-fixtures.mjs` and adds, on the change's branch: the pin
  `pin.test.mjs` (green while the change's record keeps its unnumbered name `docs/adr/foo.md`), that
  record and its `decisions.md` line, a `tasks.md` line naming `pin.test.mjs`, a `readiness.md`, and an
  `approval.md` written as `record-approval` writes it, so `approvalState` of
  `plugins/openspec/hooks/deliver-check.mjs` reads it as `ok`. No shell script.
- **One new test case** in `plugins/openspec/hooks/train-head.test.mjs`, `train-head-gate S1 ...`, that
  builds the case in a train project of the scratch kind (a release file, a release note, the
  `train_head` key), reads its approval and its tasked pin (AC-1), then changes `readiness.md` and reads
  the approval as not `ok` (AC-2). The existing cases of the file do not change.
- **The map** `scripts/test-map.json`: a `files` key and a `direct` key for the helper, each listing
  `plugins/openspec/hooks/train-head.test.mjs`, in the same commit as the helper (CONTRIBUTING.md).
- **The map's pinned data** in `plugins/openspec/hooks/test-suite.test.mjs`: one `DIRECT_ENTRIES` line
  for the helper, because `fast-suite AC-8 the repository's map gives each hook script its direct
  entry` pins `map.direct` exactly and needs every hook script under `plugins/openspec/hooks/` not named
  `*-fixtures.mjs` to have a direct entry or a `NO_DIRECT` reason.
- **Release note**: `packs: []`, a repository-only entry ([release.md](release.md)).

Non-goals (requirements.md, Out of scope): `train-head.mjs`, `train-loop.mjs` and the existing cases of
`train-head.test.mjs`; a real implementer run; a shell `scratch-project.sh` in product code;
`CLAUDE.md`. The hub keys of the map (`change-loop.mjs`, `deliver-check.mjs`) and their pinned lists
`KEPT_HUB_READERS` are not edited (tasks.md, "The how", the map).

## Acceptance criteria

- AC-1 `owned-pin-case`: a case of `train-head.test.mjs` builds the owned-pin scratch case and reads its approval (`approvalState(...).ok` true, `Status: APPROVED`) and its tasked pin (a `tasks.md` line names `pin.test.mjs`, and `pin.test.mjs` is tracked by the change's branch).
- AC-2 `approval-follows-plan`: when the case's `readiness.md` changes, `approvalState(...).ok` is false (the approval is bound to the plan it recorded, so the case does not pass by accident).
- AC-3 `map-and-suite`: `scripts/test-map.json` maps the new helper, and `node scripts/test-suite.mjs --own-files` selects `train-head.test.mjs`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The change adds a test helper and a test case; no behaviour a spec states changes, so
`.openspec.yaml` sets `skip_specs: true`.

## Impact

- **`devkit-openspec` (`plugins/openspec/`)**: one new file under `hooks/`, a test helper that no hook,
  skill or agent calls; `hooks/train-head.test.mjs` gains two import lines and one test;
  `hooks/test-suite.test.mjs` gains one `DIRECT_ENTRIES` line. No product script, message, reason code
  or output field changes, so no pack version moves.
- **Repository**: `scripts/test-map.json` (two keys added).
- **Other packs, docs, CI**: none.
- **Dependencies**: train-head-gate (archived, `2026-12-05-train-head-gate`), the roadmap line's
  `after:`, which made `train-head.test.mjs` and the scratch kind; `record-approval`
  (`plugins/openspec/hooks/change-loop.mjs#recordApproval` and `#approvalText`), whose text the helper
  writes.

## Exit criteria

`node scripts/test-suite.mjs --own-files && python3 scripts/check.py` (the evidence gate, ADR 0036),
`node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs` alone and
`openspec validate scratch-owned-pin --type change --strict` exit 0, each with its own row in
`evidence.md` before the first review round. No whole-suite run on the branch: the train runs it at the
merge.

## Decisions cited

ADR 0046 (`docs/adr/0046-train-head-gate.md`), decision 6 (a red simulated head is a defect of the
change, fixed test-first), whose implementer path this case prepares. ADR 0034 (the release note; no
version or ADR number in the plan). ADR 0036 and ADR 0037 decision 5 (the selective gates and the map's
`direct` key). ADR 0041 (the suite's tests run on the fake git by default). The form of `approval.md`
that `approvalState` reads (the comment above it in `deliver-check.mjs`). No new ADR: the change locks
no decision. Open decisions inherited: none (the repository keeps no open-decisions log; requirements.md
has no open question).
