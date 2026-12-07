<!-- devkit-stage retro result=passed attempt=1 commit=6ab789033cf058edea5e46f5c5e5f97cd61652bc -->
## Retro: train-head-ci-refused-value

1. Went wrong: (a) The ADR reviewer's round 1 found one important gap: the plan's refusal in CI (`trainHeadRefusal`, item 1 of `deliver-check.mjs --ci`) covers every change on a devkit script with the train on, and `docs/adr/0046-train-head-gate.md` decision 1 says a project with no new step "sees no new step, refusal or row"; the plan never stated how it reads that sentence. The fix was a sentence in `design.md` D-2 and a line in `decisions.md`, after the approval, which staled readiness and the approval: a readiness re-run (attempt 3), a delegated re-approval (attempt 2) and an ADR re-review. (b) The first readiness review had one low finding on task 1.1's Check wording, fixed as a plan revision. (c) The pr-verifier did not repeat the filtered `train-head-gate` run because another session held `/var/tmp/devkit-suite/whole-suite.lock` (load about 7.4), so `evidence.md` records the row from the earlier selective gates. (d) Reviewers' `Write` was refused in the worktree and they wrote their verdicts through Bash heredocs. (e) The requirements stage file header was reported as still `result=pending` because the stop hook did not stamp it; it reads `passed` today. (f) At the train, the loop's `edit-pr-body` step stopped the first boarded pull request for missing AC ids, and train 71 did not take the PR at first; the PR went in with train 72 (PR 356).
2. Better next time: a plan that adds a refusal, step or row to a gate an ADR already scopes quotes the ADR's scope sentence in `design.md` at its first writing and says which side of it the new behaviour falls on, so the ADR reviewer reads a stated reading, not a gap. A filtered test run that a whole-suite lock blocks is queued and recorded, not skipped quietly.
3. Remember: CI and the local checker must judge one `devkit.delivery.train_head` value the same way; `trainHeadRefusal` reads the checkout and never throws.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A plan that extends a gate an ADR scopes must state its reading of the ADR's scope sentence, or the ADR review reopens the approved plan | process-friction | rule | project |
| 2 | The loop's `edit-pr-body` step stops a boarded pull request whose body lacks AC ids | tooling | followup | project |

## Proposed updates

### `CLAUDE.md` (rule)
A plan that adds a refusal, step or row to a gate an ADR already scopes states the ADR's scope sentence and its reading of it in `design.md` before the plan approval.
- before: the working rules name the ADR citation check only through the owner's memory (number and decision of each cited ADR)
+ after: `- When a plan adds a refusal, a step or a row to a gate that an ADR scopes (a sentence such as "sees no new step, refusal or row"), `design.md` quotes that sentence and says which side of it the new behaviour falls on, before the plan approval: an ADR reviewer who finds the reading missing changes the plan after the approval and stales readiness and the approval.`
- Answer: rejected: the project CLAUDE.md is the owner's file and sessions do not edit it; the learning is kept as a user memory instead
- Delegation: the owner's retro delegation to the coordinator session (`openspec/standing-answers.md`, Delegations, retro); not typed in this session.

### `openspec/roadmaps/train.md` (followup)
Roadmap line for the boarded pull request that the `edit-pr-body` step stops for missing AC ids.
- before: the roadmap has no line for the first boarded pull request of a change
+ after: `- [ ] boarded-pr-body-ac-ids (after: train-head-ci-refused-value) — found by train-head-ci-refused-value (2026-12-06): the loop's `edit-pr-body` step stopped the first boarded pull request of the change (PR 347) for missing AC ids, and train 71 did not take it (the cause was not established, the body gap is the one fault seen); the loop writes the AC ids into the body of a boarded pull request before the train reads it, or names the missing ids in its readout. Test: in `plugins/openspec/hooks/delivery-train-next.test.mjs`, a boarded pull request whose body lacks AC ids reads the declared step.`
- Answer: approved
- Delegation: the owner's retro delegation to the coordinator session (`openspec/standing-answers.md`, Delegations, retro); not typed in this session.
- Applied: yes
