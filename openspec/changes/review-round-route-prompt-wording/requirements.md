<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> review-round-route-prompt-wording (after: review-round-route-wording) — found by the code-quality review of review-round-route-wording (2026-12-07), two nits: the assertion at `review-round.test.mjs:1000` compares `routeLine` with `loadRules().routeLine`, the same function; the prompt in `routeLine` still says "one quoted heredoc to that same path" where the spec says the delimiter is quoted and the redirection target is that same path, unquoted. Test: that assertion is replaced by a structural check on the line, red when the heredoc text or the closing instruction changes; `routeLine` carries the spec's wording, with the position test still green

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
