<!-- devkit-stage proposal result=passed attempt=1 commit=b88a34c7cf2ee5770db403390b7fee538b764026 -->
# Proposal

Change: `conventions-fs-error-codes` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line `conventions-fs-error-codes` of
`openspec/roadmaps/train.md`; the retro of the archived `train-head-orphan-registration` change,
`openspec/changes/archive/2026-12-07-train-head-orphan-registration/retro.md` item 1;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
section "How"). Plan base: the branch at `b88a34c7`, opened on `main` at `39107512` (train 96); no
fetch was made for this plan.

## Why

A test that asserts the error code of a failed filesystem call can pass on one platform and fail on
the other: a test asserted `EACCES|EPERM` for a failed folder delete, macOS reported `ENOTEMPTY`, and
a train paid four whole-suite runs to find it. The trains depart on macOS while CI runs on Linux, so
`docs/conventions.md` should state the rule that prevents the next one, and the one-file Mac run that
catches it before a change boards.

## What Changes

- `docs/conventions.md`: a new `## Tests` section placed right after `## Content` (the last section on
  `main` at `39107512`), holding one paragraph that states both rules of the acceptance criteria. If a
  merge of the base brings a `## Tests` section first (a sibling change may add one), the paragraph
  joins that section instead and no second `## Tests` heading is added.
- No script, no test file, no `scripts/test-map.json` entry, no pack, no hook: no behaviour changes.

## Acceptance criteria

- AC-1 `error-code-rule` — `docs/conventions.md` states that a test depending on the error code of a failed filesystem call (chmod, delete, rename) accepts the codes of every platform the trains run on (Linux and macOS) or asserts the effect.
- AC-2 `permission-mac-run` — `docs/conventions.md` states that a test relying on file permissions gets a one-file Mac run (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`) before the change boards.
- AC-3 `check-passes` — `python3 scripts/check.py` passes with the new paragraph.

## Non-goals

- Changing any test, script or code; fixing the test that triggered the rule (its root skip is the
  separate roadmap line `train-head-h25-root-skip`).
- Any other convention of the `## Tests` section that other changes add.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None (`skip_specs: true`: a contributor convention in a doc, no spec-level behaviour).

## Impact

- `docs/conventions.md`: repository documentation, read by contributors and agents; no pack ships it
  and `scripts/test-map.json` has no key for it.
- Packs: none (`release.md`, `packs: []`).
- Dependencies: the archived `train-head-orphan-registration` change (its retro declares this line);
  done.

## Decisions cited

- ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), decision 2: when a change
  boards, the moment the new Mac run precedes.
- ADR 0026 and ADR 0037 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`,
  `docs/adr/0037-fast-suite.md`): the suite runs by file, so `node scripts/test-suite.mjs <file>` runs
  one file.
- ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`): the evidence gate
  selects by `scripts/test-map.json`.
- ADR 0041 (`docs/adr/0041-git-seam-tests.md`): `DEVKIT_SUITE_GIT=real` switches a run to real git.
- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`): the owner approves this plan before `implement`.

No new ADR. Open decisions inherited: none.

## Exit criteria

`python3 scripts/check.py` exits 0, `openspec validate conventions-fs-error-codes --strict` passes and
`node scripts/test-suite.mjs --own-files` exits 0 (expected: `selected no test file`), each its own
`pass` row in `evidence.md`.
