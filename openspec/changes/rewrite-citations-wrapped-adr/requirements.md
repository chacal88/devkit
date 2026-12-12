<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> rewrite-citations-wrapped-adr (after: coordination-cleanup) — found by coordination-cleanup (2026-12-06): `rewriteCitations` in `plugins/openspec/hooks/release-merge.mjs` rewrites a citation of the form ADR, a space and a bracketed slug only when the word ADR and the bracketed slug are on one line, so a citation that wraps after `ADR` stays unnumbered (ADR 0009 and ADR 0042 needed a second commit on PR 271); rewrite the wrapped form too, with a test for each form.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
