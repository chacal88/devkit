<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of train-record-failures-first (2026-12-08): the plan's task 2.1 check expected only one old test among the hits of a grep for "80 lines", while the change's own new test names matched it too, and a gate row of `tasks.md` joined its parts with `&&`, so `deliver-check` found no row for the literal part until the verifier split it; the change-planner brief names or excludes the change's own new test names in a grep check, and names each `&&` part of a gate row as its own literal command line. Test: the planner brief states both rules, and `python3 scripts/check.py` still passes.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
