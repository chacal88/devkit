<!-- devkit-stage requirements result=passed attempt=1 commit=499c8ab2f0ba32ba7a1af7fc25d37eda250b489f -->
# Requirements

## Request

> - [ ] checker-fence-reader (after: train-head-gate) — declared by train-head-gate's readiness (2026-12-05): `fencedLines` of `deliver-check.mjs` reads an unclosed fence as no fence and a closing run with text as closing; make it follow CommonMark for every reader of it (`tasks.md` checkboxes, the train record, the Gates section), with a case per rule; its tests: one case per CommonMark rule in `deliver-check-items.test.mjs`, the T7 fence cases of `train-head-gate.test.mjs` kept

## Classification

domain=process type=fix flags=[contract] (confirmed: coordinator's delegated answer, session message of 2026-12-06)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The answers below are the coordinator's of 2026-12-06 ("every question is answered as you recommend"); none is a typed owner approval.
- An unclosed fence runs to the end of the text (CommonMark). The two AC-9 tests of review-writer-prompt in `plugins/openspec/hooks/deliver-check-archive-summary.test.mjs` (lines 939-945) that pin the old reading are rewritten to the new one, each with its invariant named.
- A closing line has 0 to 3 spaces of indentation, the same character as the opening, a run at least as long as the opening, and nothing but spaces after it; a line with text after the run does not close.
- An opening line has 0 to 3 spaces of indentation (4 or more is indented code, no fence); for a backtick fence the info string holds no backtick.
- One rule serves every reader: `fencedLines` of `plugins/openspec/hooks/deliver-check.mjs` exports the opening/closing rule, and `FENCE_LINE` and `closeOf` of `plugins/openspec/hooks/train-loop.mjs` use it instead of their own `\s*` pattern; the comment of `fenceAround` is corrected with it.
- Fences nested in a list item or a block quote are out of scope: only fences at the top level of the text are read; `design.md` says so.
- Tests: one case per rule in `plugins/openspec/hooks/deliver-check-items.test.mjs`; the T7 fence cases of `plugins/openspec/hooks/train-head-gate.test.mjs` stay, all unchanged but the one assertion at `:164` that pinned an unclosed fence read as no fence (it now expects `missing`; the coordinator's delegated answer of 2026-12-06, after the implementer found the conflict). Gates: `node scripts/test-suite.mjs --own-files` and each touched test file alone; no whole-suite run.
- Delivery: a pull request with auto-merge off, boarded on the train.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `unclosed-runs-to-end`: an opening fence with no closing line hides every later line of the text, in `tasks.md` checkboxes, the train record and the Gates section.
- AC-2 `closing-rules`: a closing run followed by text, shorter than the opening, of the other character or indented 4 or more spaces does not close; a longer run of the same character, with 0 to 3 spaces and no text, does.
- AC-3 `opening-rules`: an opening line indented 4 or more spaces opens no fence; a backtick opening with a backtick in its info string opens none; a tilde opening may hold a backtick.
- AC-4 `one-rule`: `train-loop.mjs` holds no fence pattern of its own; its record reader and writer agree with `fencedLines` on the same inputs.
- AC-5 `kept-cases`: the T7 fence cases of `train-head-gate.test.mjs` pass, all unchanged but one assertion (`:164`, an unclosed fence before a Gates table) that pinned the old reading and now expects `missing` and every rule above has its own case in `deliver-check-items.test.mjs`.

## Out of scope

- Fences inside list items or block quotes; any other Markdown rule; the checker's other behaviour.
