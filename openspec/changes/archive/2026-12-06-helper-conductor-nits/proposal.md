<!-- devkit-stage proposal result=passed attempt=1 commit=d091094036273ddc570d301932e0eed026bda3c0 -->
# Proposal

Change: `helper-conductor-nits` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the roadmap line in `openspec/roadmaps/coordinator.md`; the reviews of
`helper-conductor`, `reviews/code-quality-reviewer.md` lines 8 and 10 and
`reviews/test-coverage-reviewer.md` lines 7 and 8, and its retro, learning 14; `release.md`).
Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-9). Plan base: `d0910940`
(the open commit, on `0c9f6b57`); `origin/main` is at `a2dc26d0` (train 65), which touches none of
the files below, and task 1.1 merges it.

## Why

The review of `helper-conductor` (2026-11-30) left four nits, none blocking, that its retro sent to
this roadmap line. The machine's test ledger judges a slot alive by its process id only, so a pid
the system gave again to another process keeps a dead run's slot for ever; the loop's check for a
mis-written gate task misses `gate:` (lower case); the conductor's skill tests and the review
round's skill text tests pin whole sentences of `SKILL.md`, so a reword turns them red with no rule
changed; and the `DEVKIT_TEST_CONCURRENCY` ceiling test tells one file at a time from two through a
1.5-second deadline, which a loaded machine can trip.

## What Changes

- `plugins/openspec/hooks/test-slots.mjs`: a new exported constant `SLOT_MAX_AGE_MS` (two hours);
  `liveOnly` takes the clock (`now`) and drops a `suite`, `trainWaiting` or `gates` entry whose pid
  is dead, or whose `at` reads as a date more than two hours before `now`; an empty or unreadable
  `at` is judged by the pid alone, as today. `readSlots` takes an optional `now` (default: the real
  clock) and `tryTakeSlot` passes its own `now` to it, so a reader and a taker agree. The file's
  header comment says the new rule.
- `plugins/openspec/hooks/change-loop.mjs`: `readsAsGate` reads a task whose text starts with the
  word `gate` in any case (`gate:`, `Gate :`, `GATE (x)`) and does not start with `Gate:` as a gate
  written in another form, so a no-progress re-hand of such a task ends `gate-form`, naming it.
  `Gate :` already ends so today; `gate:` and `GATE...` are new. `Gate: x` and `Gatehouse` are read
  as today. The checker's own reading of a gate task (`deliver-check.mjs#parseTasks`, `Gate:` only)
  is not edited.
- Tests: new per-guard tests in `test-slots.test.mjs` (S0 to S10), `roadmap-loop-conductor.test.mjs`
  (T1, the train-at-work reader) and `change-loop-next.test.mjs` (G1 to G5); in `test-slots.test.mjs`
  the `ledger()` helper's `read` and two other calls pass a clock, because their entries are dated
  2026-11-28 (`tasks.md` H-4); seven conductor skill tests (`roadmap-loop-conductor.test.mjs`, lines
  2050 to 2138) and five review round text tests (`review-round.test.mjs`) assert marks (commands,
  flags, action kinds, file names) and single key words instead of sentences, every invariant kept
  (`tasks.md` H-6); the ceiling-1 case of `suite-capacity AC-22` (`test-suite.test.mjs`) reads the
  start and end marks its two probes append to one file (H-8).

