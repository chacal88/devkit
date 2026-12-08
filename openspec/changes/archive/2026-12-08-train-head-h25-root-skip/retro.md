<!-- devkit-stage retro result=passed attempt=1 commit=a6beec3aea98a146f488f7aa4a0a2398f0759e69 -->
## Retro: train-head-h25-root-skip

1. Went wrong: the plan declared a `{ skip: ... }` option on H25, and `scripts/check.py` (ADR 0026) refuses `skip` in `plugins/**/*.test.mjs`, so the plan was approved on a shape the checker rejects; it was found only when the checker ran, and the plan files were amended and approved again.
2. Better next time: run `python3 scripts/check.py` against the planned test shape before the plan is approved; a guard that cannot hold as a given user uses an early return with `t.diagnostic`, as `refused-commit.test.mjs` already does.
3. Remember: the early return reports root as `pass`, not `skipped`, a known limit recorded in `evidence.md`; H11 and the locked-folder step test rely on `chmod 500` too and are not guarded yet.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A test under `plugins/` that cannot hold as root guards with an early return and `t.diagnostic`, never `skip` | convention | doc edit | repo |
| 2 | H11 and the locked-folder step test rely on `chmod 500` and need the same root guard | process-friction | roadmap line | repo |
| 3 | Run the checker on the planned test shape before plan approval | process-friction | memory-only | user |
| 4 | A plan that declares a test option names the checker rule that governs it | process-friction | memory-only | user |

## Proposed updates

### `docs/conventions.md` (convention)
Add one sentence to the `## Tests` section: a test under `plugins/` that cannot hold as root guards with an early return and `t.diagnostic`, never `skip` (ADR 0026).
- before: the `## Tests` section holds only the test-map rule
+ after: the section also holds the root-guard sentence
- Answer: approved
  - Scope: one sentence in the `## Tests` section
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### `openspec/roadmaps/train.md` (process-friction)
Add the line `train-head-chmod-tests-root-guard (after: train-head-h25-root-skip)` under `## Round 96: follow-ups of train-head-h25-root-skip`: H11 and the locked-folder step test get the same root guard as H25.
- before: no Round 96 section
+ after: `## Round 96: follow-ups of train-head-h25-root-skip` with that line
- Answer: approved
  - Scope: the roadmap line only; the guards themselves change in the follow-up change
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
Run the checker on the planned test shape before the plan is approved.
- Answer: rejected: coordinator memory covers it
  - Scope: none
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"

### user memory (memory-only)
A plan that declares a test option names the checker rule that governs it.
- Answer: rejected: coordinator memory covers it
  - Scope: none
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
