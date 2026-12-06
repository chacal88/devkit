<!-- devkit-stage proposal result=passed attempt=1 commit=17cae069959ca6a34d121ef62f3cb78817a7b728 -->
# Proposal

Change: `overlap-mediator` · Date: 2026-12-06 · Owner: Kaue (chacal88) · Script: `devkit-lite` ·
PRD / tech spec: n/a (`requirements.md`; the how is in `tasks.md`, H-1 to H-12; `release.md`).

## Why

In round 33 three changes of the train roadmap edited the same functions of `train-loop.mjs` and
`trainCheck` of `deliver-check.mjs`, and nothing in the roadmap run saw it below the file. The only
overlap check is the `siblings --change <id> [--order <text>]` verb of
`plugins/openspec/hooks/roadmap-loop.mjs`, which compares the paths each queued change's `tasks.md`
names: two plans on one file look alike whether or not they touch the same function, and two plans
on one spec requirement or one message key in different files are not seen. Nobody proposes a landing
order, names the change that owns a helper both need, or tells a change that a sibling's plan moved.

## What Changes

- **One edit-set reader.** `roadmap-loop.mjs` gains one helper that reads, from a change's plan, the
  four edit sets: functions, spec requirements, test files and message keys (plus the paths
  `siblings` already reads). `siblings` and the overlap check both call it; `siblings`' own reading of
  `tasks.md` goes.
- **`siblings` sees below the file.** A queued change that shares a function, requirement, test file
  or message key is listed with what it shares; a change that shares only a path is listed as today.
  The `- Siblings:` line keeps its form, its first item now the first shared path or item.
- **The overlap check.** A new verb, `overlaps --change <id>`, groups the queued changes that share an
  entry of the four sets (two or more changes per group), says which group of `<id>` needs a mediator
  (new, or a member's plan moved) and removes the run-file entry of a group that no longer exists (a
  member merged or archived).
- **The mediator.** A new read-only agent, `plugins/openspec/agents/overlap-mediator.md`
  (`model: haiku`, tools Read, Glob and Grep only), returns as text the group's overlap map, a
  proposed landing order (or which members board one train), the shared helper one member owns and
  the others reuse, and what moved for each member when a plan changed.
- **The map in the run file.** A new run-file field, `overlaps`, holds one entry per group, written
  only by the new verb `overlap-record --change <id> --group <key> --file <text>`.
- **The tick starts it.** The `devkit` skill's tick part runs `overlaps` at the start of a drive and
  after each planner hand-off, and hands one mediator per group that needs one; the hand-off lock of
  a tick lets that agent through for the claimed change only.
- **Docs.** `docs/roles.md` gains the `overlap-mediator` role; the `stop-plan-approval` row of
  `ship-change`, `docs/openspec-flow.md`, the pack README and the catalog name the new parts.

Non-goals: plan approval, the review bench, `record-delegated` and the retro are unchanged; the board,
the panels and `/devkit status` do not show the map; the CompozyOS driver gets no mediator seat (the
agent is not a role of a script, so `PACKS` and the kit's agents are unchanged); no reply text or
message key is added; ADR 0044 and `CLAUDE.md` are not edited.

## Decisions

These five decisions are taken in this proposal; no decision record is added.

1. **The overlap check reads four edit sets through one helper.** One helper of `roadmap-loop.mjs`
   reads, from each queued change's plan once its `tasks.md` is written, the functions, spec
   requirements, test files and message keys it edits. `siblings` and the mediator's input both call
   it; no second reading exists. Changes that share any entry of any of the four sets form a group (two
   or more changes, joined through any chain of shared entries); a change that shares nothing is in no
   group. A shared path alone forms no group: it stays `siblings`' floor.
2. **One read-only mediator per group, on haiku.** `plugins/openspec/agents/overlap-mediator.md`,
   `model: haiku`, with no write, edit or shell tool. The tick's session starts one per group, one
   level below it (ADR 0044 decision 3); the mediator dispatches no agent. A change in no group gets
   none. It returns, as text: the group's overlap map, a proposed landing order (or which members board
   one train), the shared helper one member owns and the others reuse, and, when a member's plan
   changed, what moved for each other member.
