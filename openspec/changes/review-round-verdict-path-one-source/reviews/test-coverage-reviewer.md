Verdict: approved
Commit: 3999b44b7810aa63687e231dc7e30cb2db058020

## Coverage analysis — review-round-verdict-path-one-source

### Findings
- [praise] review-round.test.mjs AC-2 — Writer seam: scratch workflow copy with marker rule; prompt path line and route line must name the marker; proven red by literal mutation (proof/mutation-writer-literal.txt).
- [praise] review-round.test.mjs AC-3 — Inputs seam: scratch CLI copy writes marker as check-file file, with and without verdictDir; real CLI compared to the rule; proven red by mutation (proof/mutation-inputs-copy.txt).
- [nit] review-round.test.mjs AC-1 — The no-copy check is a regex on source text (const/let/var/function verdictFileOf); an arrow-in-object or renamed copy would pass it, but AC-3 behavioural mutation covers that seam, so only a fragility note.

In-scope surfaces: plugins/core review-change scripts (review-round.mjs, review-round.workflow.js, review-round.test.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: writerPrompt -> verdictFileOf -> caught by AC-2 (marker in scratch workflow, red by mutation); inputsCommand finish -> verdictFileOf -> caught by AC-3 (marker via scratch CLI copy, red by mutation); export/NAMES wiring -> caught by AC-1 (typeof, real paths with and without verdictDir, parity with loadRules) (mutation runs: 0 by me, 2 recorded in proof/)

### Well covered
- Path value unchanged with and without verdictDir: AC-1 exact strings plus the existing P15 test.
- Both readers pinned to the one rule: AC-2 and AC-3 each go red when a reader keeps its own literal, shown in proof.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
