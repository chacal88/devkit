<!-- devkit-stage retro result=passed attempt=1 commit=9e592e45ad1ac4aba25931b4cc8f49a70d28ea48 -->
## Retro: refused-commit-auto-merge-on

1. Went wrong: Review round 1 rejected on an evidence file with no observed output of the real scripts (AC-5 rested on a unit test of `decide()` over made-up facts) and on a Troubleshooting sentence that told the owner to turn auto-merge on again, which a delivery train's change pull request forbids (ADR 0022 decision 10). A test of the chain from `collectState` to `decide` was also missing, so a dropped `why` would have stayed green. The fixes staled the plan (design D-5), so the approval was asked twice. The app-made worktree the session started in sat on an old base, and `open` refused its flow version until it was fast-forwarded.
2. Better next time: A plan for a change that adds a loop step names its observed run (the real scripts on a fixture with the fake `gh`, one run per input variant) as a task before the first review round. A plan sentence that gives the owner advice is checked against every project setup the rule now covers (merge mode, train, `pr` mode). A rule carried through a row builder gets one test through the whole chain.
3. Remember: a new step that rides an existing row needs one test through collectState, deliveryRow and decide, and an observed run, before review.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Three declared limits remain: token-budget hold keeps auto-merge on, the test-branch archive pull request of a two-prs archive is not read, a pr-mode change pull request without a train is not read | bug-class | followup | project |
| 2 | ADR 0055 decision 3 still says the hold comes ahead of every step, with no pointer to ADR 0048's amended place | doc-gap | doc-update | project |
| 3 | Evidence for a change that adds a loop step needs observed output of the real scripts, planned before review | project-rule | rule | project |

## Proposed updates

### `openspec/roadmaps/train.md` (followup)
Three roadmap lines for the limits that refused-commit-auto-merge-on declared.
- before: no line for these limits
+ after: under a new section `## Round 97: follow-ups of refused-commit-auto-merge-on`, each with `(after: refused-commit-auto-merge-on)`: `- [ ] refused-commit-auto-merge-budget (after: refused-commit-auto-merge-on)` (the token-budget hold turns the refused disable-auto-merge step into a waiting end, so auto-merge stays on), `- [ ] refused-commit-auto-merge-test-archive-pr (after: refused-commit-auto-merge-on)` (the test-branch archive pull request of a two-prs archive is read too) and `- [ ] refused-commit-auto-merge-pr-mode (after: refused-commit-auto-merge-on)` (a pr-mode change pull request without a train is read for auto-merge)
- Answer: approved
- Applied: yes

### `docs/adr/0055-refused-marker-unwritable.md` (doc-gap)
Point decision 3 at the amended place of the hold, as a dated Note.
- before: decision 3 restates that the hold comes ahead of every step, as ADR 0048 had it
+ after: one dated line under decision 3, `Amended by ADR 0048 (<date>): the hold now lives in <place>`, pointing only to ADR 0048's Note of 2026-12-08 (the `disable-auto-merge` step ahead of the hold for an open pull request with auto-merge on); the decision text is not changed
- Answer: approved
- Applied: yes

### `docs/conventions.md` (project-rule)
A plan that adds or changes a step of the loop plans the observed run as a task.
- before: the test and proof rules do not cover a change that adds or alters a step of the loop
+ after: one sentence in the section that holds the test and proof rules: a change that adds or alters a `nextStep` or `decide` step proves it by a real run of the scripts with the fake `gh`, its observed output is in `evidence.md`, and the plan carries that task before the first review round
- Answer: approved
- Applied: yes
