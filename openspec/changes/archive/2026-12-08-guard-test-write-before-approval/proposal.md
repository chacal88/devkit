<!-- devkit-stage proposal result=passed attempt=1 commit=4dc4a1c41b7b3fc4e0b4a3111ff84593ac1af446 -->
# Proposal

Change: `guard-test-write-before-approval` · Date: 2026-12-08 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a · Plan base: `origin/main` 39107512.

## Why

The retro of `flow-readout-loose-ends` (2026-12-07) found a session that wrote a product test file while the plan approval was not recorded, and the hooks guard did not refuse it. A probe shows the guard already refuses such a write on a flow 3 `devkit-lite` change (ADR 0052 decision 2): `classify` in `plugins/openspec/hooks/guard.mjs` reads every path outside `openspec/` and `.claude/` as `code`, and `liteApprovalViolation` refuses it while `approval.md` is not `- Status: APPROVED`. But no test pins that for a test file written by the main session or by `tdd-implementer`, nor the allowed half after the approval, so nothing would fail if a later edit of the guard exempted test files.

## What Changes

- `plugins/openspec/hooks/guard.test.mjs`: new cases named `guard-test-write-before-approval ...`, after the case `lite-plan-approval T7 guard: flow 1 or 2, an unpinned change and an unreadable pin keep code open`. They reuse the file's `repo`, `edit`, `bash`, `lite3` and `liteApproved` helpers, carry one `// Invariant: ... Layer: ... Suite: ...` comment, and write the test paths `plugins/x/flow-check.test.mjs`, `src/a.spec.ts`, `e2e/a.spec.ts` and `tests/a.py`:
  - refused (exit 2, the `no recorded plan approval` message): one case per approval state (no `approval.md`, `- Status: NEEDS-REVISION`) and per writer (the main session, `tdd-implementer`, `e2e-tester`, a shell redirect);
  - allowed (exit 0) after `- Status: APPROVED`: one case per writer;
  - still allowed before the approval: one case for the change's own folder and one for the adr-author's decision record.
- A scratch mutation of `liteApprovalViolation`, applied and undone, proves the new cases red; its output goes under `proof/` and into `evidence.md`.
- No change to `plugins/openspec/hooks/guard.mjs`, to `scripts/test-map.json` (no test file is added or moved; `guard.test.mjs` is a suite file and selects itself) or to any pack manifest.

## Acceptance criteria

- AC-1: on a flow-3 `devkit-lite` change with no `approval.md`, and with one that is not APPROVED, a write to each of the test paths above is refused (exit 2, the "no recorded plan approval" message) for the main session, `tdd-implementer` and `e2e-tester`, and through a shell redirect.
- AC-2: after `approval.md` says `- Status: APPROVED` the same writes are allowed (exit 0).
- AC-3: the change's own folder and the adr-author's record stay allowed before the approval.
- AC-4: each refused case goes red when `liteApprovalViolation` is made to return null and the allowed-after case goes red when `liteApprovalViolation` returns a refusal for an approved change; the mutations are applied and undone in the worktree and recorded in `evidence.md`.
- AC-5: no behaviour changes: `plugins/openspec/hooks/guard.mjs` is not in the diff and the existing cases of `guard.test.mjs` pass unedited.

## Non-goals

- Any change of `guard.mjs`, including the no-active-change gap: `guardEdit` takes the root from the file's path and `resolveChange(root)` returns null when that checkout holds no active change folder (an app-made worktree beside the change's own worktree), so any write there, test or code, exits 0. Reproduction: a repository whose branch is `claude/x` and whose `openspec/changes/` has no folder; a write to `src/a.ts` or to a test file exits 0 although the change is open in a sibling worktree. The retro of this change proposes it as the roadmap line `guard-no-active-change-sibling-worktree`; the retro of `flow-readout-loose-ends` most likely hit this gap.
- The sibling line `refused-folder-not-staged`, which edits the same guard after this change.
- Rewording or moving the existing `lite-plan-approval T7` cases.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: tests only, no spec-level behaviour changes, so the change sets `skip_specs: true`.

## Impact

- `plugins/openspec/hooks/guard.test.mjs` only (added cases, no line of an existing case removed).
- Packs: none released (`release.md` reads `packs: []`).
- Dependencies: the merged `lite-plan-approval` (`liteApprovalViolation`, flow version 3 of `devkit-lite`) and `lite-plan-approval-loose-ends`, both on the base.
- Decisions cited: ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), decision 2, the rule the cases pin; ADR 0016 decision 2, the adr-author's record the guard keeps open. No ADR is written. Open decisions inherited: none.
- Exit criteria: the phase gate `node scripts/test-suite.mjs --own-files --direct`, the evidence gate `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` pass, and `openspec validate guard-test-write-before-approval --type change --strict` passes.
