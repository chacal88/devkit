<!-- devkit-stage proposal result=passed attempt=2 commit=98cc9fc4fd87fd96a899868c93ddd75c267d168f -->
# Proposal

Change: `boarded-pr-body-ac-ids` · Date: 2026-12-07 · Owner: the devkit owner · Script: `devkit-lite` (no `design.md`) ·
PRD / tech spec: n/a · Requirements: [requirements.md](requirements.md) · Plan base: `main` at ea12f76e (merge of #382).

## Why

`boardedSet` (`plugins/openspec/hooks/train-loop.mjs`) judges each open pull request with the delivery check and
drops every one whose next step is not `boarded`, naming only a draft in `skipped`. When the first pull request of
`train-head-ci-refused-value` (PR 347) stopped at `edit-pr-body` for missing AC ids, train 71 did not take it and
neither its readout nor its output said why. The owner could not tell a body gap from any other reason.

## What Changes

- `plugins/openspec/hooks/train-loop.mjs`, `boardedSet` only: a pull request whose next step is `edit-pr-body`
  gets a `skipped` entry `{ number, branch, why }` with `why` =
  `its next step is edit-pr-body: its body is missing <items>`. The `<items>` are the step's `missing` list joined
  by `, `, exactly as `bodyItem` (`deliver-check.mjs`) reports them: the change id, each AC id, the
  `openspec/changes/<id>/evidence.md` link, in that order. The function's header comment says so too.
- Every other step that keeps a pull request off (`fix-checks`, `answer`, `verify`, `push`, ...) stays silent, as
  today (A-3). A draft keeps its one entry with the reason `its pull request is a draft`, whatever its body: in
  `boardedSet` the draft is checked first. `nextStep` (unchanged) gives a draft with an incomplete body
  `edit-pr-body` before `draft-pr`, so `boardedSet` reads the draft from the state it already collected
  (`state.pr.isDraft`, which `collectState` sets in a train project). Such a draft got no entry before this
  change; it now gets the draft's entry, never the body's.
- `docs/openspec-flow.md`: the "Drafts and pull requests taken off" paragraph names the new entry.
- One new test block in `plugins/openspec/hooks/delivery-train-next.test.mjs`. It is written red first.
- No change to `deliver-check.mjs`, `bodyItem`, `nextStep`'s order, the entry shape, the `train-nothing` reply text
  or the train record files (A-4). The train never writes a pull request body (A-2, out of scope).

Requirements wording settled in `requirements.md` itself (same ids): the missing list is the step's top-level
`missing` field (`step('edit-pr-body', ..., { missing })` spreads it), not a `detail.missing`; AC-2's record is the
`skipped` field of the departure's JSON output (the Markdown record under `openspec/trains/<n>.md` or
`<git common dir>/devkit-trains/<n>.md` never listed `skipped` and stays as it is); AC-3 states the draft's reason.

Drift resolved here:
- A-2 cites "ADR 0047 side" for why the train does not write bodies. ADR 0047 (train failure record) does not state
  that, so this plan rests the choice on the requirements' out-of-scope list and cites no ADR for it.

## Acceptance criteria

- AC-1: A change pull request whose body lacks one or more AC ids (or the change id or the `evidence.md` link) is not boarded, and `boardedSet(...).skipped` holds an entry for it with its `number`, `branch` and a `why` that names `edit-pr-body` and each missing item exactly as `bodyItem` reports it (the step's top-level `missing` field).
- AC-2: The train `next` readout and the departure's JSON output (its `skipped` field, in a departure and in the `nothing` result) carry that entry, so a train that takes nothing because of the body says which ids are missing.
- AC-3: A pull request with a complete body is boarded as before, and a pull request that stops at another step (draft, failing check, unanswered thread) reads exactly as before: no new `skipped` entry. A draft keeps the one entry with the reason `its pull request is a draft`, even when its body is incomplete.
- AC-4: `delivery-train-next.test.mjs` has a case with a pull request whose body lacks an AC id that fails without the change and passes with it.

## Capabilities

### New Capabilities

### Modified Capabilities
- `delivery-train`: one ADDED requirement. A departure (and `next`) lists a change pull request kept off by its
  incomplete body in `skipped`, naming the missing items; a draft keeps its one draft entry whatever its body. Other
  non-boarding steps stay out of `skipped`.

## Impact

- devkit-openspec: `train-loop.mjs` `boardedSet` gains one branch. Its callers, `depart` (the `nothing` result and
  every departure's `skipped`) and `next` (the `train-nothing` end's and the `depart` action's `detail.skipped`),
  pass the list on unchanged. The CompozyOS train loop runs the same script (ADR 0045 decision 7), so it inherits the
  entry with no edit.
- Shared functions touched: `boardedSet` (edited). `collectState`, `nextStep` and `bodyItem` (`deliver-check.mjs`) are
  only read.
- Docs: `docs/openspec-flow.md`, one sentence.
- Tests: `delivery-train-next.test.mjs`, new cases only. `scripts/test-map.json` already maps the file under
  `train-loop.mjs` (`files` and `direct`), so the map needs no edit.
- Decisions cited: ADR 0022 decision 2 (the body is part of the boarding contract); ADR 0045 decision 1 (the
  departure's `skipped` list, a draft's entry). No new ADR. Open decisions inherited: none.
- Exit: `openspec validate boarded-pr-body-ac-ids --type change --strict`;
  `node scripts/test-suite.mjs --own-files --direct`; `node scripts/test-suite.mjs --own-files`;
  `python3 scripts/check.py`.
