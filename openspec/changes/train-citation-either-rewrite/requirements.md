<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> train-citation-either-rewrite (after: train-ci-citation-allowlist) — found by the code-quality review (2026-12-04): outside the change folders the train's line rule applies the rewrite of every record numbered before the commit to each changed line, while the join rewrites only foreign slugs cited as slug citations, so a line that also quotes an earlier record's file path is refused. Accept a changed line equal to either rewrite, build the earlier records only when a path needs them, and align the spec wording the spec review noted, with a test.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
