<!-- devkit-stage proposal result=passed attempt=2 commit=5a676ada605f4e35cd95276bb34b8d9ffaadf227 -->
# Proposal

Change: `suite-slot-outside-a-run` · Script: `devkit-lite` (no `design.md`: the how is in
[tasks.md](tasks.md), H-1 to H-6) · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1 with the coordinator's answers,
[release.md](release.md), ADR 0044 decision 13, ADR 0037). Plan base: `5a676ada` on `main` `96a99218`.

## Why

A session that wants the machine's whole-suite run to itself builds its own wait on another process,
and twice that wait has cost hours (coordinator-loop-fixes, 2026-11-25; helper-conductor's retro,
2026-11-30, where a `pgrep -f` pattern matched its own `bash -c` line and waited on itself for an
hour). The machine already has a ledger of test slots (`plugins/openspec/hooks/test-slots.mjs`), but
`roadmap-loop.mjs test-run` takes a slot only in a clone whose run file records a conducted run, so a
session outside a run has no command to wait with.

## What Changes

- `roadmap-loop.mjs test-run` gains a typed form, `test-run --kind suite|gate -- <command>` (or
  `-- <program> <arg>...`), with neither `--change` nor `--train`. Today that form is a usage error
  (exit 3). The typed form always takes its slot of the machine's ledger, under the ledger's unchanged
  rules (one whole suite at a time, the train first, the gates up to a cap), whether or not a run is
  conducted on the clone. The slot's `owner` is the folder name of the worktree the call runs in.
- With no conducted run on the clone, a typed gate counts 2 gate slots (`run-file.mjs#DEFAULT_GATES`)
  and the call sets no `DEVKIT_TEST_CONCURRENCY` (the caller's environment passes through). With a
  conducted run, that run's `capacity` applies (`gates` and `concurrency`), as for `--change`.
- Every form with `--change <id>` or `--train` keeps its behaviour: outside a conducted run it runs at
  once and writes no ledger. `--change ''` and a `--change` with no value stay usage errors. A plain
  `node scripts/test-suite.mjs`, started without `test-run`, stays uncapped and unrecorded: it neither
  waits for a held slot nor touches the ledger.
- `test-slots.mjs` keeps its admission rules and its ledger shape; only its header comment, which
  says a conducted run is the reason for the ledger and that `owner` is a change id or `@train`, is
  corrected.
- `CONTRIBUTING.md` names the command for a whole-suite run,
  `node plugins/openspec/hooks/roadmap-loop.mjs test-run --kind suite -- node scripts/test-suite.mjs`,
  and says a `test-run` is not nested inside another one's command. `docs/openspec-flow.md` ("The
  test capacity") and `plugins/openspec/README.md` (the `test-slots.mjs` row) say a typed call takes a
  slot outside a run, replacing the sentences that say a clone with no conducted run is never capped.
- The command's usage line (`USAGE` in `roadmap-loop.mjs`, printed on every usage error of the
  script) shows `--change <id> | --train` as optional.

Surfaces that print or state the `test-run` command, and what this change does on each: the usage
line of `roadmap-loop.mjs` (shows the typed form); `CONTRIBUTING.md` (new paragraph with the typed
command); `docs/openspec-flow.md` (the typed form named, the not-capped sentence rewritten);
`plugins/openspec/README.md` row of `test-slots.mjs` (the not-capped clause rewritten). Not changed,
because their `--change <id>` / `--train` forms keep their behaviour: the cap sentence of every
conducted run's brief (`capSentence`), the step 5 "Test capacity" of
`plugins/openspec/skills/devkit/SKILL.md`, the train's departure part of the same skill, the
`pr-verifier` agent and its CompozyOS copy (the `trainHead` command), and ADR 0044 (accepted, not
edited). No roadmap row prints the command.

### Non-goals

- `scripts/test-suite.mjs` taking a lock itself, and a whole-suite run and a selective run excluding
  each other (roadmap line `suite-lock-in-runner`).
- A typed `test-run` nested inside a held whole-suite slot waiting on itself: named in
  `CONTRIBUTING.md` only; the fix goes to a roadmap line at the retro (`tasks.md`, Workflow follow-up).
- Any change of `capSentence`, the briefs, the skill or the ledger's admission rules, an option to
  shorten the 15-second wait step, or a new environment variable.

