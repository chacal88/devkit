<!-- devkit-stage requirements result=passed attempt=1 commit=10c9524d9d31879d5c7ae3db8320d73ad92dbb79 -->
# Requirements

## Request

> - [ ] session-per-change-doc (after: board-next-tick-wording) — left open by board-next-tick-wording (2026-12-12): the paragraph "A session per change." of `docs/openspec-flow.md` still says a roadmap run has no session per change and that a tick drives each change, both reversed by ADR 0054.

## Classification

domain=process type=feature flags=[contract] (confirmed by the coordinator's scope answer)

## Assumptions

- The coordinator widened this change to scope B and to three open lines of `openspec/roadmaps/coordinator.md`, on the owner's decision to group small lines. Its words: "scope B for session-per-change-doc, and your change becomes the package of the open wording lines. [...] fix every passage that still states the pre-ADR-0054 model: the ones you listed in docs/openspec-flow.md, docs/coordination-design.md, docs/roles.md, plugins/openspec/README.md and the ship-change skill. A pack text change gets its release note; an agent instruction changes wording only, no behaviour. Your change keeps its id and also delivers these open lines [...]: mediator-driver-wording-nits, mediator-driver-text-test, request-draft-title-line".
- The paragraph "A session per change." of `docs/openspec-flow.md` was already rewritten on `main` (commit `f589abe1`), so this change does not rewrite it.
- "The pre-ADR-0054 model" is a passage that states, as the current behaviour of a typed `/devkit roadmap` run, a scheduled task, a tick that claims or drives a change, or no session per change. A passage about a run that still records a scheduled task from an earlier release, or about the `tick` verb and `hooks/tick-gate.mjs` the code still has, is correct and stays.
- The same claim the triage found in `README.md` (a session "running on the run's ticket") is fixed here too.
- No accepted record under `docs/adr/` is edited.
- No behaviour changes: the only code text that changes is a comment and the refusal strings of `plugins/openspec/hooks/roadmap-loop.mjs#conductedAgent`; decisions, exit codes and message keys stay.
- At the archive, `session-per-change-doc` is ticked through the loop, and the lines `mediator-driver-wording-nits`, `mediator-driver-text-test` and `request-draft-title-line` are ticked by hand in the same archive commit, each ending with ` (delivered by session-per-change-doc)`.

## Acceptance criteria

- AC-1: In `docs/openspec-flow.md`, no passage of the `/devkit roadmap` text, the model paragraph above it included, states the pre-ADR-0054 model as current: a typed run is described with its item sessions, the run's session and the item's session doing the tick's work, and no scheduled task; the scheduled-task text left is marked as applying to a run an earlier release left.
- AC-2: The Claude driver bullet of `docs/coordination-design.md` and its 2026-11-28 superseded note no longer give ADR 0044's model as current; each names ADR 0054.
- AC-3: The roadmap-run entries of `docs/roles.md`, `plugins/openspec/README.md` and `README.md` describe the model of ADR 0054, with no run "through one scheduled task" and no session "running on the run's ticket".
- AC-4: `plugins/openspec/skills/ship-change/SKILL.md` names the session that writes a delegated gate as ADR 0054 does (the run's session; a tick's session only in a run that records a scheduled task), with the gate's condition and the written words unchanged.
- AC-5: In `plugins/openspec/hooks/roadmap-loop.mjs` the comment above `const MEDIATOR` and the refusals of `conductedAgent` name the driver's session (a tick's or an item's), and so do the `roadmap-conductor` scenarios "The map is recorded" and "A map for a group that does not exist" (line `mediator-driver-wording-nits`).
- AC-6: The tests `overlap AC-3 agent` and `overlap AC-7 text` of `plugins/openspec/hooks/roadmap-overlaps.test.mjs` fail when the `description` of `plugins/openspec/agents/overlap-mediator.md` or the `overlap-mediator` entry of `docs/roles.md` names only a tick's session (line `mediator-driver-text-test`).
- AC-7: `plugins/openspec/skills/devkit/SKILL.md` names the title line `# Request: <one line>` wherever it lists the headings of a gate request's draft, and a test fails when that sentence loses it (line `request-draft-title-line`).
- AC-8: The change carries `release.md` for the packs whose files it edits, and `python3 scripts/check.py`, `openspec validate session-per-change-doc --strict` and the change's own test files pass.

## Out of scope

- Any change of behaviour: what a run does, what the hooks refuse, the tick verb and `tick-gate.mjs`.
- New roadmap lines for nits: a nit is fixed here or noted in the retro (the coordinator's standing rule).

## Questions asked

1. [scope] Which places does this change fix, now that the named paragraph is already correct on `main`? → Scope B, plus the three lines above (answered by the coordinator, quoted in Assumptions).
