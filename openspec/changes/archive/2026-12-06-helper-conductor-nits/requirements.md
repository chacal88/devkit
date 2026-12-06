<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> helper-conductor-nits (after: helper-conductor) — review nits of helper-conductor (2026-11-30), none blocking: `tryTakeSlot` of `plugins/openspec/hooks/test-slots.mjs` judges a slot alive by `process.kill(pid, 0)` only, so a reused pid keeps a dead run's slot (bound it with the entry's `at`); `readsAsGate` of `plugins/openspec/hooks/change-loop.mjs` neither flags nor reads near-misses such as `gate:` or `Gate :`; the conductor skill tests of `roadmap-loop-conductor.test.mjs` (lines 2050 to 2138) and of `review-round.test.mjs` pin regexes and exact sentences of `SKILL.md` prose; the `DEVKIT_TEST_CONCURRENCY` ceiling test of `plugins/openspec/hooks/test-suite.test.mjs` (lines 229 to 252) tells one file from two through `PROBE_WAIT_MS` sleeps and can flake on a loaded machine (a marks file with start and end order is steadier).

## Assumptions

- Confirmed by the coordinator under the owner's standing delegation, 2026-12-06: yes to the five proposals below (2 h bound; mark only; each test keeps its invariant; only the ceiling-1 case; nothing else).
- `liveOnly` in `plugins/openspec/hooks/test-slots.mjs` judges an entry (the `suite`, `trainWaiting` and each `gates` entry) dead when its pid is dead, or when its `at` parses as a date and is more than 2 hours older than now. An empty or unparsable `at` keeps the judgement by pid alone. `readSlots` and `tryTakeSlot` both go through `liveOnly`, so a reader and a taker agree. The bound is a named constant of that file; `liveOnly` takes the clock as a parameter so the tests need no real wait.
- `readsAsGate` in `plugins/openspec/hooks/change-loop.mjs` also reads `gate:` and `Gate :` (a text that starts with `gate`, in any case, and is not exactly `Gate:`) as a task that looks like a gate, so `handedOutcome` ends the run `gate-form` for it; the checker's own reading of a gate task is untouched, and a task `Gate: ...` still reads as a gate.
- The conductor skill tests of `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` (lines 2050 to 2138) and the `text` tests of `plugins/core/skills/review-change/scripts/review-round.test.mjs` that read `SKILL.md` prose keep every invariant they pin; each regex or exact sentence is replaced by the stable marks (command names, flags, action kinds, file names). `tasks.md` names, per test, its invariant, its layer and its suite before the change.
- The ceiling-1 case of the `suite-capacity AC-22` test in `plugins/openspec/hooks/test-suite.test.mjs` reads start and end marks that each probe appends to one marks file and asserts that the first file's end precedes the second file's start; it no longer depends on a `PROBE_WAIT_MS` deadline running out. The cases with a value that is ignored and with a ceiling above `--concurrency` are untouched.
- No `SKILL.md`, no agent text and no output of a script changes, so no real run of an agent is part of the proof.

## Acceptance criteria

- AC-1: `readSlots` and `tryTakeSlot` drop an entry whose pid is alive but whose `at` is more than 2 hours old, and keep one whose `at` is 2 hours old or less, one with an empty `at` and one with an unparsable `at` (each of the three entry kinds, a test per condition).
- AC-2: A task whose text starts `gate:` or `Gate :` ends a no-progress re-hand `gate-form`; a task `Gate: x` does not, a task `Gatehouse` is unchanged from today; neither near-miss is accepted as a gate.
- AC-3: Each reworded skill test passes on today's text, names its invariant in `tasks.md`, and goes red under one mutation of that invariant (shown in `evidence.md`); no test is dropped.
- AC-4: The ceiling-1 case fails when two files run at once under `DEVKIT_TEST_CONCURRENCY=1` and passes when they run one after the other, whatever the load, with no wait on a deadline.
- AC-5: No other behaviour changes.

## Out of scope

- Any other nit of helper-conductor, the ledger's format, docs, and a change to any `SKILL.md`.

## Questions asked

1. [scope] Bound a slot by the entry's `at`: how old, and where? → 2 h, in `liveOnly` (coordinator, 2026-12-06).
2. [scope] Mark only, or also accept `gate:` and `Gate :` as a gate? → mark only.
3. [project rules] Reword the prose-pinning skill tests? → yes, keep every invariant, name each test's invariant, layer and suite first.
4. [edges] Which case of the ceiling test changes? → only the ceiling-1 case.
5. [scope] What stays out? → every other nit, the ledger format, docs, any SKILL.md.
