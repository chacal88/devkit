<!-- devkit-stage requirements result=passed attempt=1 commit=23b7188853f337c5c05b685375396ffdec105956 -->
# Requirements

## Request

> - [ ] merge-unreadable-messages (after: board-survives-unreadable-line) — review nit of board-survives-unreadable-line (2026-12-06): the message key line.unreadable nearly duplicates blocked-why.unreadable in plugins/openspec/hooks/change-loop.mjs; decide whether one text can serve both and keep a test for each place it is shown.

## Classification

domain=process type=feature flags=[] (coordinated change: the grill is settled from the files, and the coordinator reads the answers with the plan)

## Assumptions

- One text serves both: the key `line.unreadable` is removed from `MESSAGES.en` and `MESSAGES['pt-BR']` in `plugins/openspec/hooks/change-loop.mjs`, and `blocked-why.unreadable` stays as it is.
- The two places that showed `line.unreadable`, `plugins/openspec/hooks/roadmap-loop.mjs#boardPlaces` and `#tickCmd`, show the existing message `roadmap-blocked` with `why: 'unreadable'`, which names the line and carries the error text, as the requirement in `openspec/specs/roadmap-coordination/spec.md` asks. No spec delta.
- The words on screen change from "x cannot be read here (<error>): it stays blocked until it can be read" to "x stopped: the change cannot be read (<error>). The changes after it wait.", the sentence a run with no scheduled task already prints for the same line.

## Acceptance criteria

- AC-1 `one-text-for-unreadable`: neither message table holds the key `line.unreadable`, and `blocked-why.unreadable` reads as before in both languages.
- AC-2 `board-shows-blocked-sentence`: with an open line whose change cannot be read, `status --board` in `en` and `pt-BR` gives it, in the `stuck` group, the reason `roadmap-blocked` renders for that id and error, and the text `status` lists the same sentence in the blocked block.
- AC-3 `tick-shows-same-sentence`: a tick that leaves such a line unclaimed prints in `lines` the same sentence the board gives for it.
- AC-4 `nothing-else-changes`: which lines are blocked, claimed or started, every other message and every exit code stay as before.

## Out of scope

- The wording of any other message, `line.after-*` problem lines included.
- The other renderers of `blocked-why.unreadable` (a change's state reason, the run's blocked lines, the train).

## Answered by triage

1. [end effect] Does anything written require the id inside the reason text itself? → Yes: the reason names the line and carries the error text. (source: `openspec/specs/roadmap-coordination/spec.md:1111`)
2. [project rules] Does a rule forbid removing a message key or changing its wording? → No; both languages keep the same keys, and every test asserting a changed message is a row of the plan's test table. (source: `openspec/config.yaml:46`)

## Questions asked

1. [scope] May the visible wording of the two places change, or must the current words stay? → The wording may change: the request asks to decide whether one text can serve both, and the spec fixes what the text holds, not its words. Settled by this session from the files under the coordinator's order to ask the owner nothing; the coordinator approves it with the plan.
