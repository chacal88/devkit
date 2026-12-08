<!-- devkit-stage requirements result=passed attempt=1 commit=b0b4daa47d0033ad1dac094df0f81402eb5e09e1 -->
# Requirements

## Request

> lite-plan-approval-loose-ends (after: lite-plan-approval) — found by the reviews of lite-plan-approval (2026-12-06): `plugins/openspec/schemas/devkit-lite/schema.yaml` is still version 2 while its `flow.json` is 3, `byPlan` is threaded by hand at four call sites, no guard test pins an APPROVED approval whose `Plan:` line is stale, and the CompozyOS ask path is proved only by real-run case 8a. Bump the version, pass `byPlan` from one helper, and add both tests. Tests: `plugins/openspec/hooks/guard.test.mjs`.

## Assumptions

Roadmap run: the owner delegated the grill to the coordinator session; each answer below names the file that settles it, and no question was left to the owner.

- The schema file is `plugins/openspec/schemas/devkit-lite/schema.yaml` and its byte-identical copy `openspec/schemas/devkit-lite/schema.yaml` (CONTRIBUTING.md, "Each schema lives in two copies"); both go from `version: 2` to `version: 3`, the value of `plugins/openspec/schemas/devkit-lite/flow.json`. `flow.json`, `flows/3.json`, `FLOW_VERSIONS` and `scripts/released-flows.json` stay as they are: the flow does not change, so no flow version is raised (source: CONTRIBUTING.md; `scripts/check.py` flow rule).
- The four hand-threaded call sites are the `byPlan` computations of `plugins/openspec/hooks/change-loop.mjs` (the facts at line 1805 from `isLiteApprovalFlow(flow)`; `acceptDecisions` at 2122 and `recordApproval` at 3397 from `asksLiteApproval(root, dir)`) and of `plugins/openspec/hooks/deliver-check.mjs` (`collectState` at 3696, `!needsReadiness && asksLiteApproval(root, dir)`). One helper in `deliver-check.mjs`, next to `approvalState`, takes the root and the change folder (and the flow where the caller already holds it), decides `byPlan` itself and returns `approvalState`'s answer; the four sites call it. `approvalState`'s own signature and output stay unchanged (source: `deliver-check.mjs` header of `approvalState`; ADR 0052 decisions 1 and 3).
- The behaviour of the four sites is unchanged, including the `needsReadiness` guard of `collectState` (the full script never reads by plan) and the `null` approval of a flow that asks none.
- The stale-`Plan:` guard test pins ADR 0052 decision 2 and the comment of `liteApprovalViolation`: on a flow 3 `devkit-lite` change, `approval.md` with `- Status: APPROVED` and a `- Plan:` that is not the plan digest now keeps product code open in the guard, because staleness is the loop's and the checkers' to read, not the guard's. It lands in `plugins/openspec/hooks/guard.test.mjs` beside the T7 tests (source: roadmap line "Tests: guard.test.mjs"; ADR 0052 decisions 2 and 3).
- The CompozyOS ask-path test proves, outside the real run, that `change-loop.mjs next --view compozy` on a flow 3 `devkit-lite` change with the plan written and no approval returns `kind: approval` with the short `waiting` question and hands no implementer, and that a stale approval asks again. It lands in `plugins/openspec/hooks/change-loop-compozy.test.mjs`, the suite that owns the view (the roadmap line names `guard.test.mjs` for the guard test only); `scripts/test-map.json` already maps both files (source: ADR 0052 decision 4; `change-loop-compozy.test.mjs` `approvalPlan`/`viewOf`).
- No ADR is accepted or edited: the change is a refactor plus tests inside decisions 1 to 4 of ADR 0052.
- A release note (`release.md`, `devkit-openspec: patch`) is written because the project names its release file; the change bumps no version and numbers no ADR.

## Acceptance criteria

- AC-1: `plugins/openspec/schemas/devkit-lite/schema.yaml` and `openspec/schemas/devkit-lite/schema.yaml` declare `version: 3`, byte-identical, and `python3 scripts/check.py` and the schema tests stay green.
- AC-2: `approvalState` is called with `byPlan` from one exported helper in `deliver-check.mjs` only; `change-loop.mjs` (three sites) and `deliver-check.mjs` `collectState` call that helper and none computes `byPlan` by hand; a grep for `byPlan:` in the two files finds the helper and `approvalState`'s own destructuring only.
- AC-3: Behaviour is unchanged: the existing tests of the four sites (`deliver-check-records.test.mjs`, `change-loop-compozy-record.test.mjs`, `change-loop-guard-modes.test.mjs`, `deliver-check-items.test.mjs`) pass without edit, and a new test of the helper covers a flow 3 lite change (by plan), a full-script change (by readiness) and a flow 1 or 2 lite change (no by-plan reading).
- AC-4: A test in `guard.test.mjs` fails if the guard refuses product code on a flow 3 `devkit-lite` change whose `approval.md` is `Status: APPROVED` with a stale `Plan:` line (and also with no `Plan:` line); it asserts code stays open.
- AC-5: A test in `change-loop-compozy.test.mjs` fails if `next --view compozy` on a flow 3 `devkit-lite` change with a written plan and no approval, or with a stale approval, does not return `kind approval` with the short waiting question and no agent, and passes after a current approval hands the implementer.

## Out of scope

- A new flow version, `flow.json` or `flows/3.json` edits, `FLOW_VERSIONS`, `scripts/released-flows.json`.
- The full script's (`devkit`) approval path and `readiness`.
- Making the guard read the plan digest (ADR 0052 decision 3 keeps staleness with the loop and the checkers).
- A check that `schema.yaml` and `flow.json` versions agree for every script.
- Other follow-ups of `lite-plan-approval`.
