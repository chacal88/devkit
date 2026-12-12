<!-- devkit-stage retro result=passed attempt=1 commit=5d51b1f9ef1175e23a9df3455766aac058f02750 -->
## Retro: stop-with-train-claim

1. Went wrong: review round 1 failed with two important findings: the new rule reads a run file and no test covered a named run, and the sentence in `docs/openspec-flow.md` promised more than the code does (it left out which session, which file and when). Round 2 passed. Left open: no test for the recheck of the claim's owner under the lock, and no real `/devkit roadmap stop` session was run (the hook was exercised with test input).
2. Better next time: a rule that reads a run is tested for a named run and an unnamed one, and the docs sentence for new behaviour states every condition the code checks.
3. Remember: a docs sentence about a hook says who, which file and when, exactly as the code tests them.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The claim owner's recheck under the lock has no test | tooling | followup | project |
| 2 | The bash guard judges a write outside the repository by a sibling worktree's change | bug-class | followup | project |
| 3 | Named and unnamed runs are both tested, and a docs sentence states every condition | process-friction | memory-only | user |

## Proposed updates

Answered by the coordinator session on 2026-12-12 under the retro delegation of `openspec/standing-answers.md`.

The two Round 67 lines below land with the archive of `archive-project-slug-scrub` (PR 594), not with this one: moved at the coordinator's request so the archive pull requests do not conflict at the end of the roadmap file.

### `openspec/roadmaps/coordinator.md` (tooling)
Round 67 line `stop-release-recheck-untested`.
- before: no line.
+ after: `- [ ] stop-release-recheck-untested (after: stop-with-train-claim) — left open by stop-with-train-claim (2026-12-12): no test goes red if `releaseTrainClaimOnStop` (`plugins/openspec/hooks/roadmap-loop.mjs`) drops the claim owner's recheck under the run file's lock; add a seam between the first read and the locked update, and the test.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (bug-class)
Round 67 line `guard-shell-var-target-sibling-change`.
- before: no line.
+ after: `- [ ] guard-shell-var-target-sibling-change (after: stop-with-train-claim) — found by guard-failure-blocks-or-opens' archive (2026-12-12), listed by the coordinator: in a worktree with no active change, the bash guard refused `sed -i '' ... $S/body.md` (`S` a shell variable holding a scratch folder outside the repository) as a write of a sibling worktree's unapproved change; a write whose target resolves outside the repository is not judged by another worktree's change, and the message names the path it judged.`
- Answer: approved
- Applied: yes

### user memory (memory-only)
A hook rule that reads a run is tested for a named run and an unnamed one, and its docs sentence states every condition the code checks.
- Answer: approved
- Applied: yes
