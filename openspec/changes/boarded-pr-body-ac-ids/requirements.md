<!-- devkit-stage requirements result=passed attempt=2 commit=98cc9fc4fd87fd96a899868c93ddd75c267d168f -->
# Requirements

## Request

> boarded-pr-body-ac-ids (after: train-head-ci-refused-value) — found by train-head-ci-refused-value (2026-12-06): the loop's `edit-pr-body` step stopped the first boarded pull request of the change (PR 347) for missing AC ids, and train 71 did not take it (the cause was not established, the body gap is the one fault seen); the loop writes the AC ids into the body of a boarded pull request before the train reads it, or names the missing ids in its readout. Test: in `plugins/openspec/hooks/delivery-train-next.test.mjs`, a boarded pull request whose body lacks AC ids reads the declared step.

## Assumptions

- A-1: Main does not deliver the line. `boardedSet` (`plugins/openspec/hooks/train-loop.mjs`, around line 596-606) judges each open pull request with `collectState` + `nextStep` and drops silently (`continue`) every one whose next step is not `boarded`; only `draft-pr` is named in `skipped`. A pull request whose next step is `edit-pr-body` (`deliver-check.mjs` item 8, `bodyItem`, `details.missing`) is therefore neither boarded nor skipped: the train's readout and record never say why it was not taken (PR 347, train 71).
- A-2: The fix is the line's second option: name the missing ids in the readout, by a `skipped` entry `{ number, branch, why }` whose `why` names the step and the missing items (`its body is missing AC-2, openspec/changes/<id>/evidence.md`), taken from `nextStep(state)` (`step === 'edit-pr-body'` and the step's top-level `missing` field, which `step('edit-pr-body', ..., { missing })` spreads into the step; there is no `detail.missing`). A draft pull request keeps the reason `its pull request is a draft` whatever its body: the draft is checked first and the pull request gets exactly one entry. The train never writes into a pull request body (the first option is not taken: it would make the train a writer on pull requests it only reads, ADR 0047 side).
- A-3: Only `edit-pr-body` is added. Other non-boarded steps (`fix-checks`, `answer`, `push`, ...) stay silent as today; a roadmap line of their own would cover them.
- A-4: No change to `deliver-check.mjs`, `bodyItem`, the schema of `skipped` entries or the train record: the entry shape `{ number, branch, why }` is the existing one, so the departure's JSON output (its `skipped` field), the `next` readout and `train-nothing` already carry it. The Markdown train record never lists `skipped` and is not changed.
- A-5: The test is in `plugins/openspec/hooks/delivery-train-next.test.mjs` (the line names it), on the fake git, using `boardedSet`/`next` of the train and a pull request whose body lacks an AC id; `scripts/test-map.json` already maps the file.

## Acceptance criteria

- AC-1: A change pull request whose body lacks one or more AC ids (or the change id or the `evidence.md` link) is not boarded, and `boardedSet(...).skipped` holds an entry for it with its `number`, `branch` and a `why` that names `edit-pr-body` and each missing item exactly as `bodyItem` reports it (the step's top-level `missing` field).
- AC-2: The train `next` readout and the departure's JSON output (its `skipped` field, in a departure and in the `nothing` result) carry that entry, so a train that takes nothing because of the body says which ids are missing.
- AC-3: A pull request with a complete body is boarded as before, and a pull request that stops at another step (draft, failing check, unanswered thread) reads exactly as before: no new `skipped` entry. A draft keeps the one entry with the reason `its pull request is a draft`, even when its body is incomplete.
- AC-4: `delivery-train-next.test.mjs` has a case with a pull request whose body lacks an AC id that fails without the change and passes with it.

## Out of scope

- Writing or editing a pull request body from the train, or from `boardedSet`.
- Naming the other non-boarded steps in `skipped`.
- Any change to `bodyItem`, `deliver-check.mjs`'s next-step order or the `commit-and-pr` body rule.
