<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of train-record-failures-first (2026-12-08): the plan's task 2.1 check expected only one old test among the hits of a grep for "80 lines", while the change's own new test names matched it too, and a gate row of `tasks.md` joined its parts with `&&`, so `deliver-check` found no row for the literal part until the verifier split it; the change-planner brief names or excludes the change's own new test names in a grep check, and names each `&&` part of a gate row as its own literal command line. Test: the planner brief states both rules, and `python3 scripts/check.py` still passes.

## Assumptions

- Only the change-planner agent text changes (`plugins/core/agents/change-planner.md`, and its generated CompozyOS copies); no loop, hook or `deliver-check` behaviour changes.
- The two rules go in the tasks guidance of the agent (the `tasks.md` bullet of step 4), after the sentences the sibling changes of this batch append (planner-preamble-ticks-only-edit, plan-proof-files-extracted-lines): this change merges main before implementing and appends after them.
- Test: prose pins of the agent text (one test per rule, since the roadmap line names no real run) plus `python3 scripts/check.py`.
- Coordinator confirmed on behalf of the owner (batch of 2026-12-08).

## Acceptance criteria

- AC-1: the change-planner's tasks guidance says that a check which greps for a text names, or excludes, the change's own new test names among the expected hits, since they may match the same text.
- AC-2: the change-planner's tasks guidance says that a gate row names each `&&` part as its own literal command line, so that `deliver-check` finds a row for each literal part.
- AC-3: `python3 scripts/check.py` still passes, and no behaviour changes: the loop, the hooks and `deliver-check` behave as before.

## Out of scope

- Any change to `deliver-check` or to how it matches a gate row.
