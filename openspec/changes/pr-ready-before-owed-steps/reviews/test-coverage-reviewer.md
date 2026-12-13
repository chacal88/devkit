Verdict: approved
Commit: 42f6763e150ba281e64268640ac989d6457eed76

## Coverage analysis — pr-ready-before-owed-steps (round 2, ecaad598..42f6763e)

### Findings
- [important] openspec/changes/pr-ready-before-owed-steps/proof/real-run.md (cases A and B); evidence.md rows AC-6, AC-7 — [5] No run can show the incident is gone: the agent's return is a fixed three lines with no narration (plugins/core/agents/commit-and-pr.md, Returns), so '0 occurrences of ready' would hold without the new sentence too, and no case runs the conducting session, which is what called the PR ready (AC-5 is pinned by text only); failure: the session reports the PR ready after the agent returns, with edit-pr-body still owed, and nothing goes red. Write in: proof/real-run.md as a headless conducting-session case (stubbed agent return, `next` still owing edit-pr-body), shown with and without the sentences, with its row in evidence.md. · fixed in 9641632da14b3e5127f345c582232da2e106f5c5
- [nit] plugins/openspec/hooks/change-loop.mjs:1197 — [3] The spec's 'No other hand-off to the commit agent gains the sentence' is asserted only for commit and open-archive-pr; failure: adding 'open-test-pr', 'open-prs', 'move-test-pr', 'push-support' or 'open-test-archive-pr' to PULL_REQUEST_STEPS changes that brief and no assertion found by reading goes red. Write in: plugins/openspec/hooks/change-loop-next.test.mjs, saysOnlyEndIsReady, looping over every other commit-agent step.
- [nit] plugins/openspec/hooks/change-loop-next.test.mjs (test 'pr-ready skills', the asksForIds assertion) — [2] Only the first dispatch sentence naming `AC-<n>` is checked for the opening-only scope; failure: a second sentence added to the row asking a push to add the ids to an open pull request's body stays green, against AC-4. Write in: same test, assert every sentence naming `AC-<n>` or the body starts with 'When it opens the pull request'.
- [praise] plugins/openspec/hooks/change-loop.mjs:1530 — The brief seam is pinned through `decide`: open-pr, push and push after a release merge assert the sentence sits right before ATTRIBUTION_ASK, and commit and open-archive-pr assert its absence.

In-scope surfaces: the change folder `openspec/changes/pr-ready-before-owed-steps/` (the only paths changed since round 1; no product code or test changed).

Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs: 0):
- Conducting session after the commit agent returned -> real run, case C of `proof/real-run.md`, with its row and limits in `evidence.md`. In the runs where `next` did not run, the arm with the change reported not ready in 2 of 2 and the arm without it reported ready in 2 of 2. In the runs where `next` ran, neither arm reported ready.
- Seams behind F2 and F3 -> unchanged since round 1, re-read at this commit.

What the case C evidence does not carry, none of it scored as a new finding: the sample is 2 against 2 from runs that lost `next` by accident, the two arms change the brief sentence and the skill sections together, and only the reply lines saying "ready" are kept. `evidence.md` states each of these limits.

`git diff --name-only 6bef3dfc 9641632d` lists only files under the change folder, as `evidence.md` says, so the earlier gate record covers the same code.

No test was run in this round: no test file or product file changed since round 1.

### Well covered
- The delivery brief of `open-pr` and `push`, built through `decide` rather than by testing the constant.
- The conducting session's own part now has a recorded run with a baseline arm.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 1 praise; open: F2, F3; fixed: F1; refuted: none
