<!-- devkit-stage proposal result=passed attempt=1 commit=a9db51d8011664ad01d96c5d79d495f04c04a2df -->
# Proposal

Change: `train-head-ci-refused-value` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: `requirements.md`; the roadmap line in `openspec/roadmaps/train.md`; `decisions.md`;
`release.md`). Script: `devkit`. Plan base: `a9db51d8` (its parent `bae38cbf` is `origin/main` as
last fetched; this plan fetched nothing). Every place this plan edits is named by section, function
and sentence, never by line number, because sibling changes run at the same time.

## Why

With the train on, the local delivery checker refuses a `devkit.delivery.train_head` value that
opens a quote it never closes or holds a `|` (`trainHeadOf` of `deliver-check.mjs` throws a
`ShipConfigError`), but the CI check `devkit-reviews` (`deliver-check.mjs --ci`) judges the same
value as no key, so a pull request passes in CI with a configuration the local loop reports as an
error. Train-head-gate's readiness (2026-12-05) declared the gap as this follow-up.

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs`: one new exported function, `trainHeadRefusal(root,
  schema)`, that gives the words of the local refusal (`trainHeadProblemText`, unchanged) for a
  change on a devkit script with the train on and a refused `train_head` value, and `null`
  otherwise; `checkOne` passes it to `tasksItem` as a new option, `refusal`, which `tasksItem` puts
  first among the reasons of an open item 1. So CI fails with exit 1 and item 1's reason names
  `devkit.delivery.train_head` and the value, with or without an added decision record. Every
  caller of `checkOne` gets it: the single change of a pull request, each change of a
  several-changes pull request (`runSeveral`) and each boarded change judged at its own head by a
  train's check (`judgeBoarded`). `ciTrainHeadApart` is not changed (false for a refused value);
  the local `collectState` passes no `refusal`, so the local checker is unchanged. The two comments
  above `trainHeadOf` and `ciTrainHeadApart` that state the old CI reading are rewritten.
- Tests, in `plugins/openspec/hooks/train-head-gate.test.mjs`, section T16: the case
  `train-head-gate T16 CI judges a refused value as without the key, ...` is replaced by cases where
  an unclosed quote and a `|` make `--ci` exit 1 and name the setting and the value, with and
  without an added record, alone and joined with another reason of item 1; a case where the train
  is off and the same value passes; a unit test of `trainHeadRefusal`. The `ciTrainHeadApart` test,
  its refused-value assert included, stays as it is. Section T14 gains one pattern for the flow
  page's new clause.
- `docs/openspec-flow.md`, "The simulated train head." paragraph: the sentence that refuses such a
  value with exit 3 adds that `devkit-reviews` fails on it, naming the setting.

Non-goals (requirements.md, Out of scope): the local checker's behaviour and `trainHeadProblemText`;
a refused value of any other setting; the train's own rules (`trainCheck`), which this change does
not edit (its boarded entries are judged by `checkOne`, as each change's own pull request is,
`design.md` D-3); `ciTrainHeadApart`; any ADR.

## Acceptance criteria

- AC-1 `ci-refused-fails` — With the train on and `train_head: "node -e 0` (unclosed quote) or a value holding `|`, `deliver-check --ci` for a change on a devkit script exits 1, and item 1's reason names `devkit.delivery.train_head` and the value, with and without an added decision record.
- AC-2 `ci-unchanged` — With no key, no train, or a script that is not a devkit script, CI judges every row as before; `ciTrainHeadApart` still returns false for a refused value.
- AC-3 `spec-and-test` — The delivery-train spec's "A refused value in CI" scenario says the check fails and names the setting, and the T16 test case that asserted exit 0 asserts exit 1 and the name.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: the requirement "CI asks for no simulated-head row and keeps it apart" is
  MODIFIED: its last sentence (a refused value judged as without the key) becomes "a refused value
  fails the check, item 1 naming the setting and the value", its "A refused value in CI" scenario
  is rewritten, and two scenarios are added (a value holding `|`; a refused value with no train)
  (`specs/delivery-train/spec.md`).

## Impact

- `devkit-openspec`: `deliver-check.mjs` (`trainHeadRefusal` new; `tasksItem`'s options and reasons;
  `checkOne`; two comments), the T16 and T14 tests of `train-head-gate.test.mjs`, and one sentence
  of `docs/openspec-flow.md`.
- Behaviour: a pull request whose checkout declares the train and a refused `train_head` now fails
  `devkit-reviews`; this repository's own value (`node scripts/test-suite.mjs --own-files`) is
  accepted, so its checks are unaffected. A consumer CI downloads `deliver-check.mjs` and `guard.mjs`
  (`devkit-reviews.yml` template): no new import, so the download set is unchanged.
- Existing tests: the T16 refused-value case is replaced; every other test of `tasksItem`, `checkOne`
  and `--ci` stays green unedited, as `refusal` defaults to none (`design.md` D-5, with the grep).
- `scripts/test-map.json`: not edited; every file this change touches is a key or a test it
  selects (`design.md` D-6).
- Release: `devkit-openspec` patch (`release.md`); no version, changelog line, CI pin or ADR number
  is edited by hand (ADR 0034).
- Dependencies: change `train-head-gate`, archived on `origin/main`
  (`openspec/changes/archive/2026-12-05-train-head-gate/`); this change reverses its `design.md`
  D-14's "a refused value ... CI judges the change as without the key", which that design itself
  left as a follow-up. Decisions cited: ADR 0012 (`devkit-reviews` follows the change's script),
  ADR 0022 (the delivery train), ADR 0034 (the release note), ADR 0036 and ADR 0037 (the own-files
  gates), ADR 0041 (the fake git of the suite), ADR 0046 (the simulated train head). No ADR is
  written or amended (`decisions.md`); no open decision is touched.

## Exit criteria

- `openspec validate train-head-ci-refused-value --type change --strict` passes.
- Phase 1's gate `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` and
  phase 2's evidence gate `node scripts/test-suite.mjs --own-files && python3 scripts/check.py &&
  python3 scripts/gen-catalog.py --check` exit 0, each selective part its own `pass` row in
  `evidence.md`; no whole-suite run. No real-run proof: no agent text changes (`requirements.md`,
  Answered by triage 2).
