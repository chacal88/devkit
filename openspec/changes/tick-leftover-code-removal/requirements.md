<!-- devkit-stage requirements result=passed attempt=1 commit=f63ac80258153081265e8f9b8cac1c6353017ec2 -->
# Requirements

## Request

> - [ ] tick-leftover-code-removal (after: conductor-owner-line-by-hand-request) — ADR 0054 decision 10, met again by conductor-owner-line-by-hand-request (2026-12-13): delete the `tick` verb, its prompt hook and the task fields a typed run no longer writes; before it lands, check which open lines about the tick (`tick-bare-prompt-guard-form`, `tick-machines-flag-unread`, `tick-why-unreadable-only`, `tick-task-id-unread-elsewhere`) it makes moot.

Added by the coordinating session: delete also the guard's reading of the scheduler envelope if
nothing else uses it, and every test, skill sentence, spec requirement and document passage that only
that code served. The same package closes `tick-skips-review-nits`.

## Assumptions

Classification: domain=process type=feature flags=[] (confirmed)

The grill first assumed `contract`. The coordinating session confirmed `devkit-lite` (question 1):
what the guard and `deliver-check` lose is only the reading of a tick that ADR 0054 already decided
to delete, which no typed run reaches.

- `plugins/openspec/hooks/tick-gate.mjs`, its test file and the `UserPromptSubmit` entry of
  `plugins/openspec/hooks/hooks.json` are deleted; the cases of the test file that pin
  `run-file.mjs` move to another suite.
- The verb `tick-recorded` of `plugins/openspec/hooks/roadmap-loop.mjs` stays: a typed run calls it.
- The steps of "A tick" in `plugins/openspec/skills/devkit/SKILL.md` that the item sessions and the
  run's session still follow stay, under a title that does not name a tick.
- The refusal log `tick-refusals.jsonl` keeps its file name: item sessions write it.
- The CompozyOS driver's own tick (`compozy-tick`, `.compozy/`) is out of scope.
- The change stays on `devkit-lite`: its size is deletion that ADR 0054 already decided. The plan is
  split in phases that each leave the suite green, a removed piece of code and its tests together.
- `tick` stops being a reserved roadmap name, and the `elsewhere` hold and the `task` branch of
  `isConducted` and `conductedOf` are removed.

## Acceptance criteria

- AC-1: `roadmap-loop.mjs tick` answers as an unknown verb, and no hook of the pack reads a prompt on
  `UserPromptSubmit`.
- AC-2: the `run` verb still deletes a task an earlier version left in a run file and names it once;
  no other reading of that field remains.
- AC-3: `helper-next` refuses `--machines`, and the `devkit` skill passes it to no verb that refuses
  it.
- AC-4: a typed roadmap run behaves as before: `run`, `conduct`, `item-turn`, `helper-next` and
  `tick-recorded` give the same replies for a run of item sessions.
- AC-5: the guard holds an item's session and the run's session as before, and a message carrying the
  scheduler's envelope gets no lock of its own.
- AC-6: no skill, spec or document of the pack tells anyone to run or expect a tick of the roadmap;
  the accepted ADRs are not edited.
- AC-7: each of the lines `tick-bare-prompt-guard-form`, `tick-why-unreadable-only`,
  `tick-task-id-unread-elsewhere` and `tick-skips-review-nits` has nothing left to do in the code,
  and `tick-machines-flag-unread` is done for `helper-next`.

## Answered by triage

1. [scope] Does `tick` stay a reserved roadmap name? → No: decision 9 of ADR 0054 reverses it (source: `docs/adr/0054-roadmap-run-preopens-sessions.md:136`)
2. [scope] Does `tick-recorded` stay, under that name? → Yes: the typed command calls it (source: `plugins/openspec/skills/devkit/SKILL.md:306`)
3. [scope] Are `wait`, `hold`, `checkout` and `push --what grill|plan` in this change? → No: the line limits the removal to the tick (source: `openspec/roadmaps/coordinator.md:173`)
4. [project rules] Is a new ADR needed? → No: decision 10 of ADR 0054 decides the removal (source: `docs/adr/0054-roadmap-run-preopens-sessions.md:181`)
5. [end effect] Is the whole "A tick" section deleted? → No: the steps in use stay (source: `docs/adr/0054-roadmap-run-preopens-sessions.md:112`)

## Questions asked

Answered by the coordinating session, delegated (2026-12-13).

1. [scope] Does the change stay on `devkit-lite`? → Yes, in phases that each leave the suite green.
2. [edges] Does the typed run keep naming and clearing a task an earlier run left? → Yes: only that
   stays, because a project on an older version may still have the scheduled task and a stale firing
   would otherwise reach the model with nothing naming it. The retro notes it can go once no project
   runs a version that scheduled the task.
3. [scope] Does `helper-next` stop accepting `--machines`? → Yes, as `conduct` did, with the refusal
   pinned by a test.

## Out of scope

- The verbs `wait`, `hold`, `checkout` and `push --what grill|plan`.
- Renaming `tick-recorded` or `tick-refusals.jsonl`.
- The CompozyOS driver.
