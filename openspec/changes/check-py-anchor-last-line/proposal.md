<!-- devkit-stage proposal result=passed attempt=1 commit=72b8ea3ca59e29d4368b5b074d7bdd54385bff4c -->
# Proposal

Change: `check-py-anchor-last-line` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the code-quality review nit of the archived
`coordination-cleanup` change, `openspec/changes/archive/2026-12-06-coordination-cleanup/reviews/code-quality-reviewer.md`
line 12; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in
[tasks.md](tasks.md), section "How"). Plan base: the branch at `72b8ea3c`, opened on `main` at
`1faf5682` (train 80); no fetch was made for this plan.

## Why

`scripts/check.py#check_panel_parity` reads the rule line after the anchor
`export function locateChange(root, id) {` of `plugins/openspec/hooks/deliver-check.mjs` with
`source.split(anchor, 1)[1].split("\n")[1]` (line 253). When the anchor is the last line of the file
with no line break after it, the split yields one element and `[1]` raises `IndexError`: the checker
stops with a traceback instead of naming the problem, and every check after it in the same run is
lost. The review of `coordination-cleanup` (2026-12-06) left it as a nit; this change closes it.

## What Changes

- `scripts/check.py#check_panel_parity`, the `NOT_IDS` branch (lines 251-255): when nothing but
  whitespace follows the anchor's line (the anchor is the last line, with or without one final line
  break), the check appends one problem in the style of the branch's other problems and compares
  nothing:
  `plugins/panel/hooks/grammar.ts: no rule line after the `export function locateChange(root, id) {` anchor in plugins/openspec/hooks/deliver-check.mjs to compare NOT_IDS with`
  (in the code, `<rel>: no rule line after the `<anchor>` anchor in <where> to compare NOT_IDS with`).
  Every other input takes the code it takes today: the first line after the anchor is the rule.
- `plugins/openspec/hooks/guard.test.mjs`: one new test beside the other `check.py panel parity`
  tests, built with the existing `parityTree` and `parityProblem` helpers; `parityProblem` returns its
  run (`return r;`) so the test can also assert that the output holds no traceback. No other
  existing test changes.
- `scripts/test-map.json` needs no edit: its exact `files` key `scripts/check.py` already lists
  `plugins/openspec/hooks/guard.test.mjs`, and no test file is added or moved.
- `.openspec.yaml` of the change sets `skip_specs: true`: no capability spec states the parity
  check (`openspec/specs/` holds no requirement on `check_panel_parity` or `NOT_IDS`), and the fix
  only turns a crash into a named problem.
- `release.md` states `packs: []`: `scripts/check.py` belongs to no pack, and a test file under
  `plugins/openspec/hooks/` changes no pack's behaviour; no version, no `CHANGELOG.md` line, no ADR.

Non-goals: any other check of `scripts/check.py`; the `locateChange` rule of `deliver-check.mjs`;
`plugins/panel/hooks/grammar.ts`; a blank line between the anchor and the rule (it keeps today's
`copy of NOT_IDS differs` problem); any documentation edit (no document names this branch).

## Acceptance criteria

- AC-1: with `deliver-check.mjs` cut right after the anchor (anchor is the last line, no newline), `python3 scripts/check.py` exits 1 with a problem line naming the missing rule line, and no traceback.
- AC-2: the repository's own files still give no problem, and every existing `check.py panel parity` test passes unchanged.
- AC-3: a test in `guard.test.mjs` pins AC-1 and goes red on the unguarded code.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None (`skip_specs: true`).

## Impact

- `scripts/check.py`: repository tooling, run by `python3 scripts/check.py` and by the `check` CI
  job; no pack ships it.
- `plugins/openspec/hooks/guard.test.mjs`: suite test file; one test added, one helper returns its run.
- Packs: none (`release.md`, `packs: []`).
- Dependencies: none. The parity check comes from `coordination-cleanup` (archived 2026-12-06,
  ADR 0049); its design (G-12) lists the `NOT_IDS` negatives this test joins.

## Decisions cited

- ADR 0049 (`docs/adr/0049-coordination-cleanup.md`): the panel parity check of `scripts/check.py`.
- ADR 0026 and ADR 0037 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`,
  `docs/adr/0037-fast-suite.md`): the suite runs by file; the phase gates use the `--direct` tier.
- ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`): the gates select by
  `scripts/test-map.json`.
- ADR 0041 (`docs/adr/0041-git-seam-tests.md`): the fake git by default, `DEVKIT_SUITE_GIT=real` for
  the real-git run.
- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`): the owner approves this plan before `implement`.

No new ADR. Open decisions inherited: none.

## Exit criteria

`node scripts/test-suite.mjs --own-files --direct` (phase 1 gate) and
`node scripts/test-suite.mjs --own-files` (evidence gate), each with `python3 scripts/check.py` and
`python3 scripts/gen-catalog.py --check`, exit 0; `guard.test.mjs` alone on real git exits 0;
`openspec validate check-py-anchor-last-line --type change --strict` passes.
