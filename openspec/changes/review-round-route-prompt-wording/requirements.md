<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> review-round-route-prompt-wording (after: review-round-route-wording) — found by the code-quality review of review-round-route-wording (2026-12-07), two nits: the assertion at `review-round.test.mjs:1000` compares `routeLine` with `loadRules().routeLine`, the same function; the prompt in `routeLine` still says "one quoted heredoc to that same path" where the spec says the delimiter is quoted and the redirection target is that same path, unquoted. Test: that assertion is replaced by a structural check on the line, red when the heredoc text or the closing instruction changes; `routeLine` carries the spec's wording, with the position test still green

Classification: domain=process type=feature flags=[] (confirmed)

## Assumptions

Answered from the files and by the coordinator's delegation (no owner question); sources in brackets.

- `routeLine(file)` lives in the rules section of `plugins/core/skills/review-change/scripts/review-round.workflow.js` (line 373); the test imports it from `review-round.mjs`. [code]
- The spec requirement in `openspec/specs/review-round/spec.md` (line 474) says the delimiter is quoted (`<<'DEVKIT_VERDICT_EOF'`) and the redirection target is that same path, unquoted. The production line says "one quoted heredoc to that same path". It is reworded to say "one heredoc whose delimiter is quoted and whose redirection target is that same path, unquoted". The spec is not edited. [spec, code]
- The assertion `assert.equal(routeLine(f), loadRules().routeLine(f))` in `review-round.test.mjs` compares a function with itself; it is replaced by a structural check of the line: the heredoc opening `cat > <file> <<'DEVKIT_VERDICT_EOF'` once and the closing instruction `then DEVKIT_VERDICT_EOF alone on its line`, in that order, plus the spec's words (delimiter quoted, target unquoted). [code, coordinator]
- No ADR: no decision changes. [coordinator]

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `routeLine(file)` says the route is one heredoc whose delimiter is quoted and whose redirection target is that same path, unquoted; it no longer says "one quoted heredoc to that same path".
- AC-2: in `review-round.test.mjs` the self-comparison of `routeLine` with `loadRules().routeLine` is gone; a structural check of the line replaces it and goes red when the heredoc opening text or the closing instruction changes.
- AC-3: the position test (`routeLine is the line right after the verdict path line of a writer prompt`) and every other test of the file stay green; the spec file is not edited.

## Out of scope

- The spec requirement and any other prompt of the round.
