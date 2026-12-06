<!-- devkit-stage proposal result=passed attempt=2 commit=3b9d529134565d2031d41f8faf046809f6998f50 -->
# Proposal

Change: `train-leave-argument-checks` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line found by the code-quality review of
`train-draft-boarding`, 2026-12-05; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the
how is in [tasks.md](tasks.md), H-1 to H-3). Plan base: the branch at `3b9d5291`, which merged `origin/main`
at `a2dc26d0` (train 65; it touches none of this change's files).

## Why

ADR 0045 decision 3 and the `delivery-train` spec make the `--leave`/`--why` flags of `train-loop.mjs
depart` a contract that refuses before anything is built, yet two holes let a bad request through:
`depart --leave 12 --why --update` reads `--update` as the reason of 12 and departs a new train instead of
refusing the forgotten reason, and the exported `depart()` accepts a `leave` list that names one number
twice, which the command line refuses. The first takes a pull request off a train with the reason
`--update`; the second lets an API caller do what the command line cannot.

## What Changes

- `parseDepart` in `plugins/openspec/hooks/train-loop.mjs`: when the argument after `--why` is one of the
  options `--update`, `--lang`, `--leave` or `--why`, it is not consumed as the reason; the departure is
  refused (exit 2, result `refused`, the `train-refused` reply) with
  `--leave <n>: --why has no reason (the next argument is the option <opt>)`. A `--why` with no `--leave`
  before it keeps its own text, `--why has no --leave before it`. A free reason that starts with `--` but
  is no option of `depart` (for example `--force-it`) stays a valid reason.
- `leaveProblem` in the same file: a number given twice in `leave` is refused with the command line's text
  `--leave <n> is given twice`, checked in leave order with the reason checks, so `depart()` refuses what
  `depart` on the command line refuses, before any gh call or lock.
- Two new tests in `plugins/openspec/hooks/delivery-train-after.test.mjs`, beside T22, one per guard.

Non-goals: any other option check of `depart`; the `next` and `wait` commands; screens; ADRs; the spec
text (the behaviour is the one the spec already states).

## Acceptance criteria

- AC-1: `depart --leave 12 --why --update` is refused (exit 2, result `refused`, error names `--leave 12` and the option `--update`), the option is not read as the reason, and no train departs.
- AC-2: `depart()` called with the same number twice in `leave` is refused with the command line's text `--leave 12 is given twice`, with no gh call and no lock.
- AC-3: each refusal has its own test in `plugins/openspec/hooks/delivery-train-after.test.mjs`, beside T22.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: `openspec/specs/delivery-train/spec.md` already requires that a number given twice and a `--leave`
without its `--why` are refused before anything is built; this change restores that specified behaviour,
so it sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: `plugins/openspec` only: `plugins/openspec/hooks/train-loop.mjs` (`parseDepart`,
  `leaveProblem`) and `plugins/openspec/hooks/delivery-train-after.test.mjs`. No skill, agent, schema,
  message table key or manifest changes; `render(lang, 'train-refused')` is reused.
- Tests: no file is added or moved, so `scripts/test-map.json` is not edited; its `files` and `direct`
  entries for `train-loop.mjs` already list `delivery-train-after.test.mjs`.
- Dependencies: `train-draft-boarding` (archived 2026-12-05), which brought the flags. Decisions cited:
  ADR 0045 (the flags' contract), ADR 0022 (the train), ADR 0034 (the release note), ADR 0036 and ADR 0037
  (the selective gate), ADR 0041 (the fake git by default).
- Open decisions inherited: none.

Exit criteria: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, and
`node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs` green, each saved under
`proof/`; `openspec validate train-leave-argument-checks --type change --strict` passes.
