<!-- devkit-stage readiness result=passed attempt=29 commit=1f2e5148bdfceec748ac4ea666521eb51183ccc2 -->
# Readiness review: helper-conductor (round 29, delta 4938c252..1f2e5148)

## Decision

- Status: APPROVED

Blockers: 0. `openspec validate helper-conductor --strict`: valid.

## Scope of this round

D-39 (design.md), tasks 7.23-7.25, the roadmap-conductor ADDED requirement (two scenarios), the
release.md bullet, recipe section 6c and the Mac round-4 proof files. Scope: correct. One narrow
guard rule for the train's own pull request; the typed `/devkit train` and the owner's roadmap-line
pull request are named as a follow-up line, not widened.

## Claims checked against the code

| Claim | Result |
|---|---|
| `train-loop.mjs` spawns `gh` only to read (`:195`, `:273`, `:490` via `readContents(ctx.gh)`, `:582`) | Confirmed: every `gh` call through `makeGh` is a `pr list` or a contents read. |
| Every write is a session step run in Bash (`:538` push-train, `:551` open-train-pr, `:570-571` merge, `:588` pr close, `:594-595` clean-train) | Confirmed: each is a `sessionAction` carrying `detail.command`. |
| `devkit/SKILL.md:173` says to run those steps alone in Bash and let the exit decide | Confirmed (the `## Train` list, "any other session step"). |
| `guardBash` `gh pr create` loop at `guard.mjs:1766-1782`: slice case, then `changeAt`, then `prViolation` | Confirmed; the new case fits after the slice case and before `changeAt`. |
| `resolveChange` (`:315-331`) returns `{ ambiguous }` with two or more active changes and no match; the head comes from `DEVKIT_BRANCH`, `GITHUB_HEAD_REF`, else the checkout | Confirmed. This matches the refusal in `proof/run-real-5/train-session-guard-refusal.txt`. |
| Holder read mirrors `holdsClaim` (`:1596-1608`), `claimStaleMs` (`:1589`), `inTick` (`:1582`), `localRunFilePath` (`:2048`) | Confirmed. The claim shape `{ session, at, heartbeat }` matches `roadmap-loop.mjs:1393`. |
| `TRAIN_BRANCH = /^train\/(\d+)$/` in `deliver-check.mjs:1270`, copied as a literal because `guard.mjs` imports no pack module | Confirmed. |
| `push-train` is given only for a local train whose record exists (`:534-538`) | Consistent with rule 3's reasoning. |

## Tests and the git seam

- `guard.test.mjs` has no `fakeGitFile` and no `realGit`, so every test in it already runs on real git
  (CONTRIBUTING.md keeps the guard's git readings on real git). The five rows can use
  `git checkout -b train/3` in the fixture.
- Helpers exist: `putClaims` (`guard.test.mjs:2432`, which gains a `train` field), `tickWith` (`:2379`),
  `lkProject`, `claimOf`.
- No test file is added or moved, so `scripts/test-map.json` stays as is (`guard.mjs` is already a key).
- Each row states whether it is red or pinned before the task, and tasks 7.23 and 7.24 carry runnable
  Check lines. Every decision row (holder, head forms, non-holder cases, outside a train, change
  branch) has a row, and the two spec scenarios cover the pass and the refusal.

## ADR 0044

Decision 12 ("its session drives the train's loop as `/devkit train` does", `:359`) is what rule 3 makes
true with several active changes. No decision of the record changes, so no adr-author pass is needed.

## Findings

No Mandatory findings.

- Low, Fix during implementation: `design.md` D-39 rule 2 and task 7.23 pin the claim read to the
  default run file. `holdsClaim` iterates `localRunFiles`. The plan's choice (only the default file
  holds `train`) is consistent with `roadmap-loop.mjs:1393`, so implement it as written.
- Low, Fix during implementation: round 4's proof shows only the refusal. `claim.session ==
  session_id` for a train claim is proved by round 5 (recipe 6c), not by the proof on file. The
  plan already schedules that run.

## Mandatory questions

1. Problem defined: yes (defect 18, with the transcript). 2. Measurable: yes (five rows, round 5).
3. Error behaviour: yes (the refusal text, and every non-holder case). 4. Edge cases: yes (`--head=`,
`-H`, `<owner>:`, checkout branch, stale or released claim, agent). 5. Dependencies: clear, 7.23 then
7.24 then 7.25. 6. Contracts: the refusal literal and the head regex are written. 7. Two developers
diverging: not materially. 8. Implicit decisions: none. 9. Tasks deliver the outcome: yes. 10. Found
late: whether the real session id equals the claim's `session` (round 5 proves it).
