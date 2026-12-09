<!-- devkit-stage requirements result=passed attempt=1 commit=9fdf9bfdf529d4589fd06eda6aa8a1e2449a6d71 -->
# Requirements

## Request

> declared by the retro of grill-answer-closes-requirements-header (2026-12-08): the `record_triage` node of `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml` records a triage answer without `--close`; decide whether it passes `--close` when the triage leaves no owner question, with the kit's `loop-templates.test.mjs` pins moved with it

- Classification: script=devkit-lite flags=[]

### Answered by triage

1. [Project rules] Does the Compozy path need `--close` to end the grill? → No. A grill turn of the kit's `devkit-change` loop returns one question; when the owner answered the last one, the `change-coordinator` seat sets the stage header of `requirements.md` to `passed` itself and returns an empty question (route default `turn_end`). (source: `plugins/openspec/agents/change-coordinator.md:24`)
2. [Scope] Can `record_triage` know the triage left no owner question? → No. The node sees one question and one triage verdict; whether the role has another question is known only to the role's next turn. `--close` there would pass the header after the first answered question. (source: `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml:230`)
3. [Project rules] What did the archived change decide for the kit? → `--close` is the Claude Code session's call; "the CompozyOS loop template is not changed (the coordinator there sets the header itself)". (source: `openspec/changes/archive/2026-12-08-grill-answer-closes-requirements-header/requirements.md`, Assumptions)

## Assumptions

- Decision (delegated routine): no loop node of `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml` passes `--close`; `record_triage` stays as it is. The change pins that and says why.
- No change to `recordAnswer` in `plugins/openspec/hooks/change-loop.mjs`; `.compozy/` agents and loops are untouched, so `gen-agents.mjs --check` stays green.

## Acceptance criteria

- AC-1 `no-close-in-loop`: a test in `plugins/compozy/kit/scripts/loop-templates.test.mjs` is red if any `record-answer` check of the `devkit-change` loop (`record_triage`, `record_grill`, `record_grill_triaged`, `record_grill_untriaged`) carries `--close`.
- AC-2 `triage-pin-says-why`: the existing `record_triage` pin names the decision in its title and still pins the exact check without `--close`.
- AC-3 `doc-states-decision`: `docs/compozy-kit.md` says the loop never passes `--close` and that the grill's role ends the grill by setting the header.

## Out of scope

- `--close` semantics in `change-loop.mjs`; the other roadmap lines of round 98.
