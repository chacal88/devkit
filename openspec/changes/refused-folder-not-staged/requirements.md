<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> found by the code-quality review of refused-marker-unwritable (2026-12-07), a nit: `.claude/devkit-refused/` is not ignored and only the commit agent is told never to stage it, so another agent's `git add` could stage a marker. The folder is ignored or the guard refuses a staged path under it. Test: a staged path under it is refused, red when the rule is removed.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
