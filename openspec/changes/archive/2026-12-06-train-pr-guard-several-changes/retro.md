<!-- devkit-stage retro result=passed attempt=1 commit=0af83eb264979651654fd94bf160f51c9a3c7b6c -->
## Retro: train-pr-guard-several-changes

1. Went wrong: (a) The guard's verdict on the loop's own `open-train-pr` command depended on the folder it ran in, and the change that fixes it could not open its own pull request: a boarded change in a project with a train has no own-pull-request path (`deliver-check.mjs` returns `boarded` before the `assign-release` row), so the fix waited for the next train, which the owner had to open by hand, and the defect it removes was the deadlock. (b) Round 1 of the review found one important gap: the deferred train verdict (judged after the other segments of a compound command) had no unit test and was covered only by the real run; two tests closed it in round 2. (c) The sandbox heuristic of the isolated worktree refused compound and heredoc commands, so every real-run proof went through scratch scripts run one by one. (d) Three nits stay open and none blocks: `judgeTrainHeads` returns a promise the dispatch does not await, the `commonDirOf` null branch has no test, and no spec scenario names the refusal "deliver-check could not be loaded beside guard.mjs".
2. Better next time: a rule that defers a verdict past the rest of a compound command gets a test of the ordering with the first plan, not after the review; a plan that fixes a loop defect states how the fix itself reaches `main` when the defect blocks that path.
3. Remember: `guardBash` stays a plain synchronous function and only the train branch returns a promise, because a static import of `deliver-check.mjs` from `guard.mjs` forms a cycle and breaks the consumer CI, which downloads only three hook files.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A boarded change in a project with a train has no own-pull-request path | process-friction | followup | project |
| 2 | Three nits left open by the review of this change | tooling | followup | project |

## Proposed updates

### `openspec/roadmaps/train.md` (followup)
Roadmap line for the missing own-pull-request path of a boarded change.
- before: the Round 51 section does not exist
+ after: `- [ ] boarded-change-own-pr-path (after: train-pr-guard-several-changes) — found by train-pr-guard-several-changes (2026-12-06): in a project with a train, a boarded change reads `boarded` (`deliver-check.mjs`, the `if (train) return step('boarded', …)` row) before any `assign-release` row, so a change that must reach `main` before the next train, such as a fix to the train's own guard, has no path of its own and waits for a train the owner opens by hand; the loop gives such a change a declared path, or says in its readout that it waits for the owner's train. Test: in `plugins/openspec/hooks/delivery-train-next.test.mjs`, a boarded change in a train project reads the declared path.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
Roadmap line for the three open nits of the review.
- before: the Round 51 section holds no line for the nits
+ after: `- [ ] train-pr-guard-loose-ends (after: train-pr-guard-several-changes) — review nits of train-pr-guard-several-changes (2026-12-06), none blocking: `judgeTrainHeads` returns a promise the dispatch of `guard.mjs` does not await (the pending import keeps the process alive); the `commonDirOf` null branch of `trainRecordProblem` has no test; the `roadmap-conductor` spec has no scenario for the refusal when `deliver-check.mjs` cannot be loaded beside `guard.mjs`. Test: in `plugins/openspec/hooks/guard.test.mjs`, a root outside a git repository is refused with the unreadable-record message.`
- Answer: approved
- Applied: yes
