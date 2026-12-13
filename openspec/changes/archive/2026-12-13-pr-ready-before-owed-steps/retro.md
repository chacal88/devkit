<!-- devkit-stage retro result=passed attempt=1 commit=9182adb703aa9ce8aadb2f68bc0b3dbc2a58b09e -->
# Retro

## Retro: pr-ready-before-owed-steps

1. Went wrong: three things cost a second pass. The first real run of `push` showed the commit agent
   editing an open pull request's body, so the new sentence had to be scoped to opening and the plan
   approved again. The first gate was red on three tests that pin the whole brief of `open-pr` and
   `push`, which the plan had not named. Review round 1 rejected the proof: no real run covered the
   conducting session, the part that had called the pull request ready.
2. Better next time: before approval, grep the tests for the literal brief a change appends to, and
   list one real run per actor the plan changes, the conducting session included. Both rules are
   already in CLAUDE.md; the miss was in following them.
3. Remember: a sentence added for an agent needs a real run of who reads it and of every step that
   receives it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The project loop's briefs and the two-PR steps do not say that only an `end` of `next` is "ready" | doc-gap | followup | project |
| 2 | Two review nits: no absence assertion for the other commit-agent steps; only the first `AC-<n>` sentence of the row is checked | tooling | followup | project |
| 3 | The commit agent looks for the criterion ids in `proposal.md`; devkit-lite keeps them in `requirements.md` | bug-class | followup | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (doc-gap)
Follow-up line: the sentence in the project loop's briefs and in the two-PR steps.
- before: (no line)
+ after: - [ ] pr-ready-project-loop-and-two-prs (after: pr-ready-before-owed-steps) — left out by pr-ready-before-owed-steps (2026-12-13): only the `open-pr` and `push` briefs of `change-loop.mjs` say that only an `end` of `next` is "ready"; say the same, in the words each loop ends with, in the `open-pr` and `push` briefs of `project-loop.mjs` and in the `two-prs` hand-offs to the commit agent that open or update a pull request (`open-prs`, `open-test-pr`, `push-support`, `move-test-pr`), with the `AC-<n>` ids asked where a step opens one.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (tooling)
Follow-up line: the two open test nits of review round 2.
- before: (no line)
+ after: - [ ] pr-ready-test-nits (after: pr-ready-before-owed-steps) — open review nits of pr-ready-before-owed-steps (2026-12-13), in `plugins/openspec/hooks/change-loop-next.test.mjs`: assert that every commit-agent step other than `open-pr` and `push` gets no "not ready" sentence (only `commit` and `open-archive-pr` are asserted), and that every sentence of the `open-pr`, `push` row naming `AC-<n>` is scoped to opening the pull request (only the first is checked).
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (bug-class)
Follow-up line: where the commit agent reads the criterion ids.
- before: (no line)
+ after: - [ ] commit-agent-criteria-in-lite (after: pr-ready-before-owed-steps) — found by pr-ready-before-owed-steps (2026-12-13): `plugins/core/agents/commit-and-pr.md` takes the body's acceptance criteria from `proposal.md`, and a `devkit-lite` change keeps them in `requirements.md`; make the agent read the file the change's schema keeps them in, so the body the delivery contract checks carries every `AC-<n>` when the pull request opens.
Answered by the coordinator session, delegated in `openspec/standing-answers.md` (retro).
- Answer: approved
- Applied: yes
