<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> test-map-document-keys (after: test-map-adr-amendments) — declared by the retro of test-map-adr-amendments (2026-12-08): the change mapped only ADR 0017, so an edit of any other document that a test reads still selects no test (rule S6 of `scripts/test-suite.mjs`); a test of the test map: every `docs/**/*.md` path a test reads is a key in `scripts/test-map.json` or is listed as deliberately left out (such as the slow reader kept out under the `test-map-hub-links` rule); its test: a document read by a test and absent from both is reported, red when the rule is removed

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
