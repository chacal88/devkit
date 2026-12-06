<!-- devkit-stage requirements result=passed attempt=1 commit=a9db51d8 -->
# Requirements

## Request

> train-head-ci-refused-value (after: train-head-gate) — declared by train-head-gate's readiness (2026-12-05): with the train on, CI judges a `devkit.delivery.train_head` value the delivery checker refuses (an unclosed quote, a `|`) as no key, so `devkit-reviews` passes a configuration the local loop reports as an error; its test: a T16 case of `train-head-gate.test.mjs` where a refused value makes `--ci` exit 1 and name the setting

## Assumptions

Classification: domain=process type=bug flags=[contract] (confirmed)

Confirmed by the coordinator's session on the owner's delegation, 2026-12-06.

- In CI (`deliver-check.mjs --ci`, the check `devkit-reviews`), with the train on (`readTrainSetting(root).suite !== null`) and the change on a devkit script, a `devkit.delivery.train_head` value `readTrainHeadSetting` refuses (an unclosed quote, a `|`) fails the check with exit 1, item 1 (`tasks`) open, its reason naming `devkit.delivery.train_head` and the value, the same words the local checker's `ShipConfigError` carries (`trainHeadProblemText`).
- It fails with or without an added decision record, as the local `trainHeadOf` throws before it reads the records.
- With the train off, or with no key, or a script that is not a devkit script, CI judges as before.
- The settings are read from the checkout's `openspec/config.yaml`, as `ciTrainHeadApart` reads them.
- `ciTrainHeadApart` is unchanged (false for a refused value); the delivery-train spec's "A refused value in CI" scenario and the sentence above it are rewritten, and the T16 case of `train-head-gate.test.mjs` that asserts exit 0 is replaced.

## Acceptance criteria

- AC-1 `ci-refused-fails` — With the train on and `train_head: "node -e 0` (unclosed quote) or a value holding `|`, `deliver-check --ci` for a change on a devkit script exits 1, and item 1's reason names `devkit.delivery.train_head` and the value, with and without an added decision record.
- AC-2 `ci-unchanged` — With no key, no train, or a script that is not a devkit script, CI judges every row as before; `ciTrainHeadApart` still returns false for a refused value.
- AC-3 `spec-and-test` — The delivery-train spec's "A refused value in CI" scenario says the check fails and names the setting, and the T16 test case that asserted exit 0 asserts exit 1 and the name.

## Out of scope

- The local checker's behaviour and `trainHeadProblemText`; a refused value of any other setting; the train's own check (`trainCheck`).

## Answered by triage

1. [end effect] Does the local loop report a refused value as an error? → Yes, `trainHeadOf` throws `ShipConfigError` with the train on. (source: `plugins/openspec/hooks/deliver-check.mjs:765`)
2. [project rules] Is a real-run proof required? → No: no agent text changes. (source: `CLAUDE.md:50`)

## Questions asked

Answered by the coordinator's session on the owner's delegation, 2026-12-06.

1. [scope] Fail only when the branch adds a record? → No, as the local checker: with the train on, any refused value.
2. [edges] Where does CI read the value? → The checkout's `openspec/config.yaml`, as D-14 of train-head-gate does.