Non-goals: any other nit of `helper-conductor` (its reviews' `evidence.md` nit and every praise);
the ledger's format (no field is added, and `at` stays the time a slot was taken); the docs
(`plugins/openspec/README.md` and `docs/openspec-flow.md` say a dead process is dropped, which stays
true); any `SKILL.md`, agent text or script output; `deliver-check.mjs`; the train's own lock bound
(`trainAtWorkOf`'s six hours are the lock file's, not the ledger's); the skill tests outside the
named ranges (`roadmap-loop-conductor.test.mjs` from line 2144 on, the review round tests that read
no sentence, listed in `tasks.md` H-6); the other cases of `suite-capacity AC-22` (a value that is
ignored, a ceiling above `--concurrency`) and `suite-speed AC-1`, which keep their deadline.

## Acceptance criteria

- AC-1: `readSlots` and `tryTakeSlot` drop an entry whose pid is alive but whose `at` is more than 2 hours old, and keep one whose `at` is 2 hours old or less, one with an empty `at` and one with an unparsable `at` (each of the three entry kinds, a test per condition).
- AC-2: A task whose text starts `gate:` or `Gate :` ends a no-progress re-hand `gate-form`; a task `Gate: x` does not, a task `Gatehouse` is unchanged from today; neither near-miss is accepted as a gate.
- AC-3: Each reworded skill test passes on today's text, names its invariant in `tasks.md`, and goes red under one mutation of that invariant (shown in `evidence.md`); no test is dropped.
- AC-4: The ceiling-1 case fails when two files run at once under `DEVKIT_TEST_CONCURRENCY=1` and passes when they run one after the other, whatever the load, with no wait on a deadline.
- AC-5: No other behaviour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: a new requirement, "A test slot taken more than two hours ago holds no slot",
  with five scenarios (`specs/roadmap-conductor/spec.md`, AC-1); the requirement "One whole suite at
  a time on a machine, the train's first" is not edited.
- `change-coordination`: the requirement "The loop does not repeat a stage that made no progress"
  reads a task that starts with the word `gate` in any case, not with `Gate:`, as a gate written in
  another form, with three new scenarios (`specs/change-coordination/spec.md`, AC-2).

AC-3 and AC-4 change tests only, and AC-5 is the absence of change: no spec.

## Impact

- Code: `test-slots.mjs` (`SLOT_MAX_AGE_MS`, `liveOnly`, `readSlots`, `tryTakeSlot`, the header
  comment), `change-loop.mjs` (`readsAsGate` and its comment). No signature loses an argument; every
  caller that passes no `now` reads with the real clock.
- Callers read for this plan (`tasks.md` H-2): `run-file.mjs#trainAtWorkOf` calls `readSlots({ env })`,
  so a `@train` suite or a `trainWaiting` recorded more than two hours ago no longer shows the train at
  work (that is the reader agreeing with the taker; test T1); `roadmap-loop.mjs` calls `waitForSlot`
  and `releaseSlots`, unchanged; `waitForSlot` calls `tryTakeSlot` with no `now`, so each round reads
  the real clock, and a waiting train rewrites its own `trainWaiting` (with a new `at`) on every
  round, so a train that waits long is never aged out. `scripts/test-suite.mjs` does not read the
  ledger (it reads `DEVKIT_TEST_CONCURRENCY` only). `readsAsGate` has one caller, `handedOutcome`.
- Release: `devkit-openspec` patch and `devkit-core` patch (`release.md`: `review-round.test.mjs` is a
  file of the core pack); no version, changelog line, CI pin or ADR number is edited by hand (ADR 0034).
- Dependencies: change `helper-conductor`, archived (`openspec/changes/archive/2026-11-30-helper-conductor/`).
  Decisions cited: ADR 0044 (`docs/adr/0044-helper-conductor.md`, decision 13: the conductor owns the
  machine's test capacity; the bound refines how a slot is judged and amends nothing), ADR 0034 (the
  release note), ADR 0036 and ADR 0037 (the own-files gates and the runner's pace), ADR 0026 (the
  suite by file), ADR 0041 (the fake git of the suite). No ADR is written or amended, and no open
  decision is touched.
- Script: two modules change behaviour (`test-slots.mjs`, `change-loop.mjs`), which the `devkit-lite`
  rule names as a reason for `devkit`; each change is one predicate, the change was opened `devkit-lite`
  by the coordinator, and the sibling `roadmap-named-nits` ran three modules on `devkit-lite`. Named
  here for the readiness review, not changed.

## Exit criteria

- `openspec validate helper-conductor-nits --type change --strict` passes.
- Phase 1: `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py`; phase 2
  (the evidence gate): `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py`; each
  part its own `pass` row in `evidence.md`; each touched test file alone passes; no whole-suite run.
- The mutation runs of `tasks.md` H-9 are under `proof/` and in `evidence.md` before the first review
  round; `claude plugin validate .` passes.