## Acceptance criteria

- AC-1 `typed-suite-calls-take-turns` — with no run file, two `test-run --kind suite` calls started
  together run one after the other; the second prints
  `devkit-test: waiting for a whole-suite slot (<folder>)`, and the ledger holds no entry after both
  end.
- AC-2 `typed-gate-takes-a-gate-slot` — with no run file, two typed gate calls run at once, a third
  waits with `devkit-test: waiting for a gate slot (2 of 2 in flight)`, and the call adds no
  `DEVKIT_TEST_CONCURRENCY`.
- AC-3 `typed-call-takes-the-runs-caps` — with a conducted run on the clone, a typed call waits by
  that run's `gates` and its command gets `DEVKIT_TEST_CONCURRENCY` set to the run's `concurrency`.
- AC-4 `every-other-test-run-stays` — with no conducted run, `test-run --change <id>` and
  `test-run --train` run at once and write no ledger, and `node scripts/test-suite.mjs` started plainly
  runs while another process holds the suite slot and leaves the ledger as it was.
- AC-5 `the-command-is-written-down` — `CONTRIBUTING.md` names the command for a whole-suite run and
  says a `test-run` is not nested inside another; `docs/openspec-flow.md` says a typed call takes a
  slot outside a run.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: the requirement "The gates and the files at once are capped by the run file"
  keeps its caps and says that, outside a conducted run, only the typed call of the run's test command
  takes a slot (every other call, a plain suite run included, stays uncapped); a new requirement says
  the typed call takes the machine's slot in every project, named by its worktree's folder, at 2 gates
  and the caller's own files-at-once setting with no conducted run, and at the run's caps with one.

## Impact

- Code: `plugins/openspec/hooks/roadmap-loop.mjs` (`testRunCmd`, its comment, the `USAGE` line, the
  `run-file.mjs` import gains `DEFAULT_GATES`); `plugins/openspec/hooks/test-slots.mjs` (header
  comment only).
- Tests: `plugins/openspec/hooks/test-slots.test.mjs` (four new tests, one usage test's case list
  edited), `plugins/openspec/hooks/test-suite.test.mjs` (one new test).
- Docs: `CONTRIBUTING.md`, `docs/openspec-flow.md`, `plugins/openspec/README.md`.
- Not touched: `scripts/test-suite.mjs`, `scripts/test-map.json` (no file added or moved; every
  touched file is covered, H-5), `CLAUDE.md`, `openspec/standing-answers.md`, every ADR, every skill
  and agent, `run-file.mjs`, the canonical specs.
- Release: devkit-openspec, patch ([release.md](release.md)); the delivery writes the version and the
  changelog entry at the merge (ADR 0034).
- Rollback: revert the merge; the typed form becomes a usage error again and the ledger's file is
  read the same by both versions (no shape change).

## Decisions cited

- ADR 0044 decision 13 ("The conductor owns the machine's test capacity. On one machine at most one
  whole-suite run is in flight at a time, and the train's run goes first"): served, not changed; the
  typed call uses the same ledger and rules, so the train still goes first.
- ADR 0037, rejected alternative "A global lock so only one suite runs per machine" (con: "A second
  gate waits for the whole first one"): not taken; the typed call is opt-in, a typed gate takes a gate
  slot (two at once by default) and never waits for a change's whole suite, and a plain run takes no
  lock.
- ADR 0026 (amended by ADR 0044) and ADR 0036: the suite and `--own-files` are unchanged.
- ADR 0034 (release at merge): `release.md` carries the release.
- No new ADR (requirements.md, answer 5).

## Open decisions inherited

None.

## Exit criteria

Checks before the gate: `openspec validate suite-slot-outside-a-run --type change --strict`; the
touched test files alone
(`node scripts/test-suite.mjs plugins/openspec/hooks/test-slots.test.mjs plugins/openspec/hooks/test-suite.test.mjs`,
a plain check, tasks.md 1.7); `python3 scripts/check.py`; `python3 scripts/gen-catalog.py --check`. The
one gate: the evidence gate `node scripts/test-suite.mjs --own-files`, after the merge of `origin/main`
and under a slot the coordinator grants (tasks.md, 1.10 and 1.11).
