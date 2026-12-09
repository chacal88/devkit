<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> found by plan-real-run-combined-outcomes's review round 1 (2026-12-08): a plan said a map edit adds two links while the diff adds three lines across two keys. The planner recomputes from the planned diff any count the plan states about a file's lines or entries, before readiness.

## Assumptions

- Only the change-planner agent text changes (`plugins/core/agents/change-planner.md`, and its generated CompozyOS copies); no loop, hook or checker behaviour changes.
- The rule goes in the tasks guidance of the agent (the `tasks.md` bullet of step 4), after the sentences the sibling changes of this batch append (planner-preamble-ticks-only-edit, plan-proof-files-extracted-lines, planner-grep-checks-and-gate-rows): this change merges main before implementing and appends after them.
- Test: a prose pin of the agent text (the roadmap line names no real run), one test for the rule; no real `claude -p` run.
- Coordinator confirmed on behalf of the owner (batch of 2026-12-08).

## Acceptance criteria

- AC-1: the change-planner's guidance says that the planner recomputes, from the planned diff, any count the plan states about a file's lines or entries (lines added, links, keys, entries), before the plan goes to readiness, and writes the recomputed figure.
- AC-2: no behaviour changes: the loop, the hooks and the checkers behave as before, and `python3 scripts/check.py` still passes.

## Out of scope

- A checker that recounts the figures of a plan.
