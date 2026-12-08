<!-- devkit-stage proposal result=passed attempt=1 commit=d7ebeca4428460573808ca58bde416eea4f02070 -->
# Proposal

Change: `lite-plan-approval-loose-ends-nits` · Date: 2026-12-08 · Owner: the repository owner (requirements
answered by the coordinator's session on the owner's delegation, see [requirements.md](requirements.md))
· PRD / tech spec: n/a (sources: [requirements.md](requirements.md); the review record of
`lite-plan-approval-loose-ends`, `openspec/changes/archive/2026-12-07-lite-plan-approval-loose-ends/review.md`,
its Notes; [release.md](release.md)). Script: `devkit-lite`, flow version 3 (no `design.md`: the how is
in [tasks.md](tasks.md), H-1 to H-3). Plan base: the branch at `d7ebeca4`, one commit (the change's
opening) above `origin/main` `39107512` as last fetched.

## Why

The reviews of `lite-plan-approval-loose-ends` (2026-12-07) left three nits open. `readsByPlan` of
`plugins/openspec/hooks/deliver-check.mjs` tells a plan-digest answer by the presence of a `plan` key, so a
`plan` field added later to the readiness answer would flip every caller of `changeApproval`; no test pins
`changeApproval` on a flow that declares both a readiness and the short script's approval (the by-plan
reading runs first); and the refusal of `recordApproval` in `plugins/openspec/hooks/change-loop.mjs` for a
readiness approval with no `readiness.md` has no test.

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs`: `changeApproval` returns `approvalState`'s answer plus an
  explicit `kind`, `'plan'` for a plan-digest reading and `'readiness'` otherwise (`null` with `askedOnly`
  stays `null`); `readsByPlan(answer)` reads `answer?.kind === 'plan'` and never a `plan` key.
  `approvalState`'s signature and returned fields do not change.
- Same file, `collectState`: the answer it stores in `state.approval` (and so in the report's
  `approval`) drops `kind`, so `deliver-check`'s state and public report keep their keys exactly.
- `plugins/openspec/hooks/change-loop.mjs` is not edited: its three callers (the facts of the decide call,
  `acceptDecisions`, `recordApproval`) already branch through `readsByPlan` or read named fields only.
- Tests, red first: in `plugins/openspec/hooks/deliver-check-records.test.mjs` the five key and
  deep-equal assertions of the `lite-plan-approval-loose-ends AC-3` tests gain `kind`, and a new test pins
  a flow that declares both a readiness and the short script's approval, and a readiness answer that carries
  a `plan` field; in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` a new test pins the
  refusal of `record-approval` with no `readiness.md` and no `approval.md` written.
- No file is added or moved under the suite's folders, so `scripts/test-map.json` is not edited.

Non-goals (from requirements.md "Out of scope"): a new flow version or any `flow.json`/`flows/<n>.json`
edit; the fields `approvalState` returns; the full script's approval path; `changeApproval`'s `askedOnly`
reading of the pin when a caller passes `flow`; other follow-ups of `lite-plan-approval-loose-ends` (the
proposal citations and the "one helper" wording its review also noted).

## Acceptance criteria

- AC-1: `changeApproval` returns `kind: 'plan'` for a by-plan reading and `kind: 'readiness'` otherwise (null stays null with `askedOnly`); `readsByPlan` reads the kind, so a readiness answer that carries a `plan` field still reads as readiness (a test fails on the old key-presence rule).
- AC-2: A test pins `changeApproval` on a flow that declares both a readiness and the short script's approval: the answer is the by-plan one.
- AC-3: A test pins `recordApproval` refusing a readiness approval with no `readiness.md` and writing no `approval.md`.
- AC-4: The report's `approval` keys of `deliver-check` are unchanged and the key-pinning tests pass without edit.

Reading notes, settled in the plan without a question (the code they rest on predates the grill):

- AC-1 and AC-4: the tests that pin `changeApproval`'s own answer (the `lite-plan-approval-loose-ends
  AC-3` tests, `deliver-check-records.test.mjs` base lines 1041-1076) pin the helper, not the report, and
  gain `kind` (H-2). The key-pinning tests of AC-4 are those of `approvalState`, of `state().approval`
  and of the report: `deliver-check-records.test.mjs` base lines 69-99 and 949-1031 (`PLAN_KEYS`, the
  T4 tests), `deliver-check-items.test.mjs` lines 1632, 1719 and 1784; none is edited.
- AC-3: the loop asks the full script's approval with no `readiness.md` only when `openspec status`
  reports the `readiness` artifact `skipped` (`flow-check.mjs` `facts.skipped`); the test reaches the
  refusal through `main` with an `openspec` runner that reports it so (H-3). It also asserts the answer's
  `kind` is `'readiness'`, which makes it red before the code.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: an internal field of a helper and two tests of existing behaviour; no requirement of a spec
changes, so `skip_specs: true` is set in `.openspec.yaml`.

## Impact

- devkit-openspec: `hooks/deliver-check.mjs` (`changeApproval`, `readsByPlan`, `collectState` and their
  comments); tests in `hooks/deliver-check-records.test.mjs` and `hooks/change-loop-compozy-record.test.mjs`.
- `change-loop.mjs`'s `facts.approval` (the decide call) carries `kind` too; `decide` reads only named
  fields of it (`release`, `readiness`, `ok`, `status`, `recordedPlan`, `recorded`), so nothing changes.
- The release note `release.md` (`devkit-openspec: patch`).
- No API, event, flow or data contract changes: `deliver-check`'s output is byte-for-byte the same;
  rollback is a revert of the branch.

## Dependencies

- `lite-plan-approval-loose-ends` (archived 2026-12-07): `changeApproval`, `readsByPlan` and their
  `AC-3` tests.
- `lite-plan-approval` (archived 2026-12-06): the T9 fixtures of `change-loop-compozy-record.test.mjs`.

## Decisions cited

- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), decisions 1 and 3. Decision 1's scope sentence,
  quoted: "The rule follows the short script's flow (the flow whose `script` is `devkit-lite`); a flow of
  another script that declares an approval and no readiness stage is read as before." Its side here:
  `kind: 'plan'` is given exactly when `isLiteApprovalFlow` holds, the same test as today. Decision 3,
  quoted: "it holds no `- Readiness:` line and needs no `readiness.md`"; its other side, the full
  script's approval needing `readiness.md`, is the refusal AC-3 pins.
- No ADR is written, accepted or edited.

## Open decisions inherited

None.

## Exit criteria

- Gate (one phase, the evidence gate, after a merge of `origin/main`):
  `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`.
- `openspec validate lite-plan-approval-loose-ends-nits --type change --strict`.
