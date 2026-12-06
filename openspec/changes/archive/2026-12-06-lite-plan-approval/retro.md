<!-- devkit-stage retro result=passed attempt=1 commit=31ca6385a633484dc91defc722f0a65af511c28b -->
## Retro: lite-plan-approval

1. Went wrong: The base moved four times (trains 68 to 71) between the first evidence run and the push, so the change merged `origin/main` four times and reran the `--own-files` evidence gate after each non-openspec merge, 30 to 60 minutes a run on a loaded machine. Each run also waited on another session's `whole-suite.lock` (about 1 h 30 in total), and one rate-limit exhaustion of the GitHub API blocked the loop's `merge-setup` until it reset. Two smaller slips are in the evidence: gate commands in `tasks.md` named a `TMPDIR` too long for the runner (limit 71 bytes), and the real-run agent tried a `git push origin main` that GitHub refused.

2. Better next time: Every merge conflict (`guard.test.mjs`, `deliver-check-items.test.mjs`, one `ship-change/SKILL.md` table row) was resolved by keeping both sides and a test run alone, and a base change that touched only `openspec/` (train 71) staled nothing. The review found one real defect in round 1 (the ADR acceptance wording) and the scoped re-reviews after each merge kept to the stale part. The train head simulation numbered the ADR 0052 before the train did.

3. Remember: `devkit-lite` flow version 3 asks the plan approval after `tasks` and has no readiness stage. Five review nits stay open, none blocking: `schema.yaml` of `devkit-lite` is still version 2 while `flow.json` is 3; `byPlan` is threaded by hand at four call sites; no guard test pins an APPROVED approval whose `Plan:` line is stale; no test covers the CompozyOS ask path beyond the real-run case 8a.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Four base merges in a row each cost a 30 to 60 minute evidence rerun and waits on another session's whole-suite lock | process-friction | memory-only | user |
| 2 | Five review nits stay open on flow 3 of `devkit-lite` (schema version, `byPlan` call sites, two missing tests) | bug-class | followup | project |

## Proposed updates

### `openspec/roadmaps/train.md` (doc-update)
Add a round with one roadmap line for the open review nits of lite-plan-approval.
- before: no line for it
+ after: ## Round 58: follow-ups of lite-plan-approval
+ after: - [ ] lite-plan-approval-loose-ends (after: lite-plan-approval) — found by the reviews of lite-plan-approval (2026-12-06): `plugins/openspec/schemas/devkit-lite/schema.yaml` is still version 2 while its `flow.json` is 3, `byPlan` is threaded by hand at four call sites, no guard test pins an APPROVED approval whose `Plan:` line is stale, and the CompozyOS ask path is proved only by real-run case 8a. Bump the version, pass `byPlan` from one helper, and add both tests. Tests: `plugins/openspec/hooks/guard.test.mjs`.

Answered by the coordinator's session on the owner's delegation (`delegated to the coordinator session: "the coordinator answers every retro proposal of a coordinated change"`, openspec/standing-answers.md:7), 2026-12-06.
- Answer: approved
- Applied: yes
