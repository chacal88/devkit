<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

Classification: domain=panel type=fix flags=[]

## Request

> Port the CommonMark fence rule of fenceBlocks (deliver-check.mjs) to plugins/panel/hooks/phases.ts, replacing its old FENCE_RE copy; devkit-panel spec delta, a case per rule.

## Assumptions

- `plugins/panel/hooks/phases.ts` ports the rule of `fenceOpening`, `closesFence` and `fenceBlocks` of `plugins/openspec/hooks/deliver-check.mjs`; it does not import them, because the panel pack is loaded by the desktop app apart from the openspec pack. The design states the reason.
- The rule: an opening line has 0 to 3 spaces, then three or more backticks or tildes, and a backtick run's info string holds no backtick; a closing line has 0 to 3 spaces, a run of the same character at least as long, then only spaces or tabs; a fence that never closes runs to the end of the text; lines split on `\r?\n`; fences nested in a list item or a block quote are not read.
- The tests: a new `plugins/panel/hooks/phases.test.tsx` with one case per rule; `model.test.tsx` changes only the never-closing fence case, which pins the old rule. The sibling change `change-state-other-machine` edits the other panel files, so `origin/main` is merged before the last review.
- A parity case against `fenceBlocks` exists only if `plugin test` can import `deliver-check.mjs`; otherwise the case table alone, and the design says which.
- The spec delta MODIFIES the `devkit-panel` scenario "Tasks inside a fenced block" and keeps every scenario.
- Gate: `claude plugin test plugins/panel`, run on the Mac.

## Acceptance criteria

- AC-1: `phases.ts` reads fences by the rule above, and `readPhases` counts equal those of `parseTasks` of `deliver-check.mjs` on an unclosed fence, on a fence indented 0 to 3 spaces, on a closing line with text after it, and on a backtick opening line whose info string holds a backtick.
- AC-2: `phases.test.tsx` holds one case per rule, each going red on the old reading.
- AC-3: the `devkit-panel` spec states the new reading in the modified scenario, with no clause about the roadmap line.
- AC-4: `claude plugin test plugins/panel` passes.

## Out of scope

- Fences nested in a list item or a block quote.
- Every other panel file the sibling change edits.
