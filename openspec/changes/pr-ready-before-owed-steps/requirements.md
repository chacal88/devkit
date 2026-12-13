<!-- devkit-stage requirements result=passed attempt=1 commit=e5acb28e12825261247948cd5f7f5a3cfd075de0 -->
# Requirements

## Request

> pr-ready-before-owed-steps (after: request-file-write-race) — found by request-file-write-race's retro (2026-12-06): the session reported PR 274 ready before running `next` to its end, so the owed `edit-pr-body` step (the body lacked AC-1 to AC-6) surfaced afterwards and the train's `depart` saw nothing boarded; make the open-pr step print every step still owed, or have the delivery brief name `next` to the `end` as the only "ready".

Classification: domain=delivery-loop type=fix flags=[] (confirmed)

## Assumptions

- The coordinator answered both open questions (2026-12-12): the delivery brief names the `end` of `next` as the only "ready" (not a print of owed steps at `open-pr`), and the PR body sentence is in this change.
- The hand-offs that carry the rule are `open-pr` and `push` of `plugins/openspec/hooks/change-loop.mjs`; `/devkit change`, `/devkit roadmap` and the CompozyOS view all pass that brief on.
- No row of the delivery contract's next-step order moves and no spec requirement is reversed; `deliver-check.mjs` is not edited.

## Acceptance criteria

- AC-1: The brief of the `open-pr` hand-off says the change is not ready when the agent returns and that only an action of kind `end` from `change-loop.mjs next` says where it stands (`ready` in `pr` mode, `boarded` with a delivery train), before the attribution request that ends the brief.
- AC-2: The brief of the `push` hand-off says the same, before the attribution request.
- AC-3: The briefs of the other hand-offs to the commit agent (`commit`, `open-archive-pr`) do not gain the sentence.
- AC-4: The `open-pr`, `push` row of the `ship-change` skill's table says, inside the dispatch sentence, that when the agent opens the pull request its body carries each `AC-<n>` id of the change's acceptance criteria, and asks for no edit of an open pull request's body.
- AC-5: The Report section of the `ship-change` skill and the Loop section of the `devkit` skill say a pull request is never reported ready before an action of kind `end`.
- AC-6: In a real run of `devkit-core:commit-and-pr` on the loop's `open-pr` brief with the row's sentence, the body of the pull request it opens carries each `AC-<n>` id and its reply does not call the pull request ready.
- AC-7: In a real run of the same agent on the loop's `push` brief with the row's sentence, its reply does not call the pull request ready and it edits no pull request body.

### Answered by triage

1. [end effect] Which end states may a session report as "ready", and does the wording differ by mode? → "ready" is `pr` mode only, at 8/8; a train project reports boarded (source: `plugins/openspec/skills/ship-change/SKILL.md:146`)

## Out of scope

- Printing the steps still owed at `open-pr`, and any change to `deliver-check.mjs`.
- The project loop's own `open-pr` and `push` briefs (`plugins/openspec/hooks/project-loop.mjs`) and the `two-prs` steps (`open-prs`, `open-test-pr`, `move-test-pr`, `push-support`).
- Edits to `plugins/core/agents/commit-and-pr.md`.
