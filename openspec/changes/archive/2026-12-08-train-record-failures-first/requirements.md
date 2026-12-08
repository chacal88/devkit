<!-- devkit-stage requirements result=passed attempt=1 commit=3fa3d01638026a1fe94573d0fbf77a9905aa3e5e -->
# Requirements

## Request

> Roadmap line train-record-failures-first: the record of a red train prints the run output tail (79 pass lines in train 67) before the suite: line and the failing tests. List the failing tests and their errors first, or drop the pass lines from the tail, with a test in the suite that owns the record.

## Classification

domain=process type=feature flags=[] (confirmed: coordinator, under the owner's delegation)

### Answered by triage

1. [scope] Drop the `pass` lines or list the failing tests first? → Drop them in `tailOf`; the parser reads the tail as the first block (source: `plugins/openspec/hooks/train-loop.mjs:353`).
2. [project rules] Does the tail change need an ADR? → No: a filter on the tail; ADR 0047 D-1 keeps the 80-line window and the spec gets a MODIFIED delta (source: `docs/adr/0047-train-failure-record.md:47`, `openspec/specs/delivery-train/spec.md:742`).
3. [scope] What stays untouched? → `boardedSet`, the list budgets and `renderDetails` (source: `openspec/roadmaps/train.md:49`).

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The option is to drop the `pass` lines, not to reorder the record: the parser reads the first fenced block of a `## Failure of` section as the tail, so the tail stays first and `parseTrainRecord` and `readFailureDetails` are untouched (coordinator answer, under the owner's delegation).
- `tailOf` in `plugins/openspec/hooks/train-loop.mjs` removes the lines of the suite's summary that start with `pass <seconds>s ` and keeps the last `FAILURE_LINES` (80) of the rest; the `FAIL` and `LEFT` lines and the `suite:` line stay (format: `scripts/test-suite.mjs`, `summary`).
- The `stopped(...)` message of the departure, which prints the same output, gets the shorter tail too.
- The `delivery-train` requirement that says "last 80 lines" gets a MODIFIED delta; no new ADR (ADR 0047 stays untouched).
- `boardedSet`, the list budgets (ADR 0047 D-5) and `renderDetails` are untouched.
- The tests live in `plugins/openspec/hooks/delivery-train-depart-failures.test.mjs`, one per filter condition.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: A red run whose output holds `pass` lines and a `FAIL` line leaves a `## Failure of` tail with no `pass <seconds>s <file>` line, and with the `FAIL` line and the `suite:` line.
- AC-2: A line that only contains the word `pass` elsewhere (not as a summary line start) stays in the tail.
- AC-3: The tail holds the last 80 lines after the `pass` lines are dropped, so lines older than the old window show when `pass` lines took its room.
- AC-4: A run with no `pass` line keeps the tail it has today.

## Out of scope

- Listing the failing tests before the tail; the parser and the record's layout.
- `boardedSet`, the list budgets and the details renderer.

## Context

Train 67 recorded 79 `pass` lines before the `suite:` line (roadmap line, `openspec/roadmaps/train.md`). ADR 0047 D-1 and the `delivery-train` spec keep "the last 80 lines" as the tail.
