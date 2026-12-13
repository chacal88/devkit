Verdict: rejected
Commit: ecaad5982ef674b5f81dc57eb2d014bad6ec9d21

## Coverage analysis — pr-ready-before-owed-steps (31867954..ecaad598)

### Findings
- [important] openspec/changes/pr-ready-before-owed-steps/proof/real-run.md (cases A and B); evidence.md rows AC-6, AC-7 — [5] No run can show the incident is gone: the agent's return is a fixed three lines with no narration (plugins/core/agents/commit-and-pr.md, Returns), so '0 occurrences of ready' would hold without the new sentence too, and no case runs the conducting session, which is what called the PR ready (AC-5 is pinned by text only); failure: the session reports the PR ready after the agent returns, with edit-pr-body still owed, and nothing goes red. Write in: proof/real-run.md as a headless conducting-session case (stubbed agent return, `next` still owing edit-pr-body), shown with and without the sentences, with its row in evidence.md.
- [nit] plugins/openspec/hooks/change-loop.mjs:1197 — [3] The spec's 'No other hand-off to the commit agent gains the sentence' is asserted only for commit and open-archive-pr; failure: adding 'open-test-pr', 'open-prs', 'move-test-pr', 'push-support' or 'open-test-archive-pr' to PULL_REQUEST_STEPS changes that brief and no assertion found by reading goes red. Write in: plugins/openspec/hooks/change-loop-next.test.mjs, saysOnlyEndIsReady, looping over every other commit-agent step.
- [nit] plugins/openspec/hooks/change-loop-next.test.mjs (test 'pr-ready skills', the asksForIds assertion) — [2] Only the first dispatch sentence naming `AC-<n>` is checked for the opening-only scope; failure: a second sentence added to the row asking a push to add the ids to an open pull request's body stays green, against AC-4. Write in: same test, assert every sentence naming `AC-<n>` or the body starts with 'When it opens the pull request'.
- [praise] plugins/openspec/hooks/change-loop.mjs:1530 — The brief seam is pinned through `decide`: open-pr, push and push after a release merge assert the sentence sits right before ATTRIBUTION_ASK, and commit and open-archive-pr assert its absence.

In-scope surfaces: devkit-openspec change loop (`plugins/openspec/hooks/change-loop.mjs`), the `ship-change` and `devkit` skills, `scripts/test-map.json`.

Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs: 0):
- `agent` helper of `decide` appends the sentence for `open-pr` and `push` -> caught by `change-loop brief: the open-pr hand-off ...`, `... the push hand-off ...` and `commit-attribution AC-1 T2, T3, T5`.
- Order of the sentence and the attribution request -> caught by the `endsWith(ATTRIBUTION_ASK)` assertions and the T2/T3/T5 tail assertion.
- `commit`, `open-archive-pr` unchanged -> caught by `saysOnlyEndIsReady` and T1/T4.
- Other commit-agent steps unchanged -> gap (F2).
- `open-pr`, `push` row sentence and the two 'Never report ...' sentences -> caught by `pr-ready skills: ...` (text presence; scope nit in F3).
- Agent and session behaviour on those sentences -> real run only, and it does not discriminate (F1).

Test runs, each file alone on this commit: `change-loop-next.test.mjs` 127 pass, 0 fail; `change-loop-remote-state-locate.test.mjs` 115 pass, 0 fail. The suite was not run.

### Well covered
- The delivery brief of `open-pr` and `push`, built through `decide` rather than by testing the constant.
- The row's sentence, read from inside the quoted dispatch sentence and not from anywhere in the file.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
