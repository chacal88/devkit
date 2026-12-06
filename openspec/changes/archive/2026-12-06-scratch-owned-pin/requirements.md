<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> scratch-owned-pin (after: train-head-gate) — declared by train-head-gate's readiness (2026-12-05): a case of its `scratch-project.sh` kind where the change owns its pin test and records its approval, so a real implementer run is asked a fix inside approved tasks instead of accepting either outcome; its test: a case of `train-head.test.mjs` that builds the new scratch case and reads its approval and its tasked pin

## Classification

domain=process type=feature flags=[] (confirmed: coordinator's answer of 2026-12-06)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The answers below are the coordinator's, "as you recommend", of 2026-12-06 (session message); none is a typed owner approval.
- `scratch-project.sh` exists only as a `proof/` file of archived changes (`train-head-gate`, `coordination-cleanup`), not as product code. The new case is a test helper, `plugins/openspec/hooks/train-head-scratch-fixtures.mjs`, beside `train-head.test.mjs`, with no shell.
- The helper builds on `addChange` of `plugins/openspec/hooks/delivery-train-fixtures.mjs` and adds: a tasked pin (`tasks.md` holds a line naming `pin.test.mjs`, and the branch tracks `pin.test.mjs`), a `readiness.md`, and an `approval.md` that `approvalState` reads as `ok` (what `record-approval` writes).
- No real implementer run belongs to this change; the case only has to be readable by the test.
- Script `devkit-lite`: no ADR, no screen.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `owned-pin-case`: a case of `train-head.test.mjs` builds the owned-pin scratch case and reads its approval (`approvalState(...).ok` true, `Status: APPROVED`) and its tasked pin (a `tasks.md` line names `pin.test.mjs`, and `pin.test.mjs` is tracked by the change's branch).
- AC-2 `approval-follows-plan`: when the case's `readiness.md` changes, `approvalState(...).ok` is false (the approval is bound to the plan it recorded, so the case does not pass by accident).
- AC-3 `map-and-suite`: `scripts/test-map.json` maps the new helper under `files`, and `node scripts/test-suite.mjs --own-files` selects `train-head.test.mjs`.

## Out of scope

- `train-head-gate` itself (`train-head.mjs`, `train-loop.mjs`) and its existing cases.
- A real implementer run, a shell `scratch-project.sh` in product code, and `CLAUDE.md`.
