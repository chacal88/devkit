<!-- devkit-stage proposal result=passed attempt=1 commit=7339c93919c633b59d62488077c99e70c64b09a2 -->
# Proposal

Change: `lite-plan-approval` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`requirements.md`, `decisions.md`, `release.md`, the record `docs/adr/lite-plan-approval.md`, cited
`ADR [lite-plan-approval]`, status proposed). Base: `origin/main` at `d6be9451` (train 54), merged
into the branch as `62ab598f`; the branch was opened on `4cdd24e1` (train 53). Train 54 (change
`adr-stale-number-lines`) edits only the Number lines of ADRs 0036, 0037, 0038, 0044 and 0045 and
OpenSpec records: no file this plan edits, no release number and no ADR number it cites changed.

## Why

`CLAUDE.md` (Gates) says the owner approves the plan before `implement`, but the short script
(`devkit-lite`) declares no approval: its loop hands the implementer as soon as the tasks are written,
the guard keeps product code open from the start, and the approval of `adr-0039-number-line` lived only
in a conversation no checker or reviewer can read. The owner chose, in this change's grill, a recorded
approval on the short script over rewording the rule.

## What Changes

- **Flow version 3 of `devkit-lite`** (`flow.json`, a new kept `flows/3.json`, its digest in
  `scripts/released-flows.json`, `FLOW_VERSIONS` raised to 3; both schema copies): an `approval` stage,
  role `owner`, after `tasks`. No `readiness` stage. Versions 1 and 2 stay byte for byte as released,
  and a change on them is asked nothing new (ADR 0021: a change follows the flow it records).
- **The schema** declares an `approval` artifact after `tasks` with its own template (no
  `- Readiness:` line); `apply` still requires `tasks`, because OpenSpec cannot tell flow versions
  apart and the loop and the guard enforce the stage by flow.
- **The approval reader** (`approvalState`) gains a mode for the short script's flow: the
  approval is current when it says `- Status: APPROVED`, its `- Plan:` digest is the plan's digest
  now and, with a release note, its `- Release note:` hash is the note's. A tick and the evidence
  change no digest. The default call keeps today's result, key for key.
- **The checkers**: the stage checker stops at the approval and, once the work started, marks it
  stale when the plan digest moved; the delivery checker answers `stop-plan-approval` for such a
  change with no current approval, before or after the start; the conductor's planning row answers
  `approve`; the loop ends `waiting-for-owner` (`waiting-approval`, with its own reply that does not
  say the plan was reviewed) and hands no implementer.
