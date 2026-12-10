<!-- devkit-stage proposal result=passed attempt=1 commit=f0718fafa8a741f530ebb411f680d61492a8e609 -->
# Proposal

Change: `guard-bash-dispatch-rejection-message` · Date: 2026-12-10 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a (`requirements.md`, `tasks.md` holds the how, `release.md`). Plan base: `f0718faf` on `main`
`fa134c42`. Script: `devkit-lite`.

## Why

The retro of `train-pr-guard-loose-ends` (archived 2026-12-08, point 2, from a code-quality nit of its
review) declared it: when the `bash` mode of `plugins/openspec/hooks/guard.mjs` fails on its own, a
synchronous throw inside `guardBash` or a rejection of the promise it returns for a `train/<n>` head, the
process ends with Node's default exit 1 and a stack trace, not with a `devkit guard:` line. Both were
reproduced at the plan base: the payload `{"cwd":5,"tool_input":{"command":"ls"}}` exits 1 with a
`TypeError [ERR_INVALID_ARG_TYPE]` stack from `findRoot`, and a `parseTrainRecord` that throws exits 1
with the stack of `judgeTrainHeads`. A one-line message in the guard's own form is easier to diagnose.

## What Changes

- `plugins/openspec/hooks/guard.mjs`: the `bash` line of the `isMain()` dispatch at the end of the file
  calls `guardBash` inside a promise chain and ends that chain with a catch that writes
  `devkit guard: <message>` and a newline to stderr and exits 1. The catch sees a synchronous throw of
  `guardBash` and a rejection of the promise it returns alike. No other mode, no refusal, no message and
  no exit code of a normal run changes: a refusal still exits 2 through `block`, an allowed command
  still exits 0.
- `plugins/openspec/hooks/guard.test.mjs`: three new tests (named in `tasks.md`): the synchronous throw,
  the rejection, and the normal refusals kept as they are. No test file is added or moved, so
  `scripts/test-map.json` is not edited.

Non-goals (from `requirements.md`, Out of scope): the `edit`, `session`, `ask`, `ci` and lock modes are
not touched, and no existing refusal changes its wording. The exit code of a failure stays 1, as it is
today: making it a refusal (exit 2) is not asked for. `judgeTrainHeads`, `trainRecordProblem`,
`findRoot` and `readStdin` are not edited, and the input is not validated (a numeric `cwd` stays an
error, now reported in one line). The troubleshooting table of `docs/openspec-flow.md` lists refusals
and gains no row. No ADR: nothing here is a new locked decision.

## Acceptance criteria

- AC-1: `guard.mjs bash` given a stdin payload that makes `guardBash` throw (`{"cwd":5,"tool_input":{"command":"ls"}}`) exits 1 and its stderr starts with `devkit guard: ` followed by the error message.
- AC-2: that stderr holds no stack trace (no `    at ` line).
- AC-3: a payload the guard refuses the normal way keeps its own message and exit code.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. No spec states how the guard reports its own failure; the change alters the form of an error
exit, not a requirement, so `skip_specs: true` is set in the change's `.openspec.yaml`.

## Impact

- `devkit-openspec` (pack): `plugins/openspec/hooks/guard.mjs` (the dispatch line) and
  `plugins/openspec/hooks/guard.test.mjs` (three tests). A patch release, through `release.md`.
- Other packs, `scripts/`, docs, CI: none.
- Decisions cited: ADR 0034 (the delivery writes the version and the changelog from `release.md`), ADR
  0036 (the change runs the tests its files map to: `guard.mjs` maps to `guard.test.mjs`, a `direct`
  entry of `scripts/test-map.json`), ADR 0041 (a local `--own-files` gate runs on the fake git; the new
  tests reuse the fixtures of the existing `conductor train pr:` tests, which already run under it, and
  the synchronous-throw test reaches no git call). Open decisions inherited: none.
- Exit criteria: `openspec validate guard-bash-dispatch-rejection-message --type change --strict`,
  `node scripts/test-suite.mjs --own-files --direct`, `node scripts/test-suite.mjs --own-files` and
  `python3 scripts/check.py` pass.
