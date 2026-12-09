Verdict: approved
Commit: e84afca8d139f5dc5612a99949717cf3af0da3bc

## Quality review — refused-commit-auto-merge-pr-mode (round 1)

### Findings
- [praise] plugins/openspec/hooks/deliver-check.mjs:3797 — Minimal one-place change: refused commits read once before the PR fetch and reused for the state; readAutoMerge predicate shared by the fetch and prFacts so the two cannot drift; plan mode and no-refused cases keep today's fields; red-first run plus mutations M1-M8 prove each branch.
- [nit] plugins/openspec/hooks/deliver-check.mjs:3815 — The narrowing `two && postMerge && refusedEarly.length ? refusedCommits(root, ['HEAD']) : refusedEarly` re-runs git for the post-merge two-prs case; correct and covered by P-5, but a filter of refusedEarly by head would avoid a second scan.
- [nit] openspec/changes/refused-commit-auto-merge-pr-mode/evidence.md — No observed real nextStep output (proof/observed-nextstep.txt absent, stated honestly); acceptance rests on fixtures with fake gh. Acceptable here since agent-written output is unchanged, but a one-off observed call would close the criteria with real output.


### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F2, F3; fixed: none; refuted: none
