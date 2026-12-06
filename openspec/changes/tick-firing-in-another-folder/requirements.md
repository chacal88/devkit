<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> tick-firing-in-another-folder (after: helper-conductor) — found by helper-conductor's real run, round 5 (2026-11-30): a scheduled task runs in the folder of the session that created it, and a firing whose prompt names another project's root passes `tick-gate.mjs` silently (`sameFolder` false gives no output), so a task created from a session opened elsewhere fires every five minutes and does nothing, with no line saying why. Block such a firing with a reason that names both folders and says to type `/devkit roadmap` in the project's own session, with a `tick-gate.test.mjs` row.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
