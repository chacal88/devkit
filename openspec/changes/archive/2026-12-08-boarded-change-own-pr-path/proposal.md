<!-- devkit-stage proposal result=passed attempt=1 commit=6a8341b33794849a7d34037d2a4fe8efebbbf28d -->
# Proposal

Change: `boarded-change-own-pr-path` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, `release.md`, `specs/delivery-train/spec.md`; ADR 0022, ADR 0044, ADR 0045).
Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-7). Plan base: the branch at
`6a8341b3` (`origin/main` at `9d6ed0cc`, train 88).

## Why

In a project with a delivery train, a change whose contract is met reads `boarded` with the reason "the
change leaves with the next train", and its readout says `boarded: waiting for the next train`. Nothing
says who makes that train leave, so a change that must reach `main` soon looks stuck. ADR 0022
(decisions 1 to 3 and 5) keeps every reviewed change on a train, so the owner chose the readout only
(`requirements.md`, question 1): every text that says a boarded change waits names who departs the
train, the owner with `/devkit train` or, in a conducted run, the conductor's tick (ADR 0044 decision 12).

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs`: one private constant `TRAIN_WAIT` (H-1) is the shared
  tail of three texts: the change's `boarded` reason (the `if (train) return step('boarded', ...)` row
  of `nextStep`), the archive's `boarded` reason (the last row of the `if (train)` block of
  `archiveNext`) and the `boarded` line of `summaryOf`. The step stays `boarded`, with the same
  `number` field; no row, key, route or exit code changes. The archive's summary stays
  `merged: archive step boarded` (its `summaryOf` branch is not edited); its readout's `next:` line
  carries the reason.
- `plugins/openspec/hooks/change-loop.mjs`: the `waiting-train` reply, in `en` and in `pt-BR`, gets the
  conducted-run half (H-2).
- `plugins/openspec/hooks/flow-check.mjs`: the `boarded` reason of the flow readout, in `en` and in
  `pt-BR`, says the same (H-3). This text is a fourth one the requirements did not list; see
  "Scope note" below.
- `docs/openspec-flow.md` ("Boarding.") and `plugins/openspec/skills/ship-change/SKILL.md` (the
  `boarded` row) say the same (H-4).
- Spec delta: the scenario "Boarded with pending checks" of `delivery-train` names who departs the
  train.

Every file this change edits: the three hooks above (only the strings H-1 to H-3 name, and one new
constant), the two documents above, `plugins/openspec/hooks/delivery-train-next.test.mjs` (new tests T1
to T4 and one header line) and `plugins/openspec/hooks/flow-check.test.mjs` (new test T5). No test file
or script is added or moved, so `scripts/test-map.json` is not edited.

Not edited: `train-loop.mjs`, `delivery-row.mjs`, every other step's reason, `describeNext`,
`renderHuman`, the archive branch of `summaryOf`, `openspec/specs/roadmap-conductor/spec.md` (its
scenario "the change loop ends waiting for the next train" stays true) and ADR 0043 (a record).

Non-goals (from `requirements.md`): a declared path to `main` outside a train (a new ADR); changing when
a train departs; any other step's wording.

Scope note: the requirements name three texts in `deliver-check.mjs` and the `waiting-train` reply.
Two more texts say the same today and would contradict the new ones if left: the `pt-BR` twin of
`waiting-train` (the message table keeps both languages, `change-loop-next.test.mjs` "change-loop
replies: no internal term in either language") and the `boarded` reason of `flow-check.mjs` with its
`pt-BR` twin. The plan rewords them too (tasks 1.3 and 1.4); dropping 1.4 leaves AC-1 to AC-4 whole.

## Acceptance criteria

- AC-1: `reason-names-departure` — In a train project a change whose contract is met reads `boarded` with a reason that says it waits for the owner's train and names `/devkit train` and the conductor's tick; an archive pull request ready to board reads the same.
- AC-2: `readout-names-departure` — The one-line readout of a `boarded` step says the change waits for the owner's train and how it departs.
- AC-3: `no-routing-change` — Every step before and after `boarded` is unchanged: the existing tests of `delivery-train-next.test.mjs` and `delivery-train-boarding.test.mjs` stay green.
- AC-4: `spec-states-it` — The `delivery-train` spec's scenario `Boarded with pending checks` says the run ends naming who departs the train (a MODIFIED requirement), and `docs/openspec-flow.md` and the ship-change `boarded` row say the same.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: MODIFIED "A reviewed change boards the train" (its scenario "Boarded with pending
  checks" names who departs the train; the requirement text and the other four scenarios unchanged),
  `specs/delivery-train/spec.md`.

## Impact

- devkit-openspec: the texts of the `boarded` step in `deliver-check`, the loop's `waiting-train` reply,
  the flow readout's `boarded` reason and the `ship-change` row (`release.md`: patch).
- Repository: `docs/openspec-flow.md`; two test files.
- Projects: no step, field, route or exit code changes; a reader that matched the old sentence of a
  reason or summary reads a new one (no hook of the packs does: H-5).

Dependencies: none open. ADR 0044 decision 12 (the tick dispatches the train in a conducted run)
delivered the behaviour the new texts describe. Overlap with in-flight changes: none known to edit these
strings; the change that lands second merges the base and re-runs its evidence gate.

Exit criteria: the gates of `tasks.md` (phase 1: `node scripts/test-suite.mjs --own-files --direct`;
phase 2: `node scripts/test-suite.mjs --own-files`, the evidence gate), `python3 scripts/check.py` in
each phase, and `openspec validate boarded-change-own-pr-path --type change --strict`. No whole-suite
run. No `train head` row: the change adds no ADR (ADR 0046).

Decisions cited: ADR 0022 decisions 1 to 3 and 5 (every reviewed change leaves on a train; why no path
of its own); ADR 0044 decision 12 (the tick dispatches the train in a conducted run; outside one only
`/devkit train` does); ADR 0045 (a draft does not board, so `draft-pr` keeps its text); ADR 0034
decision 3 (the release note; no task bumps a version); ADR 0036 and ADR 0037 (the selective gates and
the map). Open decisions inherited: none.