- **The record**: `change-loop.mjs record-approval` (the CompozyOS kit's step) and the session's
  `ship-change` form write `approval.md` with `- Status: APPROVED` and `- Plan:`, no `- Readiness:`;
  `accept-decisions` reads the same mode.
- **The guard**: on such a change, product code stays closed to every agent and to the main session
  until `approval.md` says `- Status: APPROVED`; after it, open as the short script opens it today.
- **Documents**: the flow page, the pack README, the `ship-change` and `devkit` skills, the roles page,
  the CompozyOS kit page, `CONTRIBUTING.md` (the `readerRelease` rule for a change with a release
  note), a Note on ADR 0016 and the ADR list of `openspec/config.yaml` state the new rule; no shipped
  file still says that a new short-script change has no plan approval.

Non-goals: no readiness stage on the short script; no change to `CLAUDE.md`; no approval asked of a
change open on flow 1 or 2 (moving one stays the owner's `change-loop.mjs flow <id>`); no change to the
`devkit-reviews` CI check, the pull-request gate or the full script; no change for a flow of another
script that declares an approval and no readiness (every reader keys the new rule on the
`devkit-lite` script, `design.md` D-0); no code moved between files.

## Acceptance criteria

- AC-1 `lite-stops-for-approval`: on a `devkit-lite` change opened on flow version 3, once the tasks are written, `change-loop.mjs next` ends `waiting-for-owner` for the plan approval and hands no implementer.
- AC-2 `lite-code-closed-before-approval`: on that change, before the approval, the guard refuses a write of product code by the main session and by an agent; after the approval it allows what the short script allows today.
- AC-3 `lite-approval-recorded`: `change-loop.mjs record-approval` on that change writes `approval.md` with `- Status: APPROVED` and `- Plan:`, with no `- Readiness:` line and without a `readiness.md`, and the next `next` hands the implementation.
- AC-4 `lite-approval-goes-stale`: an edit of a plan file or of `release.md` after the approval, before or after the implementation started, makes `next` ask for the approval again; a ticked task or an evidence file does not.
- AC-5 `older-lite-flows-unchanged`: a `devkit-lite` change on flow version 1 or 2 is asked for no approval and keeps product code open, as before.
- AC-6 `lite-approval-in-run-and-compozy`: a roadmap run and the CompozyOS driver ask for, delegate and record the short script's approval by the same paths as the full script's.
- AC-7 `lite-ship-change-needs-approval`: the delivery checker answers `stop-plan-approval` for a flow 3 `devkit-lite` change with no current approval, and `ship-change` states that the recorded approval is its go-ahead.
- AC-8 `lite-approval-documented`: the schemas, the specs, `docs/openspec-flow.md`, the skills and the proposed ADR state the new rule, and no file that ships still says that a new short-script change has no plan approval.
- AC-9 `lite-approval-real-run`: a real run in a scratch repository shows the stop for the approval, the refused write before it, the recorded `approval.md` and the implementer handed after it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-stages`: the short script declares the approval from flow version 3; the short script's
  approval, its staleness before and after the start, the delivery checker's row, the summary, the
  product-code gate (the short script's flow only), and the shipped flow versions.
- `change-coordination`: a `devkit-lite` change opened with this release records flow version 3.
- `change-delivery`: the plan approval covers the release note on the short script too.
- `compozy-driver`: the CompozyOS record step writes the short script's approval without a readiness
  hash.
- `roadmap-conductor`: the summary of a short-script plan approval names no records.
- `file-writers`: the E2E tester on the short script follows the plan approval of flow version 3.

## Impact

- `plugins/openspec` (devkit-openspec, minor): `hooks/flow-check.mjs`, `hooks/deliver-check.mjs`,
  `hooks/conduct-check.mjs`, `hooks/change-loop.mjs`, `hooks/guard.mjs` (narrow edits, function by
  function, `design.md` D-12); `schemas/devkit-lite/` (`flow.json`, `flows/3.json`, `schema.yaml`,
  `templates/approval.md`); `skills/ship-change/SKILL.md`, `skills/devkit/SKILL.md`, `README.md`; their
  tests.
- This repository: `openspec/schemas/devkit-lite/` (the byte-identical copy),
  `scripts/released-flows.json`, `docs/openspec-flow.md`, `docs/roles.md`, `docs/compozy-kit.md`,
  `CONTRIBUTING.md`, `docs/adr/0016-stage-roles-write-their-own-files.md` (a Note),
  `openspec/config.yaml` (the ADR list).
- `plugins/compozy` (the kit): no file changes; its `record-approval` call reaches the new mode.
- Projects: a `devkit-lite` change opened after the update stops once for the owner's approval; changes
  under way keep their flow. A project's `devkit-reviews` workflow pin moves with the release, as
  today.

Dependencies: ADR 0010 decision 6, ADR 0011, ADR 0016 decision 2 (amended), ADR 0021, ADR 0024
decision 4, ADR 0034 (the release note), ADR 0046 (this change adds a record, so its evidence carries
a `train head` row). Open decisions inherited: `ADR [lite-plan-approval]` stays proposed until the
owner accepts it, outside the tasks.

Exit criteria: `openspec validate lite-plan-approval --type change --strict`; each phase gate
(`node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py`); the evidence gate
(`node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`,
`python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`,
`claude plugin validate .`); the real run of AC-9 in `evidence.md` before the first review round.
