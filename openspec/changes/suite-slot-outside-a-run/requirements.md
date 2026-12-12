<!-- devkit-stage requirements result=passed attempt=1 commit=5a676ada605f4e35cd95276bb34b8d9ffaadf227 -->
# Requirements

## Request

> - [ ] suite-slot-outside-a-run (after: helper-conductor) — found by helper-conductor's retro (2026-11-30): a whole-suite lock built by hand in a session waited on itself for an hour (its `pgrep -f` pattern matched its own `bash -c` line), the second time this class cost hours (coordinator-loop-fixes, 2026-11-25); `roadmap-loop.mjs test-run` caps tests only in a project whose run file records a task. Let a typed session take the machine's whole-suite or gate slot through `test-run` with no run file (the same ledger, `test-slots.mjs`), so no brief has to build a wait on another process, with a `test-slots.test.mjs` test that two such calls run one after the other and a `CONTRIBUTING.md` sentence naming the command for a whole-suite run.

Classification: domain=process type=feature flags=[] (confirmed)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The typed form is `roadmap-loop.mjs test-run --kind suite|gate -- <command>` (or `-- <program> <arg>...`), with neither `--change` nor `--train`. Every form with `--change` or `--train` keeps its behaviour.
- With no conducted run on the clone, a typed gate call has 2 gate slots (`run-file.mjs#DEFAULT_GATES`) and the call sets no `DEVKIT_TEST_CONCURRENCY` (the caller's environment passes through). With a conducted run on the clone, that run's `capacity` applies, `gates` and `concurrency`.
- The ledger entry's `owner` of a typed call is the folder name of the worktree the call runs in.
- The ledger's admission rules and shape in `plugins/openspec/hooks/test-slots.mjs` do not change.
- The `CONTRIBUTING.md` command is `node plugins/openspec/hooks/roadmap-loop.mjs test-run --kind suite -- node scripts/test-suite.mjs`.
- No ADR: a spec delta on `roadmap-conductor` and `docs/openspec-flow.md`; ADR 0044 decision 13 is served, not changed.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `typed-suite-calls-take-turns` — with no run file, two `test-run --kind suite` calls started together run one after the other; the second prints `devkit-test: waiting for a whole-suite slot (<folder>)`, and the ledger holds no entry after both end.
- AC-2 `typed-gate-takes-a-gate-slot` — with no run file, two typed gate calls run at once, a third waits with `devkit-test: waiting for a gate slot (2 of 2 in flight)`, and the call adds no `DEVKIT_TEST_CONCURRENCY`.
- AC-3 `typed-call-takes-the-runs-caps` — with a conducted run on the clone, a typed call waits by that run's `gates` and its command gets `DEVKIT_TEST_CONCURRENCY` set to the run's `concurrency`.
- AC-4 `every-other-test-run-stays` — with no conducted run, `test-run --change <id>` and `test-run --train` run at once and write no ledger, and `node scripts/test-suite.mjs` started plainly runs while another process holds the suite slot and leaves the ledger as it was.
- AC-5 `the-command-is-written-down` — `CONTRIBUTING.md` names the command for a whole-suite run and says a `test-run` is not nested inside another; `docs/openspec-flow.md` says a typed call takes a slot outside a run.

## Out of scope

- A whole-suite run and a selective run excluding each other, and `scripts/test-suite.mjs` taking a lock itself (roadmap line `suite-lock-in-runner`).
- A `test-run` nested inside a held suite slot waiting on itself (goes to the retro as a roadmap line).

## Coordinator's answers

Asked of the coordinator session on 2026-12-12; the reply was "ok to 1 to 5", with two cares for the plan: a plain `node scripts/test-suite.mjs` stays uncapped and unrecorded, pinned by a test; the nested-call wait goes to the retro as a roadmap line besides the `CONTRIBUTING.md` sentence.

1. [edges] Caps of a typed call → 2 gate slots and no `DEVKIT_TEST_CONCURRENCY` with no run file; a conducted run's caps when the clone has one.
2. [edges] Owner string → the worktree's folder name.
3. [edges] Nested call → out of scope, named in `CONTRIBUTING.md`.
4. [end effect] `CONTRIBUTING.md` command → the one above.
5. [project rules] ADR → none.
