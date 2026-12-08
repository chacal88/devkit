# Retro: auto-merge-requirement-openspec-only

1. Went wrong: the plan stated the strict warning baseline as a fixed figure ("35 on base `9d6ed0cc`"); the base merge before the evidence gate moved it to 36, round 1 rejected on the stale figure, and the fix was a plan revision plus a new approval and a second review round. Also, the app-made worktree was behind `main`, so `open` refused until it was fast-forwarded.
2. Better next time: state a measured count of the base as a rule ("no warning beyond the base's count at the named base commit") and name the commit and the count in the evidence row, so a base merge changes the evidence row only. Fast-forward the session's worktree to `origin/main` before `open`.
3. Remember: a plan states a base-dependent figure as a rule plus the commit it was measured at, never as a bare number.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A base-dependent figure in a plan goes stale at the next base merge | process-friction | rule | project |
| 2 | `openspec validate --specs --strict` already fails on `main` (36 "very long" warnings in 12 specs) | tooling | followup | project |
| 3 | The app-made worktree can be behind `main` when `open` runs | environment | memory-only | user |

## Proposed updates

### `docs/conventions.md` (rule)
A plan that quotes a count or a time measured on the base states the rule against the base's value at a named commit, and the evidence row names the commit and the value. The proposal named `CLAUDE.md` as the target; the owner's delegate kept `CLAUDE.md` a map and approved one line in `docs/conventions.md` instead.
- before: the `## Content` list of `docs/conventions.md` ends with the line on a study's recommendation.
+ after: the same list ends with "- A plan that quotes a count or a time measured on the base (a warning count, a suite's minutes) states the rule against the base's value at a named commit, never a bare number, and the evidence row names the commit and the value."
- Answer: approved
- Scope: `CLAUDE.md` stays a map (the 405 retro's precedent), so the rule lands in `docs/conventions.md`.
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
A roadmap line to split the requirements of 12 canonical specs that exceed 500 characters, so `openspec validate --specs --strict` exits 0 on `main`.
- before: no line about the strict validation of the canonical specs.
+ after: a `## Round 78: follow-ups of auto-merge-requirement-openspec-only` section with "- [ ] specs-strict-validation — `openspec validate --specs --strict` exits 1 on `main` (36 `Requirement text is very long` warnings in 12 specs at `fa3f560d`); split each long requirement into requirements that each state one behaviour, keeping every scenario. Test: the strict run exits 0 and the specs' own tests stay green."
- Answer: approved
- Applied: yes

### user memory (memory-only)
A session's app-made worktree can be behind `origin/main`: fast-forward it before `change-loop.mjs open`, which reads the flow version of `main`.
- Answer: approved
- Applied: yes
