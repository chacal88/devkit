Verdict: approved
Commit: b64e69e1bb344833079a5678d0b41ee66902b7b8

## Quality review — review-writer-prompt-by-file (round 1)

### Findings
- [praise] plugins/core/skills/review-change/scripts/review-round.mjs:103-119 — checkAnswerDir and withPromptFiles are shared by stage1 and outcomes; validation runs before any read or write, so a refused answerDir creates nothing, and the no-answerDir path returns the original jobs untouched.
- [praise] plugins/core/skills/review-change/scripts/review-round.test.mjs — Tests pin byte equality of file and prompt, output equality with and without answerDir, the exit-3 refusal for relative/empty/non-text/null answerDir with an empty cwd, and red-before-fix plus a mutation proof in evidence.
- [nit] plugins/core/skills/review-change/scripts/review-round.mjs:111-119 — A mid-loop writeFileSync failure leaves some prompt files written and surfaces as an uncaught error, not the exit-3 input error; harmless because the round is rerun with a fresh folder, so optional.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
