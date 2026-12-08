<!-- devkit-stage proposal result=passed attempt=1 commit=b0b4daa47d0033ad1dac094df0f81402eb5e09e1 -->
# Proposal

Change: `lite-plan-approval-loose-ends` · Date: 2026-12-07 · Owner: the repository owner (requirements
answered by the coordinator's session on the owner's delegation, see [requirements.md](requirements.md))
· PRD / tech spec: n/a (sources: [requirements.md](requirements.md); the reviews of `lite-plan-approval`,
`openspec/changes/archive/2026-12-06-lite-plan-approval/reviews/`; [release.md](release.md)). Script:
`devkit-lite`, flow version 3 (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-4). Plan base:
the branch at `b0b4daa4`, equal to `origin/main` when the plan was written (fetched: no commit of
`origin/main` is missing from the branch).

## Why

The reviews of `lite-plan-approval` (2026-12-06) left four loose ends: the `devkit-lite` `schema.yaml`
still says `version: 2` while its `flow.json` is version 3; the choice between the plan-digest approval
and the readiness approval (`byPlan`) is made by hand at four call sites, two different ways, so a fifth
reader can get it wrong; no guard test pins that an `APPROVED` approval whose `- Plan:` line is stale or
missing keeps product code open (ADR 0052 decision 2: the guard reads the status, staleness is the loop's
and the checkers'); and the CompozyOS ask path of the short script is proved only by real-run case 8a of
that change, not by a test of the suite.

## What Changes

- `plugins/openspec/schemas/devkit-lite/schema.yaml` and its byte-identical copy
  `openspec/schemas/devkit-lite/schema.yaml`: `version: 2` becomes `version: 3`, the value of
  `plugins/openspec/schemas/devkit-lite/flow.json`. No flow file, `FLOW_VERSIONS` entry or
  `scripts/released-flows.json` digest changes: the flow does not change.
- `plugins/openspec/hooks/deliver-check.mjs`: a new exported helper `changeApproval(root, dir, { flow,
  release, askedOnly })` next to `approvalState` decides `byPlan` from the flow the change follows and
  returns `approvalState`'s answer (or null, with `askedOnly`, when the flow asks no approval), and a new
  exported predicate `readsByPlan(answer)` says whether an answer is a plan-digest one. `approvalState`'s
  signature and output do not change. `collectState` calls the helper instead of computing `byPlan`.
- `plugins/openspec/hooks/change-loop.mjs`: the facts of `next`, `acceptDecisions` and `recordApproval`
  call `changeApproval` and, where they branch on the approval's kind, `readsByPlan`; none computes
  `byPlan`. Behaviour of all four sites is unchanged.
- Tests: a helper test in `plugins/openspec/hooks/deliver-check-records.test.mjs`; a stale and a missing
  `- Plan:` guard test in `plugins/openspec/hooks/guard.test.mjs` beside the `lite-plan-approval` T7
  tests; a CompozyOS ask-path test in `plugins/openspec/hooks/change-loop-compozy.test.mjs`.
- No new file under the suite's folders, so `scripts/test-map.json` is not edited.

Non-goals (from requirements.md "Out of scope"): a new flow version, any `flow.json`/`flows/3.json`,
`FLOW_VERSIONS` or `scripts/released-flows.json` edit; the full script's approval path and `readiness`;
making the guard read the plan digest; a check that `schema.yaml` and `flow.json` versions agree; the
fifth `approvalState` reader, `plugins/openspec/hooks/flow-check.mjs` line 318, which never passes
`byPlan` and feeds only the `readiness` stage rule; other follow-ups of `lite-plan-approval`.

## Acceptance criteria

- AC-1: `plugins/openspec/schemas/devkit-lite/schema.yaml` and `openspec/schemas/devkit-lite/schema.yaml` declare `version: 3`, byte-identical, and `python3 scripts/check.py` and the schema tests stay green.
- AC-2: `approvalState` is called with `byPlan` from one exported helper in `deliver-check.mjs` only; `change-loop.mjs` (three sites) and `deliver-check.mjs` `collectState` call that helper and none computes `byPlan` by hand; a grep for `byPlan:` in the two files finds the helper and `approvalState`'s own destructuring only.
- AC-3: Behaviour is unchanged: the existing tests of the four sites (`deliver-check-records.test.mjs`, `change-loop-compozy-record.test.mjs`, `change-loop-guard-modes.test.mjs`, `deliver-check-items.test.mjs`) pass without edit, and a new test of the helper covers a flow 3 lite change (by plan), a full-script change (by readiness) and a flow 1 or 2 lite change (no by-plan reading).
- AC-4: A test in `guard.test.mjs` fails if the guard refuses product code on a flow 3 `devkit-lite` change whose `approval.md` is `Status: APPROVED` with a stale `Plan:` line (and also with no `Plan:` line); it asserts code stays open.
- AC-5: A test in `change-loop-compozy.test.mjs` fails if `next --view compozy` on a flow 3 `devkit-lite` change with a written plan and no approval, or with a stale approval, does not return `kind approval` with the short waiting question and no agent, and passes after a current approval hands the implementer.

Reading notes, settled in the plan without a question (the code they rest on predates the grill):

- AC-2: `approvalState`'s destructuring is `{ release, byPlan = false }`, with no `byPlan:`, so the grep
  finds one line, the helper's call (H-1).
- AC-3: the existing tests of `deliver-check-records.test.mjs` are not edited; the file gains the new
  helper test only (added lines, no removed line). The other three files are not edited.
- AC-5: with no approval the view asks with the short reply `short-plan-written`; with a stale approval
  the loop asks with its ask-again reply `waiting-approval-again`, as `next` does today (the T8 test of
  `change-loop-guard-modes.test.mjs` pins it). The test asserts each case's own text (H-4).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: a refactor with no behaviour change, two tests of existing behaviour and a schema metadata fix;
`skip_specs: true` is set in `.openspec.yaml`.

## Impact

- devkit-openspec: `hooks/deliver-check.mjs` (the helper, the predicate, `collectState`, the guard.mjs
  import gains `isLiteApprovalFlow`), `hooks/change-loop.mjs` (three call sites, the import lines drop
  `approvalState` and `asksLiteApproval`, the facts comment at line 1318), `schemas/devkit-lite/schema.yaml`; tests in
  `hooks/deliver-check-records.test.mjs`, `hooks/guard.test.mjs`, `hooks/change-loop-compozy.test.mjs`.
- Repository: `openspec/schemas/devkit-lite/schema.yaml`.
- The release note `release.md` (`devkit-openspec: patch`).
- No API, event, flow or data contract changes; rollback is a revert of the branch.

## Dependencies

- `lite-plan-approval` (archived 2026-12-06): flow version 3, `approvalState`'s `byPlan` mode,
  `planApprovalReason`, `asksLiteApproval`, `isLiteApprovalFlow`, the T4, T7, T8 and T9 tests.

## Decisions cited

- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), decisions 2, 3 and 4. Scope sentence of decision 2,
  quoted: "On such a change the guard keeps product code closed to every agent and to the main session
  until the approval is recorded." The guard test pins its side: recorded means `- Status: APPROVED`;
  decision 3's staleness ("An edit of `proposal.md`, `tasks.md`, a spec delta or `release.md` after the
  approval makes it stale") is read by the loop and the checkers (the comment of `liteApprovalViolation`
  in `plugins/openspec/hooks/guard.mjs`), which the CompozyOS test pins on decision 4's path.
- No ADR is written, accepted or edited.

## Open decisions inherited

None.

## Exit criteria

- Phase gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`.
- Evidence gate, after a merge of `origin/main`: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`.
- `openspec validate lite-plan-approval-loose-ends --type change --strict`.
