<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> the loop's `blocked-why` codes gain `held`, with its text in both languages, for a run that waits on the coordinator's word before opening or merging its pull request, so the stop hook and the readout say what the run waits for instead of `no-place` (stale-only-on-own-files retro, learning 2)

Classification: domain=tooling type=feature flags=[] (confirmed)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- `plugins/openspec/hooks/change-loop.mjs` gains the message key `blocked-why.held` in its English and Brazilian Portuguese tables, with no parameter: the English text says the run waits for the coordinator's word before it opens or merges its pull request.
- A session declares a hold with the existing reply `change-loop.mjs reply blocked --param id=<id> --param why=held`, which prints `devkit-end: <id> blocked` and the `blocked` reply with the `held` text; no new reply key and no new end state.
- The stop hook of `plugins/openspec/hooks/guard.mjs` reads only the `devkit-end: <id> <state>` line, so a `held` end lets the run stop with no change to `guard.mjs`; the words the stop shows are the reply's `held` text. A test pins that a `held` end lets a `/devkit change` run stop.
- The readout is `changeState`'s `reason` (read by `/devkit status`, the session title and the roadmap loop's blocked lines): for a declared `held` end it carries `{ code: 'held', text: <the held text> }`.
- A `held` end keeps the form of every blocked end other than the place wait (ADR 0017; ADR 0020 decision 8): its title is `⛔ <stage icon> <id>`; the wait icon (⏳) stays the place wait's alone.
- The readout shows `held` where a declared end is recorded in a roadmap run file (`roadmap-loop.mjs reply blocked ... why=held`); a session's own `change-loop.mjs reply` records nothing, as for every blocked reason today.
- The roadmap loop's `waitsForPlace` (`plugins/openspec/hooks/roadmap-loop.mjs`) stays `no-place` only: a held run is not woken when a place frees.
- `plugins/openspec/skills/devkit/SKILL.md` (the session-declared ends) and `plugins/openspec/skills/devkit-session/SKILL.md` each gain one sentence: when the coordinator holds the run before it opens or merges its pull request, the session declares `reply blocked --param id=<id> --param why=held` and ends the turn; the coordinator's word resumes it with `next`.
- The change runs on the `devkit-lite` script (switched before the plan with `script ... devkit-lite --why small`); the release bumps `devkit-openspec` as the release step decides.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `change-loop.mjs reply blocked --param id=x --param why=held --lang en` exits 0, prints `devkit-end: x blocked` first and a reply holding the English `held` text; with `--lang pt-BR` the reply holds the Brazilian Portuguese text.
- AC-2: The English and Brazilian Portuguese tables both hold `blocked-why.held`, and the tests that render every `blocked-why` code (key parity, `renderings`, the roadmap loop's `BLOCKED_PARAMS`) render it.
- AC-3: A `/devkit change` run whose last marker is a `held` end is let stop by the stop hook.
- AC-4: `changeState` of a change whose declared end is `blocked` with `why: held` has `reason.code` `held` and the `held` text, and its title keeps the blocked form `⛔ <stage icon> <id>`.
- AC-5: A run file whose run is held on `held` is not counted by `waitsForPlace`.
- AC-6: The devkit and devkit-session skills say how a session declares a hold by the coordinator.

## Out of scope

- A new stop-hook text in `guard.mjs`, or any change to what it reads.
- A `{step}` parameter naming opening versus merging; a new reply key or end state.
- Any change to `no-place`'s handling.
- A ⏳ title or any other icon for `held`: ADR 0020 decision 8 keeps the wait icon for the place wait alone.
- Recording a session's own `change-loop.mjs reply` end anywhere the readout reads.

## Questions asked

- Q1 (end effect): How is a hold declared? Answered by triage: through the existing `reply blocked --param why=<code>` (`plugins/openspec/hooks/change-loop.mjs:3271`, `:3285`; `plugins/openspec/skills/devkit/SKILL.md:112`); an unknown code is refused by `render` (`change-loop.mjs:830-841`), so `held` needs its key in both tables.
- Q2 (end effect): What must change in the stop hook? Answered by triage: it reads only the end state (`plugins/openspec/hooks/guard.mjs:871,889`; `change-loop.mjs:2765`). Answer: no new stop-hook text; a test pins that a `held` end stops the run. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q3 (scope): What is the readout? Answered by triage in part (`changeState`, `blockedReason`, `declaredEnd`, `change-loop.mjs:921-949`). Answer: `changeState`'s `reason` and the surfaces that read it. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q4 (end effect): Icons and `waitsForPlace`? Answer: a `held` end keeps the blocked title `⛔ <stage icon> <id>`, since ADR 0020 decision 8 keeps ⏳ for the place wait alone and this change amends no ADR (the planner found the first answer, ⏳ and no ⛔, contradicted that decision); `waitsForPlace` stays `no-place` only, since a freed place is not the coordinator's word. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q5 (end effect): Parameters of the text? Answer: none; like `pr-problem` and `plan-not-approved` it names no fact, and one text covers opening and merging. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q6 (scope): Which skill text changes? Answer: one sentence each in the devkit and devkit-session skills; the ship-change rows are not changed. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q7 (project rules): Schema and release? Answered by triage: `script <id> devkit-lite --why small` is accepted before the proposal (`change-loop.mjs:2644-2663`). Answer: `devkit-lite`; the bump of `devkit-openspec` is the release step's. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q8 (project rules): Which tests pin the keys? Answered by triage: `plugins/openspec/hooks/change-loop.test.mjs:90-123` (renderings, key parity) and `plugins/openspec/hooks/roadmap-loop.test.mjs:519-536` (`BLOCKED_PARAMS`); `project-loop.test.mjs:1601-1613` is a fixed list of project-loop keys and is not forced.
