<!-- devkit-stage requirements result=passed attempt=1 commit=d7ebeca4428460573808ca58bde416eea4f02070 -->
# Requirements

## Request

> lite-plan-approval-loose-ends-nits (after: lite-plan-approval-loose-ends) — found by the reviews of lite-plan-approval-loose-ends (2026-12-07), three nits: `readsByPlan` of `deliver-check.mjs` tells a by-plan answer by the presence of its `plan` key, so a `plan` field added later to the readiness answer flips every caller of `changeApproval`; no test pins `changeApproval` on a flow that declares both a readiness and the short script's approval (the by-plan reading runs first); and the refusal of `recordApproval` in `change-loop.mjs` for a readiness approval with no `readiness.md` has no test; give the by-plan answer an explicit field (or have `changeApproval` return the kind), and add the two tests. Tests: `plugins/openspec/hooks/deliver-check-records.test.mjs` and `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`

## Assumptions

Roadmap run: the owner delegated the grill to the coordinator session; each answer names the file that settles it.

- `changeApproval` of `plugins/openspec/hooks/deliver-check.mjs` returns the kind of its reading explicitly: its answer carries `kind: 'plan'` (the short script's flow from version 3, read by the plan digest) or `kind: 'readiness'`. `readsByPlan` reads that kind and never the presence of a `plan` key; the by-plan answer of `approvalState` gains no hidden marker (the coordinator's answer to the grill).
- `approvalState` keeps its signature and its returned fields; the kind is added by `changeApproval` only, so a `plan` field added later to the readiness answer cannot flip a caller.
- The public output of `deliver-check` is unchanged: the report's `approval` (collectState, `deliver-check.mjs`) keeps the keys `deliver-check-items.test.mjs` and `deliver-check-records.test.mjs` pin (`status, recorded, readiness, plan, recordedPlan, [release, recordedRelease,] ok`), so the report drops `kind` before it carries the answer.
- The callers of `changeApproval` are three in `change-loop.mjs` (the facts at the decide call, `acceptDecisions`, `recordApproval`) and `collectState` in `deliver-check.mjs`; the plan lists each and the tests that pin the answer's keys (found by key name: `PLAN_KEYS`, `recordedPlan`, `Object.keys(report.approval)`).
- Two tests land: `changeApproval` on a flow that declares both a readiness and the short script's approval (the by-plan reading runs first) in `plugins/openspec/hooks/deliver-check-records.test.mjs`; the refusal of `recordApproval` for a readiness approval with no `readiness.md` (`the plan has no readiness.md to approve`, no `approval.md` written) in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`. Both are red first.
- No ADR is accepted or edited; a release note (`devkit-openspec: patch`) is written if the project's release rule names one.

## Acceptance criteria

- AC-1: `changeApproval` returns `kind: 'plan'` for a by-plan reading and `kind: 'readiness'` otherwise (null stays null with `askedOnly`); `readsByPlan` reads the kind, so a readiness answer that carries a `plan` field still reads as readiness (a test fails on the old key-presence rule).
- AC-2: A test pins `changeApproval` on a flow that declares both a readiness and the short script's approval: the answer is the by-plan one.
- AC-3: A test pins `recordApproval` refusing a readiness approval with no `readiness.md` and writing no `approval.md`.
- AC-4: The report's `approval` keys of `deliver-check` are unchanged and the key-pinning tests pass without edit.

## Out of scope

- A new flow version, `flow.json` edits, the fields `approvalState` returns, the full script's approval path.
- Other follow-ups of `lite-plan-approval-loose-ends`.
