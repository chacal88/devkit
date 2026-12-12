<!-- devkit-stage proposal result=passed attempt=1 commit=8e03e54c4c2f84e3121171995fedc90e5b3eba99 -->
# Proposal

Change: `check-py-anchor-blank-tail-test` · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the review nit of the archived `check-py-anchor-last-line`
change, `openspec/changes/archive/2026-12-07-check-py-anchor-last-line/`; [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), section "How"). Plan base:
the branch at `8e03e54c`, opened on `main` at `d38f61f0` (train 121); no fetch was made for this plan.

## Why

`scripts/check.py#check_panel_parity` names the problem when nothing but blank lines follows the
`export function locateChange(root, id) {` anchor of `plugins/openspec/hooks/deliver-check.mjs`
(`if not any(line.strip() for line in after):`, line 261). The anchor test of
`plugins/openspec/hooks/guard.test.mjs` pins only an anchor with no line break and with one line break
after it, and neither tells that condition from a line count (`if len(after) <= 1:`): a regression to
the count would stay green. The review of `check-py-anchor-last-line` (2026-12-07) left this as a nit;
this change closes it with a third edit that only the blank-only condition passes.

## What Changes

- `plugins/openspec/hooks/guard.test.mjs`, the test `check.py panel parity: a deliver-check.mjs that
  ends at the locateChange anchor is a NOT_IDS problem, named` (line 1019): its loop list (line 1023)
  gains a third edit, `(t) => cut(t) + '\n\n'` (V3: the cut text plus two line breaks), and the comment
  above it (line 1020) names V3. The loop's assertions are unchanged, so V3 expects the same named
  problem and no `Traceback` or `IndexError`. No other test or helper changes.
- `scripts/check.py` does not change: the V3 edit is green on its current condition. It is edited only
  for the red proof of AC-2, and the edit is undone before any commit.
- `scripts/test-map.json` needs no edit: no test file is added or moved.
- `.openspec.yaml` of the change sets `skip_specs: true`: no capability spec states the parity check,
  and the change adds a test, no behaviour.
- `release.md` states `packs: []`: a test file under `plugins/openspec/hooks/` changes no pack's
  behaviour; no version, no `CHANGELOG.md` line, no ADR.

Non-goals: any edit of `scripts/check.py`; every other parity test; the `locateChange` rule of
`deliver-check.mjs`; `plugins/panel/hooks/grammar.ts`; any documentation edit.

## Acceptance criteria

- AC-1: the anchor test runs three edits, the third being the cut text plus two line breaks, and passes on the current `scripts/check.py`.
- AC-2: with the blank-only condition of `scripts/check.py` temporarily replaced by a line count (`if len(after) <= 1:`), the test goes red on the third edit; the replacement is then removed.
- AC-3: the diff of `plugins/openspec/hooks/guard.test.mjs` against `origin/main` touches only that comment and that loop's list, and the file's tests pass.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None (`skip_specs: true`).

## Impact

- `plugins/openspec/hooks/guard.test.mjs`: suite test file; one comment line and one loop line change
  (2 lines removed, 2 added).
- `scripts/check.py`: unchanged at the end of the change (a temporary edit for the red proof only).
- Packs: none (`release.md`, `packs: []`).
- Dependencies: `check-py-anchor-last-line` (archived 2026-12-07) brought the blank-only condition and
  the anchor test this change extends; the parity check itself comes from ADR 0049.

## Decisions cited

- ADR 0049 (`docs/adr/0049-coordination-cleanup.md`): the panel parity check of `scripts/check.py`.
- ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`): the suite runs by file,
  one process each.
- ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), decision 4: a gate runs
  the selective mode, and that command is a gate part of its own with its own `evidence.md` row;
  `python3 scripts/check.py` and `python3 scripts/gen-catalog.py --check` stay whole.
- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`): the owner approves this plan before `implement`;
  an edit of `proposal.md`, `tasks.md` or `release.md` after it makes the approval stale.

No new ADR. Open decisions inherited: none.

## Exit criteria

The one phase's gate, `node scripts/test-suite.mjs --own-files --concurrency=3`,
`python3 scripts/check.py` and `python3 scripts/gen-catalog.py --check` (each its own part, with a short
`TMPDIR` under `/var/tmp`), exits 0; `proof/red.txt` shows the AC-2 red run; `git diff scripts/check.py`
is empty; `openspec validate check-py-anchor-blank-tail-test --type change --strict` passes. No whole
suite and no real-git run: the train runs the whole suite on real git at the merge.
