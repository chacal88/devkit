<!-- devkit-stage requirements result=passed attempt=1 commit=49e6376166c63ffccbe2b6d203801deba68002c5 -->
# Requirements

## Request

> Run roadmap line auto-merge-requirement-openspec-only of openspec/roadmaps/train.md: the delivery-train requirement "Auto-merge is never enabled on a boarded pull request" says devkit never enables auto-merge on any change or archive pull request of a train project, while roadmap-conductor "A pull request of openspec files only boards no train" enables it in a conducted run (ADR 0044, decision 13); a spec delta states the exception. Test: openspec validate --specs --strict and a text pin of the exception in plugins/openspec/hooks/delivery-train-next.test.mjs.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The change is a spec-and-test change: no hook, script or behaviour changes (settled by the roadmap line `auto-merge-requirement-openspec-only` of `openspec/roadmaps/train.md`).
- The exception is the one `roadmap-conductor` already states ("A pull request of openspec files only boards no train", ADR 0044 decision 13): in a conducted run, a ready pull request whose every changed file is under `openspec/` merges on its required checks with auto-merge enabled and boards no train.
- The `delivery-train` requirement "Auto-merge is never enabled on a boarded pull request" gains the exception by a MODIFIED delta that keeps its three scenarios and adds one; the `roadmap-conductor` spec is not changed.
- The pin is a text test in `plugins/openspec/hooks/delivery-train-next.test.mjs`, added at the end of the file (a sibling change adds tests to the same file).

### Answered by triage

1. [scope] Does the exception change the conductor's behaviour? → No: the conductor requirement already enables auto-merge there; only the `delivery-train` text is out of line (source: `openspec/specs/roadmap-conductor/spec.md:548`)
2. [edges] Does a boarded change pull request outside a conducted run keep the rule? → Yes: outside a conducted run such a pull request boards as before (source: `openspec/specs/roadmap-conductor/spec.md:551`)
3. [rules] Which record decides the exception? → ADR 0044 decision 13 (source: `docs/adr/0044-helper-conductor.md:376`)

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `openspec/specs/delivery-train/spec.md`, after the change is archived, states that the never-enable rule does not apply to a pull request of `openspec/` files only in a conducted run, and refers to the `roadmap-conductor` requirement; its existing scenarios stay.
- AC-2: `openspec validate --specs` exits 0, `openspec validate auto-merge-requirement-openspec-only --strict` passes, and `openspec validate --specs --strict` reports no warning beyond the base's count of "Requirement text is very long" warnings at the named base commit (35 on `9d6ed0cc`, 36 on `fa3f560d`, the base merged before the evidence gate; 12 specs; the strict run exits 1 on that base before this change).
- AC-3: a test at the end of `plugins/openspec/hooks/delivery-train-next.test.mjs` fails when the exception sentence is missing from the `delivery-train` requirement or from its change delta.
- AC-4: no file under `plugins/` other than that test file changes.

## Out of scope

- Any change of what the train hooks or the conductor do.
- The `roadmap-conductor` spec text.
