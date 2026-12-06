<!-- devkit-stage requirements result=passed attempt=1 commit=a0122b17 -->
# Requirements

## Request

> implementer-hand-off-end (after: train-head-gate) — found by train-head-gate's real runs (2026-12-05): the `fix-train-head` brief and `ship-change` row ask `tdd-implementer` for a base merge without saying whether it commits it (two runs committed, one left it staged), and its last line is `Outcome: <word> — <sentence>`; state both in the rows and in the agent, and keep `FAILURE_LINE` of `guard.mjs` matching it; its tests: the T12 rows of `train-head-gate.test.mjs` pinning both texts, and a `guard.test.mjs` case of `FAILURE_LINE` with a sentence after the word

## Assumptions

Classification: domain=process type=bug flags=[contract] (confirmed)

Confirmed by the coordinator's session on the owner's delegation, 2026-12-05.

- In the `fix-train-head` hand-off (the loop's brief in `plugins/openspec/hooks/change-loop.mjs` and the `fix-train-head` row of `plugins/openspec/skills/ship-change/SKILL.md`), `devkit-core:tdd-implementer` commits the merge of the base, and only that merge: it never pushes and makes no other commit.
- A fix that is not part of the merge stays uncommitted for the loop's `commit` step.
- The `rejoin-train` brief and row say the same, and `plugins/core/agents/tdd-implementer.md` states it as the exception to its "never commit" rule. The `resolve-base-conflict` row already says it.
- The implementer's last line is `Outcome: success` or `Outcome: failure`, followed on the same line by ` — <sentence>`: required after `failure`, optional after `success`.
- A merge the implementer cannot commit (the host refuses, a conflict it cannot resolve) ends in `Outcome: failure — <reason>` saying the merge is not committed; a refusal is never routed around.
- `FAILURE_LINE` of `plugins/openspec/hooks/guard.mjs` is not changed; it gains a test with a sentence after the word.

## Acceptance criteria

- AC-1 `merge-commit-stated` — The `fix-train-head` and `rejoin-train` briefs and rows and the `tdd-implementer` agent say that the implementer commits the base merge it makes, never pushes, and leaves any other fix uncommitted.
- AC-2 `last-line-stated` — The agent and those rows and briefs give the last line as `Outcome: success` or `Outcome: failure`, the sentence after ` — ` required on failure and optional on success.
- AC-3 `uncommitted-merge-fails` — A merge the implementer cannot commit ends in a `failure` line that says so, and the agent, briefs or rows say not to route around a refusal.
- AC-4 `failure-line-matches` — A `guard.test.mjs` case shows a `failure` line followed by a sentence read as a failure, and a `success` line followed by a sentence not read as one.
- AC-5 `real-run` — Real runs of the implementer on the changed texts, recorded in `evidence.md` before the first review round, cover the success path (a base merge committed, the last line in the stated form) and the failure path (a merge it cannot commit).

## Out of scope

- The `resolve-release-conflict` and `renumber-adr` hand-offs, and any change to `FAILURE_LINE`.

## Answered by triage

1. [end effect] Does a fix that is not a merge stay uncommitted for the loop's `commit` step? → Yes. (source: `plugins/openspec/skills/ship-change/SKILL.md:102`)
2. [project rules] Does `FAILURE_LINE` need a change? → No regex change; a test only. (source: `plugins/openspec/hooks/guard.mjs:1226`)
3. [project rules] Is a real-run proof required? → Yes, every case the plan declares, before the first review round. (source: `CLAUDE.md:50`)

## Questions asked

Answered by the coordinator's session (it accepted the four recommendations), 2026-12-05.

1. [scope] Does the implementer commit the base merge of `fix-train-head`? → Yes, only the merge, no push.
2. [scope] Which other hand-offs say it? → `fix-train-head`, `rejoin-train` and the agent.
3. [end effect] The last line's form? → Sentence required on failure, optional on success.
4. [edges] A merge it cannot commit? → `Outcome: failure` with the reason, no way around the refusal.