3. **The conductor keeps the map in the run file.** The tick's session writes the mediator's map into
   the run file of the roadmap through the run's command, under the run file's lock, one entry per
   group (ADR 0044 decisions 4 and 7). A member's plan change recalculates the entry and the mediator
   reports only what moved; a member's merge recalculates the group without it and removes the entry
   when fewer than two members remain. The entry is how one change learns about a sibling: it travels
   by file, never by message. This adds one field to the run file beside the ones ADR 0044 decision 8
   lists. No record is added or accepted by this change: the record for that field is owed and is
   proposed at the retro as the roadmap line `overlap-mediator-adr`.
4. **The mediator decides nothing.** Its proposal goes to the tick's session, never to the owner's
   typed session. No code path records a plan approval, a retro answer, a request answer, a delegation
   or a gate file from it; the order a plan approval states stays ADR 0044 decision 6's: the owner's,
   else "the second to reach its pull request merges the base first". The planner and the owner's
   approval decide what a plan takes from the map.
5. **A mediator's failure blocks no change.** A mediator that returns nothing usable (no
   `Outcome: mediated` line) leaves its group's entry as it was, and the next drive of a member starts
   it again. The members' drives go on: the map is advice, and `siblings` still gives the approval's
   line.

## Acceptance criteria

- AC-1 `two-overlap-one-mediator`: when two changes of a roadmap run name the same function, spec requirement, test file or message key in their edit sets, the run starts exactly one mediator for that group; a test covers it.
- AC-2 `no-overlap-no-mediator`: when no two changes share any of those, no mediator is started; a test covers it, and a third change in a different group gets its own group's mediator only.
- AC-3 `mediator-read-only`: the mediator agent has no write or edit tool, `model: haiku`, and edits no file; its output is the map, the order, the shared-helper owner and what moved, as text.
- AC-4 `map-in-run-file`: the conducting session records the map in the run file through the run's command, one entry per group; a sibling's plan change updates the entry and a sibling's merge removes it.
- AC-5 `shared-edit-set-helper`: `siblings` and the mediator input read the edit sets through one helper; no second copy of the reading exists.
- AC-6 `approval-untouched`: no code path records a plan approval or a retro answer from the mediator's proposal; a test names the guard.
- AC-7 `docs-and-spec`: the `roadmap` spec delta and `docs/roles.md` describe the role; `python3 scripts/check.py` passes.

The roadmap behaviour lives in the existing capability `roadmap-conductor` (no `roadmap` capability
exists); AC-7's spec delta is written there.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: the requirement "Siblings on the same file get an order with their approval"
  also counts shared functions, spec requirements, test files and message keys; new requirements for
  the overlap groups, the one read-only mediator per group, the map in the run file, a proposal that
  decides nothing and a mediator failure that blocks nothing.

## Impact

- `plugins/openspec/hooks/roadmap-loop.mjs`: the edit-set reader, `siblings`, the two new verbs and
  the tick's hand-off lock. `plugins/openspec/hooks/run-file.mjs`: the `overlaps` field.
- `plugins/openspec/agents/overlap-mediator.md` (new); `plugins/openspec/skills/devkit/SKILL.md` (the
  tick part); `plugins/openspec/skills/ship-change/SKILL.md` (one row).
- `docs/roles.md`, `docs/openspec-flow.md`, `plugins/openspec/README.md`, `docs/catalog.md` (generated),
  `scripts/test-map.json`; one new test file and three edited tests (listed in `tasks.md`).
- Release: devkit-openspec, minor (`release.md`).
- Dependencies: none open. `roadmap-run-preopens-sessions` is in flight on `roadmap-loop.mjs`; the
  functions this change edits there are listed in `tasks.md` (H-11) for the coordinator's order.
