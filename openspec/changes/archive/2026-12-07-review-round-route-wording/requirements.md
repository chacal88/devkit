<!-- devkit-stage requirements result=passed attempt=1 commit=afb46cf2622a85948b5ca127fc5d3b0d6805555b -->
# Requirements

## Request

> review-round-route-wording (after: review-writer-isolated-worktree) — review nits of review-writer-isolated-worktree (2026-12-07), none blocking: the `review-round` spec requirement says "one quoted heredoc to that same path, written unquoted", which reads as a contradiction (the delimiter is quoted, the redirection target is not); the test's `routeLine` repeats the production string, so a rewording needs two edits. Test: in `plugins/core/skills/review-change/scripts/review-round.test.mjs`, the route line is read from one shared constant.

Classification: domain=process type=feature flags=[] (confirmed)

## Assumptions

Answered from the files and by the coordinator's delegation (no owner question); sources in brackets.

- The route line is built in one place, `writerPrompt` in `plugins/core/skills/review-change/scripts/review-round.workflow.js` (line 377); the test's `routeLine` in `plugins/core/skills/review-change/scripts/review-round.test.mjs` is a second copy. [code]
- The workflow script has a rules section (`// ---- rules: begin` to `// ---- rules: end`) that `review-round.mjs#loadRules` loads by the names in its `NAMES` list; the shared constant is one function `routeLine(file)` in that section, called by `writerPrompt`, added to `NAMES` and to the exports of `review-round.mjs`, and imported by the test. [code]
- The production route line is unchanged byte for byte: the writers' prompt does not change. Only the spec sentence is reworded. [coordinator, Q1]
- The reworded sentence says the route is one heredoc whose delimiter is quoted (`<<'DEVKIT_VERDICT_EOF'`) and whose redirection target is that same path, unquoted. The requirement is replaced by a MODIFIED delta in `openspec/changes/review-round-route-wording/specs/review-round/spec.md` that copies the whole requirement and every one of its scenarios (a scenario is never dropped). [`openspec/specs/review-round/spec.md` line 474, coordinator]
- The test keeps its structural checks of the route line (the `cat > <file> <<'DEVKIT_VERDICT_EOF'` text and the closing `DEVKIT_VERDICT_EOF` instruction) but holds no copy of the route sentence. [coordinator, Q2]
- No ADR is needed: no decision changes. [ADR 0016 kept]

## Acceptance criteria

- AC-1: no behaviour changes: `writerPrompt` returns the same prompt, byte for byte, for every outcome, as before the change.
- AC-2: `openspec/specs/review-round/spec.md`'s requirement "The writer prompt names a shell route to the same path when the Write tool refuses it" no longer says "quoted heredoc ... written unquoted"; it says the delimiter is quoted and the redirection target is that same path, unquoted, and keeps all its scenarios.
- AC-3: `plugins/core/skills/review-change/scripts/review-round.test.mjs` holds no copy of the route sentence (it contains no "refuses that path"); it reads the route line from the one shared `routeLine` of the rules section, and the existing route tests stay green.

## Out of scope

- Any wording change of the production route line, and any other requirement of the `review-round` spec.
- The stage-1 answer file and the other stage prompts.
